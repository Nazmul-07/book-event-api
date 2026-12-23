import type { ErrorRequestHandler } from 'express';
import { ZodError } from 'zod';

export class HttpError extends Error {
  constructor(
    public readonly statusCode: number,
    message: string,
  ) {
    super(message);
    this.name = 'HttpError';
  }
}

export const errorMiddleware: ErrorRequestHandler = (error, _req, res, _next) => {
  void _next;

  if (isMalformedJsonError(error)) {
    res.status(400).json({
      success: false,
      message: 'Malformed JSON request',
      error: {},
    });
    return;
  }

  if (error instanceof ZodError) {
    res.status(400).json({
      success: false,
      message: 'Invalid request input',
      error: error.issues.map((issue) => ({
        path: issue.path.join('.'),
        message: issue.message,
      })),
    });
    return;
  }

  if (error instanceof HttpError) {
    res.status(error.statusCode).json({
      success: false,
      message: error.message,
      error: {},
    });
    return;
  }

  if (isMongoDuplicateKeyError(error)) {
    res.status(409).json({
      success: false,
      message: 'This email has already booked this event',
      error: {},
    });
    return;
  }

  if (process.env.NODE_ENV !== 'production') {
    console.error(error);
  }

  res.status(500).json({
    success: false,
    message: 'Internal server error',
    error: {},
  });
};

function isMongoDuplicateKeyError(error: unknown): error is { code: number } {
  return typeof error === 'object' && error !== null && 'code' in error && error.code === 11000;
}

function isMalformedJsonError(error: unknown): error is { type: string } {
  return (
    typeof error === 'object' &&
    error !== null &&
    'type' in error &&
    error.type === 'entity.parse.failed'
  );
}
