import dotenv from 'dotenv';
dotenv.config();
export const env = {
  port: Number(process.env.PORT || 4000),
  jwtSecret: process.env.JWT_SECRET || 'development-only-change-me',
  clientOrigin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
};
if (env.jwtSecret === 'development-only-change-me' && process.env.NODE_ENV === 'production') {
  throw new Error('JWT_SECRET must be configured in production');
}
