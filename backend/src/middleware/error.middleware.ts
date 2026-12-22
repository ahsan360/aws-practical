import { Request, Response, NextFunction } from 'express';
import { Prisma } from '@prisma/client';
import { AppError } from '../utils/errors';
import { config } from '../config';

export function errorHandler(
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  // Handle operational AppError
  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      success: false,
      message: err.message,
      errors: err.errors || null,
    });
    return;
  }

  // Handle Prisma Known Request Errors
  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === 'P2025') {
      res.status(404).json({
        success: false,
        message: 'The requested record was not found',
      });
      return;
    }
    if (err.code === 'P2002') {
      res.status(409).json({
        success: false,
        message: 'A unique constraint violation occurred',
      });
      return;
    }
  }

  // Handle Prisma Validation Errors
  if (err instanceof Prisma.PrismaClientValidationError) {
    res.status(400).json({
      success: false,
      message: 'Invalid database query parameters',
    });
    return;
  }

  // Unhandled / Internal Server Error
  console.error('Unhandled Server Error:', err);

  res.status(500).json({
    success: false,
    message: 'An internal server error occurred',
    ...(config.isProduction ? {} : { details: err.message, stack: err.stack }),
  });
}
