import { Request, Response, NextFunction } from "express";

/**
 * Request validation middleware
 */
export function validateJsonBody(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  if (
    req.method !== "GET" &&
    req.method !== "DELETE" &&
    !req.is("application/json")
  ) {
    res.status(400).json({
      error: {
        code: "invalid_content_type",
        message: "Content-Type must be application/json",
        status: 400,
      },
    });
    return;
  }

  next();
}

/**
 * Request logging middleware
 */
export function requestLogger(
  req: Request,
  _res: Response,
  next: NextFunction,
): void {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
  next();
}

/**
 * Health check middleware
 */
export function healthCheck(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  if (req.path === "/health" && req.method === "GET") {
    res.json({ status: "ok", timestamp: new Date().toISOString() });
    return;
  }

  next();
}
