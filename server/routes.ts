import type { Express } from "express";
import { createServer, type Server } from "http";
import authRoutes from "./routes/auth.routes";
import ridesRoutes, { setSocketIO } from "./routes/rides.routes";
import { initializeSocketIO } from "./sockets";

export async function registerRoutes(app: Express): Promise<Server> {
  // Register API routes
  app.use('/api/auth', authRoutes);
  app.use('/api/rides', ridesRoutes);

  // Create HTTP server
  const httpServer = createServer(app);

  // Initialize Socket.IO
  const io = initializeSocketIO(httpServer);
  
  // Pass Socket.IO instance to routes that need it
  setSocketIO(io);

  return httpServer;
}
