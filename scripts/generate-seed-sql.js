const fs = require("fs");
const path = require("path");
const ts = require("typescript");

const root = path.resolve(__dirname, "..");
const src = fs.readFileSync(path.join(root, "src/lib/seed.ts"), "utf8");
const js = ts.transpileModule(src, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
}).outputText;

const moduleShim = { exports: {} };
const fakeRequire = (id) => {
  if (id === "./analysis") return { buildLocalAnalysis: () => ({}) };
  return require(id);
};
new Function("exports", "require", "module", js)(moduleShim.exports, fakeRequire, moduleShim);
const db = moduleShim.exports.createSeedDb();

const q = (value) => {
  if (value === null || value === undefined) return "null";
  return `'${String(value).replace(/'/g, "''")}'`;
};
const qJson = (value) => `${q(JSON.stringify(value))}::jsonb`;
const qArray = (value) => `array[${(value ?? []).map(q).join(", ")}]::text[]`;

const lines = [];
lines.push("-- ============================================================");
lines.push("-- Aquiles · catálogo inicial");
lines.push("-- Entrenadores, lecciones y planes. No crea cuentas de auth.");
lines.push("-- Las valoraciones arrancan en 0: se calculan con reseñas reales.");
lines.push("-- Ejecutar después de 0001_init.sql.");
lines.push("-- ============================================================");
lines.push("");

lines.push("-- Entrenadores");
for (const t of db.trainers) {
  lines.push(
    `insert into public.trainers (id, user_id, display_name, federation, certification_id, verified, specialties, languages, level, price_cents, currency, bio, availability, rating, rating_count, sessions_count, active, created_at) values (` +
      `${q(t.id)}, null, ${q(t.displayName)}, ${q(t.federation)}, ${q(t.certificationId)}, ${t.verified}, ` +
      `${qArray(t.specialties)}, ${qArray(t.languages)}, ${q(t.level)}, ${t.priceCents}, ${q(t.currency)}, ` +
      `${q(t.bio)}, ${qArray(t.availability)}, 0, 0, ${t.sessionsCount}, ${t.active}, now())` +
      " on conflict (id) do update set display_name = excluded.display_name, federation = excluded.federation, certification_id = excluded.certification_id, verified = excluded.verified, specialties = excluded.specialties, languages = excluded.languages, level = excluded.level, price_cents = excluded.price_cents, currency = excluded.currency, bio = excluded.bio, availability = excluded.availability, rating = excluded.rating, rating_count = excluded.rating_count, sessions_count = excluded.sessions_count, active = excluded.active;",
  );
}
lines.push("");

lines.push("-- Lecciones");
for (const l of db.lessons) {
  lines.push(
    `insert into public.lessons (slug, title, level, category, minutes, summary, content, drills, published, position) values (` +
      `${q(l.slug)}, ${q(l.title)}, ${q(l.level)}, ${q(l.category)}, ${l.minutes}, ${q(l.summary)}, ` +
      `${qJson(l.content)}, ${qJson(l.drills)}, ${l.published}, ${l.position})` +
      " on conflict (slug) do update set title = excluded.title, level = excluded.level, category = excluded.category, minutes = excluded.minutes, summary = excluded.summary, content = excluded.content, drills = excluded.drills, published = excluded.published, position = excluded.position;",
  );
}
lines.push("");

lines.push("-- Planes");
for (const p of db.plans) {
  lines.push(
    `insert into public.plans (slug, title, weeks, level, goal, summary, weeks_data, published) values (` +
      `${q(p.slug)}, ${q(p.title)}, ${p.weeks}, ${q(p.level)}, ${q(p.goal)}, ${q(p.summary)}, ` +
      `${qJson(p.weeksData)}, ${p.published})` +
      " on conflict (slug) do update set title = excluded.title, weeks = excluded.weeks, level = excluded.level, goal = excluded.goal, summary = excluded.summary, weeks_data = excluded.weeks_data, published = excluded.published;",
  );
}
lines.push("");

fs.writeFileSync(path.join(root, "supabase/seed.sql"), lines.join("\n"), "utf8");
console.log(`seed.sql: ${db.trainers.length} trainers, ${db.lessons.length} lessons, ${db.plans.length} plans`);
