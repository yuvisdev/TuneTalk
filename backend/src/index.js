import express from "express";
import dotenv from "dotenv";
import { clerkMiddleware } from "@clerk/express";
import fileUpload from "express-fileupload";
import path from "path";
import cors from "cors";
import fs from "fs";
import { createServer } from "http";

import { initializeSocket } from "./lib/socket.js";
import { connectDB } from "./lib/db.js";

import userRoutes from "./routes/user.route.js";
import adminRoutes from "./routes/admin.route.js";
import authRoutes from "./routes/auth.route.js";
import songRoutes from "./routes/song.route.js";
import albumRoutes from "./routes/album.route.js";
import statRoutes from "./routes/stat.route.js";

// Load environment variables
dotenv.config();

const __dirname = path.resolve();
const app = express();
const PORT = process.env.PORT || 8080;

// Create HTTP server and initialize sockets
const httpServer = createServer(app);
initializeSocket(httpServer);

// Enable CORS
app.use(
  cors({
    origin: "http://localhost:3000", // change to frontend URL in production
    credentials: true,
  })
);

// Body parser
app.use(express.json());

// Clerk authentication
app.use(clerkMiddleware());

// File upload configuration
app.use(
  fileUpload({
    useTempFiles: true,
    tempFileDir: path.join(__dirname, "tmp"),
    createParentPath: true,
    limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
  })
);

// API routes
app.use("/api/users", userRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/songs", songRoutes);
app.use("/api/albums", albumRoutes);
app.use("/api/stats", statRoutes);

// Serve frontend
const frontendDistPath = path.join(__dirname, "../frontend/dist");

if (fs.existsSync(frontendDistPath)) {
  app.use(express.static(frontendDistPath));

  // Fallback middleware for SPA (works with your router)
  app.use((req, res, next) => {
    if (req.path.startsWith("/api")) return next(); // skip API routes
    const indexPath = path.join(frontendDistPath, "index.html");
    if (fs.existsSync(indexPath)) {
      console.log("Frontend route hit:", req.path);
      return res.sendFile(indexPath);
    }
    next();
  });
} else {
  console.warn(
    "⚠️ Frontend build not found. Run `npm run build` in frontend folder."
  );
}

// Error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    message:
      process.env.NODE_ENV === "production"
        ? "Internal server error"
        : err.message,
  });
});

// Start server and connect DB
httpServer.listen(PORT, async () => {
  console.log(`✅ Server is running on port ${PORT}`);
  await connectDB();
});
