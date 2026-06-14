const http = require("http");
const app  = require("./src/app");
const { initSocket } = require("./app/socket/socketManager");
const { port }       = require("./config/envConfig");

const server = http.createServer(app);

// Init socket.io on the same server
initSocket(server);

server.listen(port, () => {
  console.log(`✅ Server is running on port: ${port}`);
  console.log(`🔔 Socket.io is ready`);
});
