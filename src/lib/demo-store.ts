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

type DemoStore = {
  cache: DemoDB | null;
  loadPromise: Promise<DemoDB> | null;
  queue: Promise<unknown>;
  canPersist: boolean;
};

// Los server actions invocados desde componentes cliente se compilan en una
// capa con su propia copia de este módulo. El estado compartido vive en
// globalThis para que la capa de acciones y la de páginas lean la misma caché
// y compartan la cola de escritura.
const globalStore = globalThis as typeof globalThis & {
  __aquilesDemoStore?: DemoStore;
};
const store =
  (globalStore.__aquilesDemoStore ??= {
    cache: null,
    loadPromise: null,
    queue: Promise.resolve(),
    canPersist: true,
  });

async function persist(db: DemoDB): Promise<void> {
  if (!store.canPersist) return;
  try {
    await fs.mkdir(path.dirname(FILE), { recursive: true });
    const tmp = `${FILE}.${process.pid}.${randomUUID()}.tmp`;
    await fs.writeFile(tmp, JSON.stringify(db, null, 2), "utf8");
    await fs.rename(tmp, FILE);
  } catch {
    // Sin disco escribible la demo sigue en memoria; se pierde al reiniciar.
    store.canPersist = false;
  }
}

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
    store.cache = parsed;
  } catch {
    store.cache = createSeedDb();
    await persist(store.cache);
  }
  return store.cache;
}

async function load(): Promise<DemoDB> {
  if (store.cache) return store.cache;
  if (!store.loadPromise) {
    store.loadPromise = init().finally(() => {
      store.loadPromise = null;
    });
  }
  return store.loadPromise;
}

/** Devuelve una copia para que nadie mute el estado fuera de updateDb. */
export async function readDb(): Promise<DemoDB> {
  return structuredClone(await load());
}

export function updateDb<T>(mutator: (db: DemoDB) => T | Promise<T>): Promise<T> {
  const run = store.queue.then(async () => {
    const db = await load();
    const next = structuredClone(db);
    const result = await mutator(next);
    store.cache = next;
    await persist(next);
    return result;
  });
  store.queue = run.then(
    () => undefined,
    () => undefined,
  );
  return run;
}

export async function resetDemoDb(): Promise<void> {
  const db = createSeedDb();
  store.cache = db;
  await persist(db);
}
