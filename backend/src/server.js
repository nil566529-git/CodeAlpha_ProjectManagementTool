import express from "express";
import http from "http";
import { Server } from "socket.io";
import cors from "cors";
import dotenv from "dotenv";
import connectDB from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";
import projectRoutes from "./routes/projectRoutes.js";
import taskRoutes from "./routes/taskRoutes.js";

dotenv.config();
connectDB();

const app = express();
const server = http.createServer(app);

const clientUrl = process.env.CLIENT_URL || "http://localhost:5173";

const io = new Server(server, {
  cors: { origin: clientUrl, methods: ["GET", "POST"] },
});

app.use(cors({ origin: clientUrl }));
app.use(express.json());

// Attach io instance to every request so controllers can emit events
app.use((req, res, next) => {
  req.io = io;
  next();
});

app.get("/api/health", (req, res) => res.json({ status: "ok" }));

app.use("/api/auth", authRoutes);
app.use("/api/projects", projectRoutes);
app.use("/api/tasks", taskRoutes);

// Socket.io: clients join a room per project to receive scoped real-time updates
io.on("connection", (socket) => {
  socket.on("project:join", (projectId) => {
    socket.join(projectId);
  });

  socket.on("project:leave", (projectId) => {
    socket.leave(projectId);
  });

  socket.on("disconnect", () => {
    // no-op, room membership is cleaned up automatically
  });
});

// Generic error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: "Something went wrong on the server" });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => console.log(`Server running on port ${PORT}`));
