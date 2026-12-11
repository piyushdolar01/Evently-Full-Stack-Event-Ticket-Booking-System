import { app } from './app';
import { env } from './config/env';
import { prisma } from './db/prisma';
const server = app.listen(env.port, () => console.log(`Evently API running on :${env.port}`));
process.on('SIGINT', async () => { server.close(); await prisma.$disconnect(); process.exit(0); });
