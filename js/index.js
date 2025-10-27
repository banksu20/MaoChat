import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { createServer } from "node:http";
import { Server } from "socket.io";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const app = express();

const server = createServer(app);

const io = new Server(server);



io.on("connection", (socket) => {
  console.log("user connected!");

  socket.on("chat:message", (msg) => {
    console.log("received", JSON.stringify(msg, null, 2));

    io.emit('chat:message', msg)
  });
});


app.use(express.static(__dirname));


app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "index.html"));
});

server.listen(8888, () => {
  console.log("this is port 8888");
});
