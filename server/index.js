const http = require("http");
const { Server } = require("socket.io");

const PORT = Number(process.env.PORT || 5196);

const server = http.createServer((req, res) => {
  if (req.url === "/health") {
    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ ok: true }));
    return;
  }
  res.writeHead(404);
  res.end();
});

const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"],
  },
});

io.on("connection", (socket) => {
  const leaveCurrentRoom = () => {
    const roomId = socket.data.roomId;
    if (!roomId) return;
    socket.leave(roomId);
    socket.to(roomId).emit("user-left", { socketId: socket.id });
    socket.data.roomId = null;
    socket.data.screenStreamId = null;
  };

  socket.on("join-room", ({ roomId, userName, micMuted = false, camOff = false }) => {
    if (!roomId) return;
    leaveCurrentRoom();

    const safeName = (userName || "Guest").trim().slice(0, 40) || "Guest";
    socket.data.roomId = roomId;
    socket.data.userName = safeName;
    socket.data.micMuted = Boolean(micMuted);
    socket.data.camOff = Boolean(camOff);
    socket.data.screenStreamId = null;

    const roomSockets = io.sockets.adapter.rooms.get(roomId);
    const existingPeers = [];
    if (roomSockets) {
      for (const peerId of roomSockets) {
        const peerSocket = io.sockets.sockets.get(peerId);
        if (peerSocket && peerId !== socket.id) {
          existingPeers.push({
            socketId: peerId,
            userName: peerSocket.data.userName || "Guest",
            micMuted: Boolean(peerSocket.data.micMuted),
            camOff: Boolean(peerSocket.data.camOff),
            screenStreamId: peerSocket.data.screenStreamId || null,
          });
        }
      }
    }

    socket.join(roomId);
    socket.emit("existing-peers", existingPeers);
    socket.to(roomId).emit("user-joined", {
      socketId: socket.id,
      userName: safeName,
      micMuted: Boolean(micMuted),
      camOff: Boolean(camOff),
      screenStreamId: null,
    });
  });

  socket.on("webrtc-offer", ({ to, offer }) => {
    if (!to || !offer) return;
    io.to(to).emit("webrtc-offer", {
      from: socket.id,
      offer,
      userName: socket.data.userName || "Guest",
      micMuted: Boolean(socket.data.micMuted),
      camOff: Boolean(socket.data.camOff),
      screenStreamId: socket.data.screenStreamId || null,
    });
  });

  socket.on("webrtc-answer", ({ to, answer }) => {
    if (!to || !answer) return;
    io.to(to).emit("webrtc-answer", {
      from: socket.id,
      answer,
    });
  });

  socket.on("webrtc-ice-candidate", ({ to, candidate }) => {
    if (!to || !candidate) return;
    io.to(to).emit("webrtc-ice-candidate", {
      from: socket.id,
      candidate,
    });
  });

  socket.on("media-state", ({ micMuted, camOff }) => {
    const roomId = socket.data.roomId;
    if (!roomId) return;
    socket.data.micMuted = Boolean(micMuted);
    socket.data.camOff = Boolean(camOff);
    socket.to(roomId).emit("media-state", {
      socketId: socket.id,
      micMuted: socket.data.micMuted,
      camOff: socket.data.camOff,
    });
  });

  socket.on("screen-started", ({ streamId }) => {
    const roomId = socket.data.roomId;
    if (!roomId || !streamId) return;
    socket.data.screenStreamId = streamId;
    socket.to(roomId).emit("screen-started", {
      socketId: socket.id,
      streamId,
    });
  });

  socket.on("screen-stopped", () => {
    const roomId = socket.data.roomId;
    if (!roomId) return;
    socket.data.screenStreamId = null;
    socket.to(roomId).emit("screen-stopped", { socketId: socket.id });
  });

  socket.on("chat-message", ({ text }) => {
    const roomId = socket.data.roomId;
    const cleanText = (text || "").trim();
    if (!roomId || !cleanText) return;
    io.to(roomId).emit("chat-message", {
      id: `${socket.id}-${Date.now()}`,
      senderId: socket.id,
      userName: socket.data.userName || "Guest",
      text: cleanText.slice(0, 1000),
      timestamp: Date.now(),
    });
  });

  socket.on("reaction", ({ emoji }) => {
    const roomId = socket.data.roomId;
    const cleanEmoji = typeof emoji === "string" ? emoji.trim().slice(0, 16) : "";
    if (!roomId || !cleanEmoji) return;
    io.to(roomId).emit("reaction", {
      id: `${socket.id}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      socketId: socket.id,
      userName: socket.data.userName || "Guest",
      emoji: cleanEmoji,
    });
  });

  socket.on("leave-room", leaveCurrentRoom);
  socket.on("disconnect", leaveCurrentRoom);
});

server.listen(PORT, "0.0.0.0", () => {
  console.log(`AloTeam signaling server listening on port ${PORT}`);
});
