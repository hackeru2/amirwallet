import { Request, Response, NextFunction } from "express";
import { ApiError } from "./errors";
import { ErrorResponse } from "../types";

/**
 * Global error handler middleware
 */
export function errorHandler(
  error: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void {
  console.error("Error:", error);

  if (error instanceof ApiError) {
    const response: ErrorResponse = {
      error: {
        code: error.code,
        message: error.message,
        status: error.status,
        ...(error.details && { details: error.details }),
      },
    };
    res.status(error.status).json(response);
    return;
  }

  if (error instanceof Error) {
    const response: ErrorResponse = {
      error: {
        code: "internal_error",
        message: error.message,
        status: 500,
      },
    };
    res.status(500).json(response);
    return;
  }

  const response: ErrorResponse = {
    error: {
      code: "internal_error",
      message: "An unexpected error occurred",
      status: 500,
    },
  };
  res.status(500).json(response);
}

/**
 * Async handler wrapper to catch errors in async route handlers
 */
export function asyncHandler(
  fn: (req: Request, res: Response, next: NextFunction) => Promise<void>,
) {
  return (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}
