import 'dotenv/config';
import { createHash } from 'node:crypto';
import { readFile, readdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import pg from 'pg';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const command = process.argv[2];
const force = process.argv.includes('--force');
const folder = command === 'seed' ? 'database/seeders' : 'database/migrations';
if (!['init', 'migrate', 'seed'].includes(command)) throw new Error('Uso: node scripts/db.js init|migrate|seed [--force]');

const adminConnectionString = (process.env.POSTGRES_USER && process.env.POSTGRES_PASSWORD && process.env.POSTGRES_DB)
  ? `postgres://${encodeURIComponent(process.env.POSTGRES_USER)}:${encodeURIComponent(process.env.POSTGRES_PASSWORD)}@${process.env.POSTGRES_HOST || 'localhost'}:${process.env.POSTGRES_PORT || 5432}/${process.env.POSTGRES_DB}`
  : null;

const connectionString = process.env.DATABASE_ADMIN_URL
  || adminConnectionString
  || process.env.DATABASE_URL;

// PostgreSQL gestionado (Neon) exige TLS: DB_SSL=true o ?sslmode=require en la URL (pg lo lee de ella).
const ssl = process.env.DB_SSL === 'true' ? { rejectUnauthorized: true } : undefined;
const client = new pg.Client({ connectionString, ssl });

// Ejecuta un archivo de database/init como lo hace psql en el primer arranque de Docker.
// Solo hacen falta dos metacomandos (02_create_web_user.sql): \getenv y \gexec.
async function ejecutarScriptPsql(sql) {
  const variables = {};
  let pendiente = '';
  for (const linea of sql.split(/\r?\n/)) {
    const getenv = /^\s*\\getenv\s+(\w+)\s+(\w+)\s*$/.exec(linea);
    if (getenv) {
      variables[getenv[1]] = process.env[getenv[2]] ?? '';
      continue;
    }
    const conVariables = linea.replace(/:'(\w+)'/g, (texto, nombre) => (
      nombre in variables ? client.escapeLiteral(variables[nombre]) : texto));
    const gexec = /^(.*)\\gexec\s*$/.exec(conVariables);
    if (gexec) {
      if (pendiente.trim()) await client.query(pendiente);
      pendiente = '';
      const { rows } = await client.query({ text: gexec[1], rowMode: 'array' });
      for (const fila of rows) for (const sentencia of fila) if (sentencia) await client.query(sentencia);
      continue;
    }
    pendiente += `${conVariables}\n`;
  }
  if (pendiente.trim()) await client.query(pendiente);
}

// db:init prepara una base VACÍA (p. ej. Neon) igual que el primer arranque del contenedor:
// ejecuta database/init/*.sql en orden y registra database/migrations/*.sql como aplicadas
// (paridad 1:1 entre ambas carpetas), para que db:migrate solo aplique las que lleguen después.
async function inicializar() {
  const { rows } = await client.query("SELECT to_regnamespace('seguridad') IS NOT NULL AS existe");
  if (rows[0].existe) throw new Error('La base ya tiene el esquema de artesa: usa pnpm db:migrate para aplicar migraciones nuevas.');
  if (!process.env.WEB_DB_PASSWORD) throw new Error('db:init requiere WEB_DB_PASSWORD (contraseña del rol web_user que usará el backend).');

  const archivosInit = (await readdir(path.join(root, 'database/init'))).filter((file) => file.endsWith('.sql')).sort();
  for (const nombre of archivosInit) {
    await client.query('BEGIN');
    try {
      await ejecutarScriptPsql(await readFile(path.join(root, 'database/init', nombre), 'utf8'));
      await client.query('COMMIT');
      console.log(`Aplicado init/${nombre}.`);
    } catch (error) {
      await client.query('ROLLBACK');
      throw new Error(`init/${nombre}: ${error.message}`);
    }
  }

  const migraciones = (await readdir(path.join(root, 'database/migrations'))).filter((file) => file.endsWith('.sql')).sort();
  for (const nombre of migraciones) {
    const sql = await readFile(path.join(root, 'database/migrations', nombre), 'utf8');
    const checksum = createHash('sha256').update(sql.replace(/\r\n/g, '\n')).digest('hex');
    await client.query(`
      INSERT INTO public.schema_migrations(nombre, checksum, tipo) VALUES ($1, $2, 'migrate')
      ON CONFLICT (nombre) DO NOTHING
    `, [nombre, checksum]);
  }
  console.log(`Esquema listo: ${archivosInit.length} archivos de init aplicados y ${migraciones.length} migraciones registradas.`);
}

await client.connect();
try {
  await client.query(`CREATE TABLE IF NOT EXISTS public.schema_migrations (
    nombre TEXT PRIMARY KEY, aplicado_en TIMESTAMPTZ NOT NULL DEFAULT now(), checksum TEXT NOT NULL, tipo TEXT NOT NULL
  )`);
  if (command === 'init') await inicializar();
  const files = command === 'init'
    ? []
    : (await readdir(path.join(root, folder))).filter((file) => file.endsWith('.sql')).sort();
  for (const nombre of files) {
    const sql = await readFile(path.join(root, folder, nombre), 'utf8');
    const rawChecksum = createHash('sha256').update(sql).digest('hex');
    const lfChecksum = createHash('sha256').update(sql.replace(/\r\n/g, '\n')).digest('hex');
    const crlfChecksum = createHash('sha256').update(sql.replace(/\r?\n/g, '\r\n')).digest('hex');
    const checksumsValidos = new Set([rawChecksum, lfChecksum, crlfChecksum]);

    const existente = await client.query('SELECT checksum FROM public.schema_migrations WHERE nombre = $1', [nombre]);
    if (existente.rowCount && !(force && command === 'seed')) {
      if (checksumsValidos.has(existente.rows[0].checksum)) {
        console.log(`Omitiendo ${nombre}: ya aplicado.`);
        continue;
      }
      if (command === 'migrate') {
        throw new Error(`${nombre} cambió después de ser aplicado`);
      }
      console.log(`Reaplicando ${nombre}: se detectaron cambios en el seeder.`);
    }

    if (nombre === '002_usuario_web.sql' && process.env.WEB_DB_PASSWORD) {
      const rol = await client.query("SELECT 1 FROM pg_roles WHERE rolname = 'web_user'");
      if (!rol.rowCount) await client.query('CREATE ROLE web_user LOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE INHERIT NOREPLICATION NOBYPASSRLS');
      await client.query(`GRANT CONNECT ON DATABASE "${client.database.replaceAll('"', '""')}" TO web_user`);
    }
    await client.query('BEGIN');
    try {
      if (nombre === '002_usuario_web.sql' && process.env.WEB_DB_PASSWORD) {
        await client.query('SELECT set_config($1, $2, false)', ['app.web_db_password', process.env.WEB_DB_PASSWORD]);
      }
      await client.query(sql);
      await client.query(`
        INSERT INTO public.schema_migrations(nombre, checksum, tipo)
        VALUES ($1, $2, $3)
        ON CONFLICT (nombre) DO UPDATE
          SET checksum = EXCLUDED.checksum, aplicado_en = now(), tipo = EXCLUDED.tipo
      `, [nombre, lfChecksum, command]);
      await client.query('COMMIT');
      console.log(`Aplicado ${nombre}.`);
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    }
  }
} finally {
  await client.end();
}
