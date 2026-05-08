import express from "express";
import cors from "cors";
import path from "path";
import { createServer as createViteServer } from "vite";
import authRoutes from "./app/routes/auth";
import { initDb } from "./app/db/session";
import { capabilityAuthMiddleware } from "./app/core/security";
import dotenv from "dotenv";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Initialize DB Schema
  await initDb();

  app.use(cors());
  app.use(express.json());

  // Health Endpoint for Liveness Probes
  app.get("/api/health", (req, res) => {
    res.json({ status: "healthy", timestamp: new Date().toISOString() });
  });

  // Public Auth Routes
  app.use("/api/auth", authRoutes);

  // Protected Data Endpoint
  app.get("/api/secure-data", capabilityAuthMiddleware, (req, res) => {
    res.json({
      message: "Accessed sensitive gateway data.",
      sensitive_data: "CONFIDENTIAL-CLOUD-NODE-01-ACTIVE",
      audit_log: "Access verified via AES-256 Capability Code."
    });
  });

  // Vite middleware for development (Frontend serving)
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`CloudGate Server running on http://localhost:${PORT}`);
  });
}

startServer();
