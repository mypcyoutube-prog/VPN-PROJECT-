const { PrismaClient } = require('@prisma/client');

// Reuse the instance across hot reloads in development.
const globalForPrisma = globalThis;

const db =
  globalForPrisma.prisma ||
  new PrismaClient({
    log: process.env.NODE_ENV === 'development' ? ['warn', 'error'] : ['error'],
  });

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = db;
}

async function connectDb() {
  await db.$connect();
}

async function disconnectDb() {
  await db.$disconnect();
}

module.exports = { db, connectDb, disconnectDb };
