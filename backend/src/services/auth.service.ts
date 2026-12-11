import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { prisma } from '../db/prisma';
import { env } from '../config/env';
import { HttpError } from '../utils/http-error';

export const registerSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().email().transform(v => v.toLowerCase()),
  password: z.string().min(8).max(100),
});
export const loginSchema = z.object({
  email: z.string().trim().email().transform(v => v.toLowerCase()),
  password: z.string().min(1),
});

type UserRole = 'USER' | 'ADMIN';
function normalizeRole(role: string): UserRole {
  return role === 'ADMIN' ? 'ADMIN' : 'USER';
}
function issueToken(user: { id: string; role: UserRole }) {
  return jwt.sign({ id: user.id, role: user.role }, env.jwtSecret, { expiresIn: '1d' });
}

export async function register(input: z.infer<typeof registerSchema>) {
  const existing = await prisma.user.findUnique({ where: { email: input.email } });
  if (existing) throw new HttpError(409, 'An account with this email already exists');
  const passwordHash = await bcrypt.hash(input.password, 12);
  const user = await prisma.user.create({ data: { name: input.name, email: input.email, passwordHash } });
  const role = normalizeRole(user.role);
  return { token: issueToken({ id: user.id, role }), user: { id: user.id, name: user.name, email: user.email, phone: user.phone, role } };
}

export async function login(input: z.infer<typeof loginSchema>) {
  const user = await prisma.user.findUnique({ where: { email: input.email } });
  if (!user || !(await bcrypt.compare(input.password, user.passwordHash))) {
    throw new HttpError(401, 'Invalid email or password');
  }
  const role = normalizeRole(user.role);
  return { token: issueToken({ id: user.id, role }), user: { id: user.id, name: user.name, email: user.email, phone: user.phone, role } };
}
