import "server-only";
import { promises as fs } from "node:fs";
import { randomUUID } from "node:crypto";
import path from "node:path";
import type { DemoDB } from "./types";
import { createSeedDb } from "./seed";

const SERVERLESS = Boolean(process.env.VERCEL);
// En Vercel el directorio del proyecto es de solo lectura; /tmp sí se puede
// escribir y sobrevive mientras viva la instancia.
const FILE =
  process.env.DEMO_DB_PATH ??
  path.join(SERVERLESS ? "/tmp" : process.cwd(), ".data", "demo-db.json");

let cache: DemoDB | null = null;
let loadPromise: Promise<DemoDB> | null = null;
let queue: Promise<unknown> = Promise.resolve();
let canPersist = true;

async function init(): Promise<DemoDB> {
  try {
    const raw = await fs.readFile(FILE, "utf8");
    const parsed = JSON.parse(raw) as DemoDB;
    parsed.loginEvents ??= [];
    for (const user of parsed.users) {
      user.loginCount ??= 0;
      user.lastLoginAt ??= null;
      user.lastSeenAt ??= null;
      user.lastAuthMethod ??= null;
    }
    cache = parsed;
  } catch {
    cache = createSeedDb();
    await persist(cache);
  }
  return cache;
}

async function load(): Promise<DemoDB> {
  if (cache) return cache;
  if (!loadPromise) {
    loadPromise = init().finally(() => {
      loadPromise = null;
    });
  }
  return loadPromise;
}

async function persist(db: DemoDB): Promise<void> {
  if (!canPersist) return;
  try {
    await fs.mkdir(path.dirname(FILE), { recursive: true });
    const tmp = `${FILE}.${process.pid}.${randomUUID()}.tmp`;
    await fs.writeFile(tmp, JSON.stringify(db, null, 2), "utf8");
    await fs.rename(tmp, FILE);
  } catch {
    // Sin disco escribible la demo sigue en memoria; se pierde al reiniciar.
    canPersist = false;
  }
}

/** Devuelve una copia para que nadie mute el estado fuera de updateDb. */
export async function readDb(): Promise<DemoDB> {
  return structuredClone(await load());
}

export function updateDb<T>(mutator: (db: DemoDB) => T | Promise<T>): Promise<T> {
  const run = queue.then(async () => {
    const db = await load();
    const next = structuredClone(db);
    const result = await mutator(next);
    cache = next;
    await persist(next);
    return result;
  });
  queue = run.then(
    () => undefined,
    () => undefined,
  );
  return run;
}

export async function resetDemoDb(): Promise<void> {
  const db = createSeedDb();
  cache = db;
  await persist(db);
}
