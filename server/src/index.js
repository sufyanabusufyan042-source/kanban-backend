const express = require("express");
const http = require("http");
const cors = require("cors");
const dotenv = require("dotenv");

const { connectDatabase } = require("./config/database");
const { createSocketServer } = require("./socket");
const socketServices = require("./socket/services");

const boardRoutes = require("./routes/board.routes");
const columnRoutes = require("./routes/column.routes");
const cardRoutes = require("./routes/card.routes");

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

app.use("/boards", boardRoutes);
app.use("/columns", columnRoutes);
app.use("/cards", cardRoutes);

app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

// http.createServer (instead of app.listen) so Socket.IO can attach to
// the same server and same port as the REST API.
const httpServer = http.createServer(app);

// socketServices adapts services/board.service.js + services/card.service.js
// (async, throwing) to the shape socket/events/*.js expects. See
// socket/services.js for details.
createSocketServer(httpServer, socketServices);

const PORT = process.env.PORT || 5000;

async function startServer() {
  await connectDatabase();

  httpServer.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
    console.log("Socket.IO attached to the same server");
  });
}

startServer();
