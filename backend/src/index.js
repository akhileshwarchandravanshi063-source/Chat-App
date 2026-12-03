import "dotenv/config";
import express from "express";
import cookieParser from "cookie-parser";
import cors from "cors";

import path from "path";

import { connectDB } from "./lib/db.js";

import authRoutes from "./routes/auth.route.js";
import messageRoutes from "./routes/message.route.js";
import { app, server } from "./lib/socket.js";

const PORT = process.env.PORT || 5001;
// backend/ folder, independent of the directory the server is started from
const __dirname = path.resolve(import.meta.dirname, "..");

// Images are sent as base64 strings, which easily exceed the 100kb default limit
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));
app.use(cookieParser());
app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
  })
);

app.use("/api/auth", authRoutes);
app.use("/api/messages", messageRoutes);

if (process.env.NODE_ENV === "production") {
  app.use(express.static(path.join(__dirname, "../frontend/dist")));

  // Express 5 no longer accepts "*" as a path; use a named wildcard instead
  app.get("/{*splat}", (req, res) => {
    res.sendFile(path.join(__dirname, "../frontend", "dist", "index.html"));
  });
}

// Return JSON for errors such as payloads over the size limit or malformed JSON
app.use((err, req, res, next) => {
  if (res.headersSent) return next(err);
  const status = err.status || err.statusCode || 500;
  const message =
    err.type === "entity.too.large"
      ? "File is too large"
      : status === 500
        ? "Internal server error"
        : err.message;
  if (status === 500) console.error("Unhandled error:", err);
  res.status(status).json({ message });
});

const start = async () => {
  await connectDB();
  server.listen(PORT, () => {
    console.log("server is running on PORT:" + PORT);
  });
};

start();
