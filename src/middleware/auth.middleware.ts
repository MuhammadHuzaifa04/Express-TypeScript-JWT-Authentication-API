import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

/**
 * Middleware to protect routes
 * It checks if token is valid
 */
export const protect = (req: Request, res: Response, next: NextFunction) => {
  try {
    const authHeader = req.headers.authorization;

    // Check if token exists
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        statusCode: 401,
        message: 'Unauthorized - No token provided',
      });
    }

    // Extract token
    const token = authHeader.split(' ')[1];

    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET as string);

    // Attach user info to request
    (req as any).user = decoded;

    next();
  } catch (error) {
    return res.status(401).json({
      statusCode: 401,
      message: 'Unauthorized - Invalid token',
    });
  }
};
