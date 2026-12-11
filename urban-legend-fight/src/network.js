/* =========================================================================
   URBAN NIGHTMARES — ALPHA 0.25 (THE WORLD OF LEGENDS)
   ONLINE MULTIPLAYER WEBSOCKET CLIENT (Real-Time Rooms, Sync & Reconnect)
   ========================================================================= */

(function () {
  window.ULF = window.ULF || {};

  class NetworkClient {
    constructor(game) {
      this.game = game;
      this.ws = null;
      this.connected = false;
      this.roomCode = null;
      this.slot = -1; // 0 = P1, 1 = P2
      this.token = null;
      this.roomState = null;
      this.pingMs = 0;
      this.pingTimer = null;
      this.inQueue = false;

      const savedUrl = localStorage.getItem("ulf_server_url");
      this.customUrl = savedUrl || "";
    }

    getDefaultWsUrl() {
      if (this.customUrl) return this.customUrl;
      if (typeof window !== "undefined" && window.location && window.location.host) {
        const proto = window.location.protocol === "https:" ? "wss:" : "ws:";
        return `${proto}//${window.location.host}`;
      }
      return "ws://localhost:8085";
    }

    setCustomUrl(url) {
      this.customUrl = String(url || "").trim();
      localStorage.setItem("ulf_server_url", this.customUrl);
    }

    connect(onReady) {
      if (this.connected && this.ws && this.ws.readyState === 1) {
        if (onReady) onReady();
        return;
      }

      this.disconnect(false);
      const url = this.getDefaultWsUrl();
      if (this.game && this.game.ui) {
        this.game.ui.setOnlineStatus("connecting");
      }

      try {
        this.ws = new WebSocket(url);
      } catch (err) {
        if (this.game && this.game.ui) this.game.ui.setOnlineStatus("error");
        return;
      }

      this.ws.onopen = () => {
        this.connected = true;
        if (this.game && this.game.ui) this.game.ui.setOnlineStatus("connected");
        this._startPing();

        // Auto-reconnect to active room if we held a valid token
        if (this.roomCode && this.token) {
          this.send({ type: "reconnect", code: this.roomCode, token: this.token });
        }
        if (onReady) onReady();
      };

      this.ws.onmessage = (ev) => {
        try {
          const msg = JSON.parse(ev.data);
          this._handleMessage(msg);
        } catch (_) {}
      };

      this.ws.onclose = () => {
        this.connected = false;
        this.inQueue = false;
        this._stopPing();
        if (this.game && this.game.ui) this.game.ui.setOnlineStatus("offline");
      };

      this.ws.onerror = () => {
        this.connected = false;
        if (this.game && this.game.ui) this.game.ui.setOnlineStatus("error");
      };
    }

    disconnect(clearSession = true) {
      this._stopPing();
      if (clearSession) {
        this.roomCode = null;
        this.slot = -1;
        this.token = null;
        this.roomState = null;
        this.inQueue = false;
      }
      if (this.ws) {
        try {
          this.ws.close();
        } catch (_) {}
        this.ws = null;
      }
      this.connected = false;
    }

    _startPing() {
      this._stopPing();
      this.pingTimer = setInterval(() => {
        if (this.connected) this.send({ type: "ping", ts: Date.now() });
      }, 3000);
    }

    _stopPing() {
      if (this.pingTimer) {
        clearInterval(this.pingTimer);
        this.pingTimer = null;
      }
    }

    send(obj) {
      if (!this.ws || this.ws.readyState !== 1) return false;
      try {
        this.ws.send(JSON.stringify(obj));
        return true;
      } catch (_) {
        return false;
      }
    }

    quickMatch() {
      this.connect(() => {
        this.inQueue = true;
        this.send({ type: "quick_match" });
      });
    }

    createRoom(isPrivate) {
      this.connect(() => {
        this.inQueue = false;
        this.send({ type: "create_room", isPrivate: Boolean(isPrivate) });
      });
    }

    joinRoom(code) {
      const clean = String(code || "").trim().toUpperCase();
      if (!clean) return;
      this.connect(() => {
        this.inQueue = false;
        this.send({ type: "join_room", code: clean });
      });
    }

    leaveRoom() {
      this.inQueue = false;
      this.send({ type: "leave_room" });
      this.roomCode = null;
      this.slot = -1;
      this.token = null;
      this.roomState = null;
    }

    selectChar(charId) {
      this.send({ type: "select_char", charId });
    }

    selectArena(arenaId, interactiveEnabled, bestOf) {
      this.send({ type: "select_arena", arenaId, interactiveEnabled, bestOf });
    }

    toggleReady(ready) {
      this.send({ type: "toggle_ready", ready });
    }

    sendInput(input) {
      this.send({ type: "input", input });
    }

    requestRematch() {
      this.send({ type: "rematch_request" });
    }

    _handleMessage(msg) {
      switch (msg.type) {
        case "pong":
          this.pingMs = Math.max(1, Date.now() - (msg.ts || Date.now()));
          if (this.game && this.game.ui) this.game.ui.updateOnlinePing(this.pingMs);
          break;

        case "queue_waiting":
          this.inQueue = true;
          if (this.game && this.game.ui) this.game.ui.onOnlineQueueWaiting();
          break;

        case "room_joined":
          this.inQueue = false;
          this.roomCode = msg.code;
          this.slot = msg.slot;
          this.token = msg.token;
          if (this.game && this.game.ui) this.game.ui.onOnlineRoomJoined(msg);
          break;

        case "room_update":
          this.roomState = msg;
          if (this.game && this.game.ui) this.game.ui.onOnlineRoomUpdate(msg);
          break;

        case "match_start":
          if (this.game) this.game.onOnlineMatchStart(msg);
          break;

        case "state":
          if (this.game) this.game.onOnlineStateSnapshot(msg);
          break;

        case "opponent_left":
          if (this.game) this.game.onOnlineOpponentLeft();
          break;

        case "opponent_reconnecting":
          if (this.game && this.game.ui) this.game.ui.showToast(this.game.i18n.t("onlineReconnecting"));
          break;

        case "left_room":
          this.roomCode = null;
          this.slot = -1;
          this.roomState = null;
          if (this.game && this.game.ui) this.game.ui.onOnlineLeftRoom();
          break;

        case "error":
          if (this.game && this.game.ui) this.game.ui.onOnlineError(msg.code);
          break;

        default:
          break;
      }
    }
  }

  window.ULF.NetworkClient = NetworkClient;
})();
