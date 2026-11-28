import { loadEnvFile } from 'node:process';
import { mkdir, writeFile } from 'node:fs/promises';
import { neon } from '@neondatabase/serverless';

loadEnvFile(process.argv[2] || '.env');
const sql = neon(process.env.DATABASE_URL);
const tables = await sql`SELECT tablename FROM pg_tables WHERE schemaname = 'public' ORDER BY tablename`;
const quote = value => '"' + value.replaceAll('"', '""') + '"';
const results = tables.length ? await sql.transaction(tables.map(({ tablename }) =>
  sql.query(`SELECT row_to_json(t) AS row FROM public.${quote(tablename)} t`)
), { isolationLevel: 'RepeatableRead', readOnly: true }) : [];
const columns = await sql`SELECT table_name, column_name, data_type, udt_name, is_nullable, column_default FROM information_schema.columns WHERE table_schema = 'public' ORDER BY table_name, ordinal_position`;
const snapshot = { exportedAt: new Date().toISOString(), columns, tables: Object.fromEntries(tables.map(({ tablename }, index) => [tablename, results[index].map(record => record.row)])) };
const directory = `backups/${snapshot.exportedAt.replaceAll(':', '-')}`;
await mkdir(directory, { recursive: true });
await writeFile(`${directory}/database.json`, JSON.stringify(snapshot, null, 2) + '\n', { flag: 'wx' });
let markdown = `# Exportación completa de la base de datos anterior\n\nFecha UTC: ${snapshot.exportedAt}\n\nContiene datos privados. No publicar. Los campos bytea (fotografías) se conservan completos en hexadecimal PostgreSQL (\\x…). No se incluyen contraseñas de conexión.\n\n`;
for (const [name, rows] of Object.entries(snapshot.tables)) {
  markdown += `## ${name}\n\nRegistros: ${rows.length}\n\n### Columnas\n\n\`\`\`json\n${JSON.stringify(columns.filter(column => column.table_name === name), null, 2)}\n\`\`\`\n\n### Datos completos\n\n\`\`\`json\n${JSON.stringify(rows, null, 2)}\n\`\`\`\n\n`;
}
await writeFile(`${directory}/base-de-datos-anterior.md`, markdown, { flag: 'wx' });
console.log(JSON.stringify({ directory, counts: Object.fromEntries(Object.entries(snapshot.tables).map(([name, rows]) => [name, rows.length])) }));
