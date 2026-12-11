/* =========================================================================
   URBAN NIGHTMARES — ALPHA 0.25 (THE WORLD OF LEGENDS)
   STATIC HTTP + AUTHORITATIVE WEBSOCKET MULTIPLAYER SERVER (Zero Dependencies)
   - Serves browser client over HTTP (PORT env or 8085)
   - Implements RFC 6455 WebSocket rooms, Quick Match, Private Rooms, Codes,
     Reconnection tokens, and Server-Side Authoritative 60Hz Fighting Simulation!
   ========================================================================= */

const http = require("http");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

// Load shared game simulation modules directly (single source of truth!)
const { CHARACTER_ROSTER } = require("./src/characters.js");
const { ARENA_CATALOG } = require("./src/arena.js");
const { Fighter } = require("./src/player.js");
const { CombatSystem } = require("./src/combat.js");

const PORT = Number(process.env.PORT) || 8085;
const ROOT = __dirname;
const WS_MAGIC = "258EAFA5-E914-47DA-95CA-C5AB0DC85B11";

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
};

/* =========================================================================
   MINIMAL STANDARDS-COMPLIANT RFC 6455 WEBSOCKET CONNECTION WRAPPER
   ========================================================================= */
class WsConnection {
  constructor(socket, id) {
    this.socket = socket;
    this.id = id;
    this.buffer = Buffer.alloc(0);
    this.alive = true;
    this.roomCode = null;
    this.slot = -1;
    this.token = crypto.randomBytes(8).toString("hex");
    this.onMessage = null;
    this.onClose = null;

    socket.on("data", (chunk) => this._onData(chunk));
    socket.on("close", () => this._handleClose());
    socket.on("error", () => this._handleClose());
  }

  sendJSON(obj) {
    if (!this.alive || this.socket.destroyed) return;
    const payload = Buffer.from(JSON.stringify(obj), "utf8");
    const len = payload.length;
    let header;
    if (len < 126) {
      header = Buffer.from([0x81, len]);
    } else if (len < 65536) {
      header = Buffer.alloc(4);
      header[0] = 0x81;
      header[1] = 126;
      header.writeUInt16BE(len, 2);
    } else {
      header = Buffer.alloc(10);
      header[0] = 0x81;
      header[1] = 127;
      header.writeBigUInt64BE(BigInt(len), 2);
    }
    try {
      this.socket.write(Buffer.concat([header, payload]));
    } catch (_) {
      this._handleClose();
    }
  }

  _sendPong(payload) {
    if (!this.alive || this.socket.destroyed) return;
    const len = Math.min(125, payload.length);
    const frame = Buffer.concat([Buffer.from([0x8a, len]), payload.subarray(0, len)]);
    try {
      this.socket.write(frame);
    } catch (_) {}
  }

  _onData(chunk) {
    this.buffer = Buffer.concat([this.buffer, chunk]);
    while (this.buffer.length >= 2) {
      const b0 = this.buffer[0];
      const b1 = this.buffer[1];
      const opcode = b0 & 0x0f;
      const masked = (b1 & 0x80) !== 0;
      let payloadLen = b1 & 0x7f;
      let offset = 2;

      if (payloadLen === 126) {
        if (this.buffer.length < 4) return;
        payloadLen = this.buffer.readUInt16BE(2);
        offset = 4;
      } else if (payloadLen === 127) {
        if (this.buffer.length < 10) return;
        payloadLen = Number(this.buffer.readBigUInt64BE(2));
        offset = 10;
      }

      const maskLen = masked ? 4 : 0;
      if (this.buffer.length < offset + maskLen + payloadLen) return;

      const maskKey = masked ? this.buffer.subarray(offset, offset + 4) : null;
      offset += maskLen;
      const raw = Buffer.from(this.buffer.subarray(offset, offset + payloadLen));
      this.buffer = this.buffer.subarray(offset + payloadLen);

      if (masked && maskKey) {
        for (let i = 0; i < raw.length; i++) {
          raw[i] ^= maskKey[i % 4];
        }
      }

      if (opcode === 0x8) {
        this._handleClose();
        return;
      } else if (opcode === 0x9) {
        this._sendPong(raw);
      } else if (opcode === 0x1) {
        try {
          const msg = JSON.parse(raw.toString("utf8"));
          if (this.onMessage) this.onMessage(msg);
        } catch (_) {}
      }
    }
  }

  _handleClose() {
    if (!this.alive) return;
    this.alive = false;
    try {
      this.socket.destroy();
    } catch (_) {}
    if (this.onClose) this.onClose();
  }
}

/* =========================================================================
   AUTHORITATIVE MULTIPLAYER ROOM & REAL-TIME FIGHT SIMULATION
   ========================================================================= */
const rooms = new Map();
const clients = new Map();
let quickQueue = [];
let nextClientId = 1;

function generateRoomCode() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  for (let tries = 0; tries < 40; tries++) {
    let code = "";
    for (let i = 0; i < 5; i++) code += chars[Math.floor(Math.random() * chars.length)];
    if (!rooms.has(code)) return code;
  }
  return String(Date.now()).slice(-5);
}

function createBlankInput() {
  return {
    left: false,
    right: false,
    run: false,
    jumpPressed: false,
    attackPressed: false,
    heavyPressed: false,
    heavyHeld: false,
    specialPressed: false,
    ultimatePressed: false,
  };
}

class MatchRoom {
  constructor(code, isPrivate = false) {
    this.code = code;
    this.isPrivate = isPrivate;
    this.slots = [null, null]; // { conn, token, charId, ready, rematch, disconnectedAt, input }
    this.arenaId = "milharal_llanos";
    this.interactiveEnabled = true;
    this.bestOf = 3;

    this.phase = "LOBBY"; // LOBBY | VERSUS | ROUND_INTRO | FIGHTING | ROUND_OVER | MATCH_OVER
    this.phaseTimer = 0;
    this.round = 1;
    this.roundsWon = [0, 0];
    this.matchTimer = 99;
    this.matchElapsed = 0;
    this.roundWinnerSlot = -1;
    this.matchWinnerSlot = -1;

    this.arenaBounds = { width: 480, height: 270, groundY: 232, leftBound: 26, rightBound: 454 };
    this.fighters = [null, null];
    this.pendingEvents = [];
    this.combat = new CombatSystem({
      headless: true,
      onEvent: (type, payload) => {
        this.pendingEvents.push({ type, payload });
      },
    });
    this.tickCount = 0;
  }

  getPlayerCount() {
    return this.slots.filter((s) => s !== null).length;
  }

  addPlayer(conn) {
    const slotIdx = this.slots[0] === null ? 0 : this.slots[1] === null ? 1 : -1;
    if (slotIdx === -1) return -1;

    conn.roomCode = this.code;
    conn.slot = slotIdx;
    this.slots[slotIdx] = {
      conn,
      token: conn.token,
      charId: slotIdx === 0 ? "el_silbon" : "teke_teke",
      ready: false,
      rematch: false,
      disconnectedAt: 0,
      input: createBlankInput(),
    };
    return slotIdx;
  }

  broadcast(msg) {
    for (const s of this.slots) {
      if (s && s.conn && s.conn.alive) s.conn.sendJSON(msg);
    }
  }

  broadcastLobbyState() {
    this.broadcast({
      type: "room_update",
      code: this.code,
      isPrivate: this.isPrivate,
      arenaId: this.arenaId,
      interactiveEnabled: this.interactiveEnabled,
      bestOf: this.bestOf,
      phase: this.phase,
      players: this.slots.map((s, idx) =>
        s
          ? {
              slot: idx,
              connected: Boolean(s.conn && s.conn.alive),
              charId: s.charId,
              ready: s.ready,
              rematch: s.rematch,
            }
          : null
      ),
    });
  }

  startMatch() {
    if (!this.slots[0] || !this.slots[1]) return;
    this.slots[0].rematch = false;
    this.slots[1].rematch = false;
    this.round = 1;
    this.roundsWon = [0, 0];
    this.matchElapsed = 0;
    this.matchWinnerSlot = -1;

    const c1 = CHARACTER_ROSTER[this.slots[0].charId] || CHARACTER_ROSTER.el_silbon;
    const c2 = CHARACTER_ROSTER[this.slots[1].charId] || CHARACTER_ROSTER.teke_teke;
    this.fighters[0] = new Fighter(c1, 0, false);
    this.fighters[1] = new Fighter(c2, 1, false);
    this.fighters[0].reset(124, this.arenaBounds.groundY, 1, false);
    this.fighters[1].reset(356, this.arenaBounds.groundY, -1, false);
    this.combat.reset();
    this.pendingEvents = [];

    this.phase = "VERSUS";
    this.phaseTimer = 2.0;

    this.broadcast({
      type: "match_start",
      code: this.code,
      arenaId: this.arenaId,
      interactiveEnabled: this.interactiveEnabled,
      bestOf: this.bestOf,
      p1CharId: c1.id,
      p2CharId: c2.id,
    });
    this.broadcastSnapshot();
  }

  _beginRound(isFirst) {
    this.fighters[0].reset(124, this.arenaBounds.groundY, 1, !isFirst);
    this.fighters[1].reset(356, this.arenaBounds.groundY, -1, !isFirst);
    this.combat.reset();
    this.matchTimer = 99;
    this.roundWinnerSlot = -1;
    this.phase = "ROUND_INTRO";
    this.phaseTimer = 1.25;
    this.pendingEvents.push({ type: "round_intro", payload: { round: this.round } });
  }

  applyClientInput(slotIdx, incoming) {
    const slot = this.slots[slotIdx];
    if (!slot || !incoming) return;
    const cur = slot.input;
    cur.left = Boolean(incoming.left);
    cur.right = Boolean(incoming.right);
    cur.run = Boolean(incoming.run);
    cur.heavyHeld = Boolean(incoming.heavyHeld);
    // Latch edge-triggered presses so 30-60Hz network ticks never drop a tap!
    if (incoming.jumpPressed) cur.jumpPressed = true;
    if (incoming.attackPressed) cur.attackPressed = true;
    if (incoming.heavyPressed) cur.heavyPressed = true;
    if (incoming.specialPressed) cur.specialPressed = true;
    if (incoming.ultimatePressed) cur.ultimatePressed = true;
  }

  step(dt) {
    // Cleanup disconnected players after 15s reconnect grace period
    const now = Date.now();
    for (let i = 0; i < 2; i++) {
      const s = this.slots[i];
      if (s && (!s.conn || !s.conn.alive) && s.disconnectedAt > 0 && now - s.disconnectedAt > 15000) {
        this.slots[i] = null;
        this.phase = "LOBBY";
        this.broadcast({ type: "opponent_left" });
        this.broadcastLobbyState();
      }
    }

    if (this.phase === "LOBBY" || this.phase === "MATCH_OVER") return;
    if (!this.fighters[0] || !this.fighters[1]) return;

    this.tickCount += 1;

    if (this.phase === "VERSUS") {
      this.phaseTimer -= dt;
      if (this.phaseTimer <= 0) this._beginRound(true);
    } else if (this.phase === "ROUND_INTRO") {
      this.phaseTimer -= dt;
      this.fighters[0].update(dt, this.arenaBounds, this.fighters[1], null, this.combat);
      this.fighters[1].update(dt, this.arenaBounds, this.fighters[0], null, this.combat);
      if (this.phaseTimer <= 0) {
        this.phase = "FIGHTING";
        this.pendingEvents.push({ type: "fight_start", payload: { round: this.round } });
      }
    } else if (this.phase === "FIGHTING") {
      this.matchElapsed += dt;
      this.matchTimer = Math.max(0, this.matchTimer - dt);

      const frozen = this.combat.update(
        dt,
        this.fighters[0],
        this.fighters[1],
        this.arenaBounds,
        null,
        null
      );

      if (!frozen) {
        for (let i = 0; i < 2; i++) {
          const opp = this.fighters[1 - i];
          const inp = this.slots[i] ? this.slots[i].input : createBlankInput();
          this.fighters[i].applyInput(inp, this.arenaBounds, opp, null, this.combat);
          // Clear latched edge-triggered presses once applied
          inp.jumpPressed = false;
          inp.attackPressed = false;
          inp.heavyPressed = false;
          inp.specialPressed = false;
          inp.ultimatePressed = false;
        }
        this.fighters[0].update(dt, this.arenaBounds, this.fighters[1], null, this.combat);
        this.fighters[1].update(dt, this.arenaBounds, this.fighters[0], null, this.combat);
      }

      if (
        this.fighters[0].hp <= 0 ||
        this.fighters[1].hp <= 0 ||
        this.matchTimer <= 0
      ) {
        const p1Pct = this.fighters[0].hp / this.fighters[0].maxHp;
        const p2Pct = this.fighters[1].hp / this.fighters[1].maxHp;
        if (p1Pct > p2Pct) {
          this.roundWinnerSlot = 0;
          this.roundsWon[0] += 1;
          this.fighters[0].state = "VICTORY";
        } else if (p2Pct > p1Pct) {
          this.roundWinnerSlot = 1;
          this.roundsWon[1] += 1;
          this.fighters[1].state = "VICTORY";
        } else {
          this.roundWinnerSlot = -1;
        }
        this.phase = "ROUND_OVER";
        this.phaseTimer = 1.8;
        this.pendingEvents.push({
          type: "round_end",
          payload: {
            winnerSlot: this.roundWinnerSlot,
            byKO: this.fighters[0].hp <= 0 || this.fighters[1].hp <= 0,
            roundsWon: [...this.roundsWon],
          },
        });
      }
    } else if (this.phase === "ROUND_OVER") {
      const slowDt = dt * 0.38;
      this.combat.update(slowDt, this.fighters[0], this.fighters[1], this.arenaBounds, null, null);
      this.fighters[0].update(slowDt, this.arenaBounds, this.fighters[1], null, this.combat);
      this.fighters[1].update(slowDt, this.arenaBounds, this.fighters[0], null, this.combat);
      this.phaseTimer -= dt;
      if (this.phaseTimer <= 0) {
        const needed = Math.ceil(this.bestOf / 2);
        if (this.roundsWon[0] >= needed || this.roundsWon[1] >= needed) {
          this.matchWinnerSlot = this.roundsWon[0] >= needed ? 0 : 1;
          this.phase = "MATCH_OVER";
          this.pendingEvents.push({
            type: "match_end",
            payload: {
              winnerSlot: this.matchWinnerSlot,
              roundsWon: [...this.roundsWon],
              elapsed: Math.round(this.matchElapsed),
            },
          });
          this.broadcastSnapshot();
          return;
        }
        this.round += 1;
        this._beginRound(false);
      }
    }

    // Broadcast authoritative snapshot at 30Hz (every 2nd 60Hz sim tick) or immediately on events
    if (this.tickCount % 2 === 0 || this.pendingEvents.length > 0) {
      this.broadcastSnapshot();
    }
  }

  broadcastSnapshot() {
    if (!this.fighters[0] || !this.fighters[1]) return;
    const evs = this.pendingEvents;
    this.pendingEvents = [];
    this.broadcast({
      type: "state",
      phase: this.phase,
      phaseTimer: Math.round(this.phaseTimer * 100) / 100,
      round: this.round,
      bestOf: this.bestOf,
      roundsWon: this.roundsWon,
      matchTimer: Math.round(this.matchTimer * 10) / 10,
      matchElapsed: Math.round(this.matchElapsed),
      roundWinnerSlot: this.roundWinnerSlot,
      matchWinnerSlot: this.matchWinnerSlot,
      p1: this.fighters[0].serialize(),
      p2: this.fighters[1].serialize(),
      projectiles: this.combat.serializeProjectiles(),
      events: evs,
    });
  }
}

function detachClient(conn, immediateLeave = false) {
  quickQueue = quickQueue.filter((c) => c !== conn);
  if (!conn.roomCode) return;
  const room = rooms.get(conn.roomCode);
  if (!room) {
    conn.roomCode = null;
    conn.slot = -1;
    return;
  }

  const slot = room.slots[conn.slot];
  if (slot && slot.conn === conn) {
    if (immediateLeave || room.phase === "LOBBY") {
      room.slots[conn.slot] = null;
      if (room.phase !== "LOBBY") {
        room.phase = "LOBBY";
        room.broadcast({ type: "opponent_left" });
      }
      if (room.getPlayerCount() === 0) {
        rooms.delete(room.code);
      } else {
        room.broadcastLobbyState();
      }
    } else {
      // Mid-match unexpected drop: allow 15s reconnect window while notifying opponent
      slot.conn = null;
      slot.disconnectedAt = Date.now();
      room.broadcast({ type: "opponent_reconnecting" });
    }
  }
  conn.roomCode = null;
  conn.slot = -1;
}

function handleClientMessage(conn, msg) {
  if (!msg || typeof msg.type !== "string") return;

  if (msg.type === "ping") {
    conn.sendJSON({ type: "pong", ts: msg.ts });
    return;
  }

  if (msg.type === "quick_match") {
    detachClient(conn, true);
    quickQueue = quickQueue.filter((c) => c.alive && c !== conn);
    if (quickQueue.length > 0) {
      const peer = quickQueue.shift();
      const code = generateRoomCode();
      const room = new MatchRoom(code, false);
      rooms.set(code, room);
      const s0 = room.addPlayer(peer);
      const s1 = room.addPlayer(conn);
      peer.sendJSON({ type: "room_joined", code, slot: s0, token: peer.token });
      conn.sendJSON({ type: "room_joined", code, slot: s1, token: conn.token });
      room.broadcastLobbyState();
    } else {
      quickQueue.push(conn);
      conn.sendJSON({ type: "queue_waiting" });
    }
    return;
  }

  if (msg.type === "create_room") {
    detachClient(conn, true);
    const code = generateRoomCode();
    const room = new MatchRoom(code, Boolean(msg.isPrivate));
    rooms.set(code, room);
    const slot = room.addPlayer(conn);
    conn.sendJSON({ type: "room_joined", code, slot, token: conn.token });
    room.broadcastLobbyState();
    return;
  }

  if (msg.type === "join_room") {
    const code = String(msg.code || "").trim().toUpperCase();
    const room = rooms.get(code);
    if (!room) {
      conn.sendJSON({ type: "error", code: "ROOM_NOT_FOUND" });
      return;
    }
    if (room.getPlayerCount() >= 2) {
      conn.sendJSON({ type: "error", code: "ROOM_FULL" });
      return;
    }
    detachClient(conn, true);
    const slot = room.addPlayer(conn);
    conn.sendJSON({ type: "room_joined", code, slot, token: conn.token });
    room.broadcastLobbyState();
    return;
  }

  if (msg.type === "reconnect") {
    const code = String(msg.code || "").trim().toUpperCase();
    const token = String(msg.token || "");
    const room = rooms.get(code);
    if (!room) {
      conn.sendJSON({ type: "error", code: "ROOM_NOT_FOUND" });
      return;
    }
    const idx = room.slots.findIndex((s) => s && s.token === token);
    if (idx === -1) {
      conn.sendJSON({ type: "error", code: "RECONNECT_FAILED" });
      return;
    }
    room.slots[idx].conn = conn;
    room.slots[idx].disconnectedAt = 0;
    conn.roomCode = code;
    conn.slot = idx;
    conn.token = token;
    conn.sendJSON({ type: "room_joined", code, slot: idx, token });
    room.broadcastLobbyState();
    if (room.phase !== "LOBBY") room.broadcastSnapshot();
    return;
  }

  if (msg.type === "leave_room") {
    detachClient(conn, true);
    conn.sendJSON({ type: "left_room" });
    return;
  }

  const room = conn.roomCode ? rooms.get(conn.roomCode) : null;
  if (!room || conn.slot < 0) return;
  const mySlot = room.slots[conn.slot];
  if (!mySlot) return;

  if (msg.type === "select_char") {
    if (CHARACTER_ROSTER[msg.charId]) {
      mySlot.charId = msg.charId;
      room.broadcastLobbyState();
    }
  } else if (msg.type === "select_arena") {
    if (ARENA_CATALOG[msg.arenaId]) room.arenaId = msg.arenaId;
    if (typeof msg.interactiveEnabled === "boolean") {
      room.interactiveEnabled = msg.interactiveEnabled;
    }
    if ([1, 3, 5].includes(Number(msg.bestOf))) room.bestOf = Number(msg.bestOf);
    room.broadcastLobbyState();
  } else if (msg.type === "toggle_ready") {
    mySlot.ready = msg.ready !== undefined ? Boolean(msg.ready) : !mySlot.ready;
    room.broadcastLobbyState();
    if (room.slots[0] && room.slots[1] && room.slots[0].ready && room.slots[1].ready) {
      room.startMatch();
    }
  } else if (msg.type === "input") {
    room.applyClientInput(conn.slot, msg.input);
  } else if (msg.type === "rematch_request") {
    mySlot.rematch = true;
    room.broadcastLobbyState();
    if (room.slots[0] && room.slots[1] && room.slots[0].rematch && room.slots[1].rematch) {
      room.startMatch();
    }
  }
}

// Authoritative 60Hz Fixed-Timestep Real-Time Accumulator Server Loop
const FIXED_DT = 1 / 60;
let lastTickMs = Date.now();
let simAccumulator = 0;
setInterval(() => {
  const now = Date.now();
  const elapsed = Math.min(0.1, Math.max(0, (now - lastTickMs) / 1000));
  lastTickMs = now;
  simAccumulator += elapsed;
  while (simAccumulator >= FIXED_DT) {
    for (const room of rooms.values()) {
      room.step(FIXED_DT);
    }
    simAccumulator -= FIXED_DT;
  }
}, 10);

/* =========================================================================
   HTTP STATIC SERVER + WEBSOCKET UPGRADE HANDLER
   ========================================================================= */
const server = http.createServer((req, res) => {
  const safeUrl = decodeURIComponent((req.url || "/").split("?")[0]);

  if (safeUrl === "/api/health") {
    res.writeHead(200, {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
    });
    res.end(
      JSON.stringify({
        ok: true,
        game: "URBAN NIGHTMARES",
        version: "ALPHA 0.25",
        playersOnline: clients.size,
        activeRooms: rooms.size,
      })
    );
    return;
  }

  const relPath = safeUrl === "/" ? "index.html" : safeUrl.replace(/^\/+/, "");
  const filePath = path.resolve(ROOT, relPath);

  if (!filePath.startsWith(ROOT)) {
    res.writeHead(403);
    res.end("Forbidden");
    return;
  }

  fs.readFile(filePath, (err, content) => {
    if (err) {
      res.writeHead(err.code === "ENOENT" ? 404 : 500);
      res.end(err.code === "ENOENT" ? "Not Found" : "Server Error");
      return;
    }
    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, {
      "Content-Type": MIME_TYPES[ext] || "application/octet-stream",
      "Cache-Control": "no-store",
    });
    res.end(content);
  });
});

server.on("upgrade", (req, socket) => {
  const key = req.headers["sec-websocket-key"];
  if (!key) {
    socket.destroy();
    return;
  }

  const accept = crypto
    .createHash("sha1")
    .update(key + WS_MAGIC)
    .digest("base64");

  socket.write(
    [
      "HTTP/1.1 101 Switching Protocols",
      "Upgrade: websocket",
      "Connection: Upgrade",
      `Sec-WebSocket-Accept: ${accept}`,
      "",
      "",
    ].join("\r\n")
  );

  const id = nextClientId++;
  const conn = new WsConnection(socket, id);
  clients.set(id, conn);

  conn.onMessage = (msg) => handleClientMessage(conn, msg);
  conn.onClose = () => {
    clients.delete(id);
    detachClient(conn, false);
  };

  conn.sendJSON({ type: "welcome", clientId: id, version: "ALPHA 0.25" });
});

server.listen(PORT, () => {
  console.log(`URBAN NIGHTMARES Alpha 0.25 (HTTP + WebSocket) running at http://localhost:${PORT}`);
});
