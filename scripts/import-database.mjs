import { loadEnvFile } from 'node:process';
import { readFile } from 'node:fs/promises';
import { neon } from '@neondatabase/serverless';
import assert from 'node:assert/strict';

// Importa un respaldo sin borrar ni reemplazar registros existentes.
loadEnvFile(process.argv[3] || '.env.neon');
if (!process.argv[2]) throw new Error('Uso: node scripts/import-database.mjs backups/.../database.json [.env.neon]');
const snapshot = JSON.parse(await readFile(process.argv[2], 'utf8'));
const sql = neon(process.env.DATABASE_URL);
const allowed = new Set(['wedding_settings', 'wedding_photos', 'wedding_guests', 'wedding_sessions', 'wedding_rate_limits']);
const queries = [];
for (const [table, rows] of Object.entries(snapshot.tables)) {
  if (!allowed.has(table)) throw new Error(`Tabla no prevista: ${table}. Revisar su esquema antes de importar.`);
  if (!Array.isArray(rows)) throw new Error('Respaldo invalido');
  if (rows.length) queries.push(sql.query(`INSERT INTO public."${table}" SELECT * FROM json_populate_recordset(NULL::public."${table}", $1::json)`, [JSON.stringify(rows)]));
}
if (queries.length) await sql.transaction(queries);
const normalize = value => Array.isArray(value) ? value.map(normalize) : value && typeof value === 'object' ? Object.fromEntries(Object.keys(value).sort().map(key => [key, normalize(value[key])])) : value;
for (const [table, rows] of Object.entries(snapshot.tables)) {
  const actual = await sql.query(`SELECT row_to_json(t) AS row FROM public."${table}" t`);
  const canonical = records => records.map(row => JSON.stringify(normalize(row))).sort();
  assert.deepEqual(canonical(actual.map(record => record.row)), canonical(rows), `Verificacion fallida: ${table}`);
  console.log(`${table}: ${rows.length} registros verificados`);
}
console.log('Importacion y verificacion completas. Ya se puede actualizar DATABASE_URL del servidor.');
