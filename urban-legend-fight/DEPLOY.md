# URBAN NIGHTMARES — ALPHA 0.25 (O MUNDO DAS LENDAS)
## Guia de Execução Local, Rede Local (LAN) e Deploy Online

### 1. Executar Localmente (PC / Rede Local)
O servidor em [server.js](server.js) usa apenas módulos nativos do Node.js (`http`, `fs`, `path`, `crypto`) — **não exige `npm install`**.

```bash
node server.js
```

- Abra **http://localhost:8085** no navegador.
- Para testar o **Multijogador Online** no mesmo PC, abra duas abas em **http://localhost:8085**, entre em **JOGAR ONLINE**, crie uma sala em uma aba e entre com o código de 5 caracteres na outra (ou use **PARTIDA RÁPIDA** nas duas abas).
- Para jogar com outro PC na mesma rede Wi-Fi/LAN, descubra o IP local do servidor (ex.: `192.168.0.15`) e abra `http://192.168.0.15:8085` no outro computador.

### 2. Deploy na Internet (Render, Railway, Fly.io ou VPS)
1. Suba a pasta do projeto (`index.html`, `style.css`, `server.js`, `src/`, `assets/`).
2. Configure o comando de inicialização como:
   ```bash
   node server.js
   ```
3. O servidor lê automaticamente a variável de ambiente `PORT` (`process.env.PORT || 8085`) e aceita conexões HTTP e WebSocket (`ws://` ou `wss://`) na mesma porta.
4. Endpoint de verificação de saúde: `GET /api/health`.
5. No cliente web, o endereço WebSocket é detectado automaticamente a partir da URL acessada, ou pode ser informado manualmente em **JOGAR ONLINE → ENDEREÇO DO SERVIDOR** (ex.: `wss://seu-servidor.onrender.com`).
