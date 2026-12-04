import { PrismaClient } from '@prisma/client';
import { PrismaClient as SqlitePrismaClient } from '../generated/prisma-sqlite/index.js';

const globalForPrisma = globalThis;

function stripInsensitiveMode(obj) {
  if (!obj || typeof obj !== 'object') return obj;
  if (Array.isArray(obj)) return obj.map(stripInsensitiveMode);
  const out = {};
  for (const [k, v] of Object.entries(obj)) {
    if (k === 'mode' && v === 'insensitive') continue;
    out[k] = stripInsensitiveMode(v);
  }
  return out;
}

function serializeProjectWriteData(data) {
  if (!data || typeof data !== 'object') return data;
  const copy = { ...data };
  if (Array.isArray(copy.requiredSkills)) {
    copy.requiredSkills = JSON.stringify(copy.requiredSkills);
  }
  if (Array.isArray(copy.tags)) {
    copy.tags = JSON.stringify(copy.tags);
  }
  return copy;
}

function parseArrayField(val) {
  if (Array.isArray(val)) return val;
  if (typeof val === 'string') {
    try {
      const parsed = JSON.parse(val);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return val ? val.split(',').map((s) => s.trim()).filter(Boolean) : [];
    }
  }
  return [];
}

function normalizeProjectResult(res) {
  if (!res || typeof res !== 'object') return res;
  if (Array.isArray(res)) return res.map(normalizeProjectResult);
  const out = { ...res };
  if ('requiredSkills' in out) out.requiredSkills = parseArrayField(out.requiredSkills);
  if ('tags' in out) out.tags = parseArrayField(out.tags);
  if (out.project && typeof out.project === 'object') {
    out.project = normalizeProjectResult(out.project);
  }
  return out;
}

function createSqliteClient() {
  const base = new SqlitePrismaClient({ log: ['error'] });
  return base.$extends({
    query: {
      $allModels: {
        async $allOperations({ model, operation, args, query }) {
          const nextArgs = args ? { ...args } : {};
          if (nextArgs.where) {
            nextArgs.where = stripInsensitiveMode(nextArgs.where);
          }
          if (model === 'Project') {
            if (nextArgs.data) nextArgs.data = serializeProjectWriteData(nextArgs.data);
            if (nextArgs.create) nextArgs.create = serializeProjectWriteData(nextArgs.create);
            if (nextArgs.update) nextArgs.update = serializeProjectWriteData(nextArgs.update);
          }
          const result = await query(nextArgs);
          return normalizeProjectResult(result);
        },
      },
    },
  });
}

function getPgClient() {
  if (!globalForPrisma.pgPrisma) {
    globalForPrisma.pgPrisma = new PrismaClient({
      log:
        process.env.NODE_ENV === 'development' && process.env.DATABASE_URL?.includes('localhost')
          ? ['query', 'error', 'warn']
          : ['error'],
    });
  }
  return globalForPrisma.pgPrisma;
}

export function getSqliteClient() {
  if (!globalForPrisma.sqlitePrisma) {
    globalForPrisma.sqlitePrisma = createSqliteClient();
  }
  return globalForPrisma.sqlitePrisma;
}

function isDbConnectionError(error) {
  const msg = error?.message || '';
  return (
    error?.name === 'PrismaClientInitializationError' ||
    msg.includes("Can't reach database server") ||
    msg.includes('ECONNREFUSED') ||
    msg.includes('ETIMEDOUT') ||
    msg.includes('ENOTFOUND') ||
    msg.includes('Connection terminated unexpectedly')
  );
}

const forceSqlite =
  process.env.USE_SQLITE === 'true' || process.env.DATABASE_URL?.startsWith('file:');

if (globalForPrisma.useSqliteFallback === undefined) {
  globalForPrisma.useSqliteFallback = Boolean(forceSqlite);
}

function createModelProxy(modelName) {
  return new Proxy(
    {},
    {
      get(_, methodName) {
        return async (...args) => {
          if (globalForPrisma.useSqliteFallback) {
            return getSqliteClient()[modelName][methodName](...args);
          }
          try {
            return await getPgClient()[modelName][methodName](...args);
          } catch (error) {
            if (isDbConnectionError(error)) {
              console.warn(
                `[prisma] PostgreSQL unreachable (${error.message?.split('\n')[0]}). Falling back to local SQLite (prisma/dev.db).`
              );
              globalForPrisma.useSqliteFallback = true;
              return getSqliteClient()[modelName][methodName](...args);
            }
            throw error;
          }
        };
      },
    }
  );
}

export const prisma = new Proxy(
  {},
  {
    get(_, prop) {
      if (prop === '$disconnect') {
        return async () => {
          await globalForPrisma.pgPrisma?.$disconnect();
          await globalForPrisma.sqlitePrisma?.$disconnect();
        };
      }
      if (prop === '$transaction') {
        return async (arg) => {
          const client = globalForPrisma.useSqliteFallback ? getSqliteClient() : getPgClient();
          return client.$transaction(arg);
        };
      }
      return createModelProxy(prop);
    },
  }
);

export default prisma;
