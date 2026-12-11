import { NextFunction, Request, Response } from 'express';
import jwt, { JwtPayload } from 'jsonwebtoken';
import { env } from '../config/env';
import { HttpError } from '../utils/http-error';

type UserRole = 'USER' | 'ADMIN';
export interface AuthRequest extends Request { user?: { id: string; role: UserRole } }
export function authenticate(req: AuthRequest, _res: Response, next: NextFunction) {
  try {
    const header = req.headers.authorization;
    if (!header?.startsWith('Bearer ')) throw new HttpError(401, 'Authentication required');
    const decoded = jwt.verify(header.slice(7), env.jwtSecret) as JwtPayload;
    if (typeof decoded.id !== 'string' || (decoded.role !== 'USER' && decoded.role !== 'ADMIN')) {
      throw new HttpError(401, 'Invalid token');
    }
    req.user = { id: decoded.id, role: decoded.role };
    next();
  } catch (error) {
    next(error instanceof HttpError ? error : new HttpError(401, 'Invalid or expired token'));
  }
}
