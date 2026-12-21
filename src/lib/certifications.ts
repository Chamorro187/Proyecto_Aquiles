import "server-only";
import { promises as fs } from "node:fs";
import path from "node:path";
import { isDemoMode } from "./env";
import { createSupabaseAdminClient } from "./supabase/admin";

export const CERT_BUCKET = "certifications";
export const MAX_CERT_BYTES = 10 * 1024 * 1024;

const MIME_BY_EXT: Record<string, string> = {
  ".pdf": "application/pdf",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
};

export type CertificationCheck =
  | { ok: true; ext: string; mime: string; fileName: string }
  | { ok: false; code: "missing" | "type" | "size" };

/** Valida el título antes de crear la cuenta: PDF, JPG o PNG, hasta 10 MB. */
export function validateCertification(file: unknown): CertificationCheck {
  if (!(file instanceof File) || file.size === 0) return { ok: false, code: "missing" };
  const fileName = (file.name || "titulo").trim();
  const ext = path.extname(fileName).toLowerCase();
  const mime = MIME_BY_EXT[ext];
  if (!mime) return { ok: false, code: "type" };
  // Algunos navegadores dejan file.type vacío; si viene, debe ser coherente con la extensión.
  if (
    file.type &&
    file.type !== "application/octet-stream" &&
    file.type !== mime
  ) {
    return { ok: false, code: "type" };
  }
  if (file.size > MAX_CERT_BYTES) return { ok: false, code: "size" };
  return { ok: true, ext, mime, fileName };
}

function demoRoot(): string {
  return (
    process.env.DEMO_CERTS_DIR?.trim() ||
    path.join(process.env.VERCEL ? "/tmp" : process.cwd(), ".data", "certifications")
  );
}

function safeStoredName(name: string, ext: string): string {
  const base = path
    .basename(name, path.extname(name))
    .replace(/[^\p{L}\p{N}._-]+/gu, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 60);
  return `${Date.now()}-${base || "titulo"}${ext}`;
}

/**
 * Guarda el título en Supabase Storage (bucket privado `certifications`, ruta <userId>/<archivo>)
 * o en disco local en modo demo. Devuelve la ruta y el nombre original.
 */
export async function saveCertification(
  userId: string,
  file: File,
): Promise<{ path: string; fileName: string }> {
  const check = validateCertification(file);
  if (!check.ok) throw new Error(`cert_${check.code}`);
  const buffer = Buffer.from(await file.arrayBuffer());
  const stored = safeStoredName(check.fileName, check.ext);

  if (isDemoMode()) {
    const dir = path.join(demoRoot(), userId);
    await fs.mkdir(dir, { recursive: true });
    await fs.writeFile(path.join(dir, stored), buffer);
    return { path: path.join(userId, stored), fileName: check.fileName };
  }

  const admin = createSupabaseAdminClient();
  // El bucket se crea al primer alta si el proyecto aún no lo tiene (no requiere SQL manual).
  const { data: bucket } = await admin.storage.getBucket(CERT_BUCKET);
  if (!bucket) {
    const { error } = await admin.storage.createBucket(CERT_BUCKET, {
      public: false,
      fileSizeLimit: MAX_CERT_BYTES,
      allowedMimeTypes: Object.values(MIME_BY_EXT),
    });
    if (error && !/already|exists|duplicate/i.test(error.message)) {
      throw new Error(error.message);
    }
  }

  const objectPath = `${userId}/${stored}`;
  const { error } = await admin.storage.from(CERT_BUCKET).upload(objectPath, buffer, {
    contentType: check.mime,
    cacheControl: "private, max-age=0",
    upsert: false,
  });
  if (error) throw new Error(error.message);
  return { path: objectPath, fileName: check.fileName };
}

/** Borra un título subido. Se usa para deshacer un alta a medias. */
export async function deleteCertification(certPath: string | null | undefined): Promise<void> {
  if (!certPath) return;
  try {
    if (isDemoMode()) {
      const root = path.resolve(demoRoot());
      const target = path.resolve(root, certPath);
      if (target.startsWith(root + path.sep)) await fs.rm(target, { force: true });
      return;
    }
    const admin = createSupabaseAdminClient();
    await admin.storage.from(CERT_BUCKET).remove([certPath]);
  } catch (cause) {
    console.error("[certificaciones] limpieza:", cause);
  }
}

export type CertificationFile = {
  fileName: string;
  contentType: string;
  body: Buffer;
};

export async function readDemoCertification(certPath: string): Promise<CertificationFile | null> {
  const root = path.resolve(demoRoot());
  const target = path.resolve(root, certPath);
  if (!target.startsWith(root + path.sep)) return null;
  try {
    const body = await fs.readFile(target);
    const fileName = path.basename(target).replace(/^\d+-/, "");
    const ext = path.extname(fileName).toLowerCase();
    return {
      fileName,
      contentType: MIME_BY_EXT[ext] ?? "application/octet-stream",
      body,
    };
  } catch {
    return null;
  }
}

/** Busca el último título subido por un entrenador en el bucket privado. */
export async function findCertificationObject(
  userId: string,
): Promise<{ path: string; fileName: string } | null> {
  const admin = createSupabaseAdminClient();
  const { data, error } = await admin.storage.from(CERT_BUCKET).list(userId, {
    limit: 20,
    sortBy: { column: "name", order: "desc" },
  });
  if (error || !data) return null;
  const file = data.find((item) => Boolean(item.id) && Boolean(item.name));
  if (!file) return null;
  return { path: `${userId}/${file.name}`, fileName: file.name.replace(/^\d+-/, "") };
}

/** Indica si el entrenador tiene un título disponible para revisar. */
export async function trainerHasCertification(trainer: {
  userId: string | null;
  certificationPath?: string | null;
}): Promise<boolean> {
  if (isDemoMode()) return Boolean(trainer.certificationPath);
  if (!trainer.userId) return false;
  try {
    return (await findCertificationObject(trainer.userId)) !== null;
  } catch (cause) {
    console.error("[certificaciones] comprobación:", cause);
    return false;
  }
}

export async function signedCertificationUrl(
  objectPath: string,
  expiresIn = 120,
): Promise<string | null> {
  const admin = createSupabaseAdminClient();
  const { data, error } = await admin.storage.from(CERT_BUCKET).createSignedUrl(objectPath, expiresIn);
  if (error || !data?.signedUrl) return null;
  return data.signedUrl;
}
