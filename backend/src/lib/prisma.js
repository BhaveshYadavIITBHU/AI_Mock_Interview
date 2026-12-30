const { PrismaClient } = require('@prisma/client');

// Shared singleton prevents exhausting PostgreSQL/Neon connection pools across modules
const prisma = new PrismaClient();

module.exports = prisma;
