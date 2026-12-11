import { NextFunction, Response } from 'express';
import { AuthRequest } from './auth.middleware';
import { HttpError } from '../utils/http-error';
export function requireAdmin(req: AuthRequest, _res: Response, next: NextFunction) {
  if (req.user?.role !== 'ADMIN') return next(new HttpError(403, 'Admin access required'));
  next();
}
