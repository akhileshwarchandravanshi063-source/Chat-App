import { Server } from "socket.io";
import http from "http";
import express from "express";
import jwt from "jsonwebtoken";
import User from "../models/user.model.js";

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: ["http://localhost:5173"],
    credentials: true,
  },
  // detect dropped connections (closed laptop, lost network) within ~15s
  // instead of the default ~45s, so online status stays accurate
  pingInterval: 10000,
  pingTimeout: 5000,
});

// used to store online users: { userId: Set<socketId> }
// a user can have several tabs/devices open at the same time
const userSocketMap = new Map();

const getOnlineUserIds = () => [...userSocketMap.keys()];

// every socket of a user joins a room named after the user id,
// so emitting to that room reaches all of the user's tabs
export function emitToUser(userId, event, payload) {
  io.to(String(userId)).emit(event, payload);
}

const parseCookies = (header = "") =>
  Object.fromEntries(
    header
      .split(";")
      .map((part) => part.trim())
      .filter(Boolean)
      .map((part) => {
        const index = part.indexOf("=");
        if (index === -1) return [part, ""];
        try {
          return [part.slice(0, index), decodeURIComponent(part.slice(index + 1))];
        } catch {
          return [part.slice(0, index), part.slice(index + 1)];
        }
      })
  );

// Authenticate every socket with the same httpOnly JWT cookie the REST API uses.
// The user id comes from the verified token, never from the client, so nobody
// can connect as another user and receive their messages.
io.use(async (socket, next) => {
  try {
    const token = parseCookies(socket.handshake.headers.cookie).jwt;
    if (!token) return next(new Error("Unauthorized - No Token Provided"));

    const decoded = jwt.verify(token, process.env.JWT_SECRET_KEY);
    const user = await User.exists({ _id: decoded.userId });
    if (!user) return next(new Error("Unauthorized - User not found"));

    socket.data.userId = String(decoded.userId);
    next();
  } catch {
    next(new Error("Unauthorized - Invalid Token"));
  }
});

io.on("connection", (socket) => {
  const { userId } = socket.data;

  socket.join(userId);
  if (!userSocketMap.has(userId)) userSocketMap.set(userId, new Set());
  userSocketMap.get(userId).add(socket.id);

  // io.emit() is used to send events to all the connected clients
  io.emit("getOnlineUsers", getOnlineUserIds());

  socket.on("disconnect", () => {
    const sockets = userSocketMap.get(userId);
    sockets?.delete(socket.id);
    if (sockets && sockets.size === 0) userSocketMap.delete(userId);
    io.emit("getOnlineUsers", getOnlineUserIds());
  });
});

export { io, app, server };
