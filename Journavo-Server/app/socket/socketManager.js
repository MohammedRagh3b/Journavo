// Keeps track of connected users: { userId -> socketId }
const connectedUsers = new Map();

let _io = null;

function initSocket(server) {
  const { Server } = require("socket.io");
  _io = new Server(server, {
    cors: { origin: "*", methods: ["GET", "POST"] },
  });

  _io.on("connection", (socket) => {
    // Client sends their userId right after connecting
    socket.on("register", (userId) => {
      if (userId) {
        connectedUsers.set(String(userId), socket.id);
        console.log(`🔔 User ${userId} connected (socket: ${socket.id})`);
      }
    });

    socket.on("disconnect", () => {
      // Remove user from map on disconnect
      for (const [uid, sid] of connectedUsers.entries()) {
        if (sid === socket.id) {
          connectedUsers.delete(uid);
          console.log(`🔕 User ${uid} disconnected`);
          break;
        }
      }
    });
  });

  return _io;
}

// Emit a notification to a specific user if they're online
function notifyUser(userId, event, data) {
  if (!_io) return;
  const socketId = connectedUsers.get(String(userId));
  if (socketId) {
    _io.to(socketId).emit(event, data);
  }
}

function getIO() {
  return _io;
}

module.exports = { initSocket, notifyUser, getIO };
