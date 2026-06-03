import express from "express";
import dotenv from "dotenv";
import prisma from "./db";
import { errorHandler } from "./utils";
import { requestLogger, healthCheck, validateJsonBody } from "./middleware";
import merchantRoutes from "./routes/merchants";
import walletRoutes from "./routes/wallets";
import transactionRoutes from "./routes/transactions";

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(requestLogger);
app.use(healthCheck);
app.use(validateJsonBody);

// Routes
app.use("/api/merchants", merchantRoutes);
app.use("/api/wallets", walletRoutes);
app.use("/api/transactions", transactionRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    error: {
      code: "not_found",
      message: `Route ${req.method} ${req.path} not found`,
      status: 404,
    },
  });
});

// Error handler
app.use(errorHandler);

// Graceful shutdown
process.on("SIGTERM", async () => {
  console.log("SIGTERM received, shutting down gracefully");
  await prisma.$disconnect();
  process.exit(0);
});

process.on("SIGINT", async () => {
  console.log("SIGINT received, shutting down gracefully");
  await prisma.$disconnect();
  process.exit(0);
});

// Start server
const startServer = async () => {
  try {
    // Test database connection
    await prisma.$executeRaw`SELECT 1`;
    console.log("✓ Database connected");

    app.listen(PORT, () => {
      console.log(`✓ Server running on port ${PORT}`);
      console.log(`✓ Health check: http://localhost:${PORT}/health`);
    });
  } catch (error) {
    console.error("Failed to start server:", error);
    await prisma.$disconnect();
    process.exit(1);
  }
};

startServer();

export default app;
