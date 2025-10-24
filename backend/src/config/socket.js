// socket.js
let io = null;

function init(server) {
  const { Server } = require("socket.io");
  io = new Server(server, {
    cors: {
      origin: [
        "http://localhost:5173",
        "https://tsarasoa-lodge.vercel.app",
        "https://tsarasoa.vercel.app",
        "https://tsarasoa.com",
        "https://www.tsarasoa.com",
      ],
      methods: ["GET", "POST"],
      credentials: true,
    },
  });

  io.on("connection", (socket) => {
    console.log("Client connecté :", socket.id);
  });

  return io;
}

function getIo() {
  if (!io) {
    throw new Error("Socket.io n’est pas initialisé !");
  }
  return io;
}

module.exports = { init, getIo };
