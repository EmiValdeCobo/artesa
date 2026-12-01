import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const leer = (archivo) => readFile(new URL(`../${archivo}`, import.meta.url), 'utf8');

// env.js valida variables al importarse: se fijan antes de cargarlo.
process.env.JWT_SECRET ||= 'test_jwt_secret_artesa_32_chars_long_ok';
process.env.DATABASE_URL ||= 'postgres://web_user:x@localhost:5432/artesa_test';
const { parseOrigenes, requiereSsl } = await import('../backend/src/config/env.js');
const { comprobarSalud, esperaDelIntento, ESPERAS_REINTENTO, UMBRAL_AVISO_MS } = await import('../frontend/src/api/salud.js');

test('deploy: CORS_ORIGIN acepta varios orígenes y quita la barra final', () => {
  assert.equal(parseOrigenes(undefined), 'http://localhost:5173');
  assert.equal(parseOrigenes('https://artesa.vercel.app/'), 'https://artesa.vercel.app');
  assert.deepEqual(
    parseOrigenes(' https://artesa.vercel.app , http://localhost:5173 ,'),
    ['https://artesa.vercel.app', 'http://localhost:5173'],
  );
});

test('deploy: SSL a PostgreSQL por DB_SSL o por sslmode en la URL (Neon)', () => {
  assert.equal(requiereSsl(undefined, 'postgres://u:p@localhost/db'), false);
  assert.equal(requiereSsl('true', 'postgres://u:p@localhost/db'), true);
  assert.equal(requiereSsl(undefined, undefined, 'postgres://u:p@ep-x.neon.tech/neondb?sslmode=require'), true);
  assert.equal(requiereSsl('false', 'postgres://u:p@ep-x.neon.tech/neondb?sslmode=require'), false);
});

test('deploy: Sequelize y el runner de migraciones pasan ssl cuando se pide', async () => {
  const [db, runner, raiz] = await Promise.all([leer('backend/src/config/db.js'), leer('scripts/db.js'), leer('package.json')]);
  assert.match(db, /env\.databaseSsl \? \{ dialectOptions: \{ ssl: \{ rejectUnauthorized: true \} \} \}/);
  assert.match(runner, /new pg\.Client\(\{ connectionString, ssl \}\)/);
  // db:init replica el primer arranque de Docker (incluye los metacomandos de 02_create_web_user.sql).
  assert.match(runner, /\\\\getenv/);
  assert.match(runner, /\\\\gexec/);
  assert.match(runner, /to_regnamespace\('seguridad'\)/);
  assert.match(JSON.parse(raiz).scripts['db:init'], /scripts\/db\.js init/);
});

test('deploy: DEMO_MODE omite la guardia de contraseña demo solo cuando se activa', async () => {
  const [server, env] = await Promise.all([leer('backend/src/server.js'), leer('backend/src/config/env.js')]);
  assert.match(env, /modoDemo: process\.env\.DEMO_MODE === 'true'/);
  assert.match(server, /if \(env\.modoDemo\) \{[\s\S]*console\.warn[\s\S]*\} else \{[\s\S]*exigirSinContrasenasDemo/);
});

test('deploy: render.yaml define plan free, salud, migraciones y variables sin secretos', async () => {
  const render = await leer('render.yaml');
  assert.match(render, /plan: free/);
  assert.match(render, /healthCheckPath: \/api\/health/);
  assert.match(render, /buildCommand: .*pnpm install --frozen-lockfile && pnpm db:migrate/);
  assert.match(render, /startCommand: cd backend && node src\/server\.js/);
  assert.match(render, /key: NODE_ENV\s+value: production/);
  assert.match(render, /key: JWT_SECRET\s+generateValue: true/);
  for (const clave of ['DATABASE_URL', 'DATABASE_ADMIN_URL', 'CORS_ORIGIN']) {
    assert.match(render, new RegExp(`key: ${clave}\\s+sync: false`), `${clave} se carga a mano en Render`);
  }
  assert.doesNotMatch(render, /postgres(ql)?:\/\//, 'render.yaml no debe llevar cadenas de conexión');
});

test('deploy: Vercel y Netlify reescriben /api al backend y el resto a index.html', async () => {
  const vercel = JSON.parse(await leer('frontend/vercel.json'));
  const netlify = await leer('frontend/public/_redirects');
  const [api, spa] = vercel.rewrites;
  assert.equal(api.source, '/api/:path*');
  assert.match(api.destination, /^https:\/\/.+\/api\/:path\*$/);
  assert.deepEqual(spa, { source: '/(.*)', destination: '/index.html' });
  const destinoBase = api.destination.replace('/api/:path*', '');
  assert.ok(netlify.includes(`/api/*  ${destinoBase}/api/:splat  200`), 'misma API en _redirects');
  assert.match(netlify, /^\/\*\s+\/index\.html\s+200$/m);
});

test('deploy: comprobarSalud distingue API lista, 5xx, red caída y tiempo agotado', async () => {
  assert.equal(await comprobarSalud('/api/health', { fetchFn: async () => ({ ok: true }) }), true);
  assert.equal(await comprobarSalud('/api/health', { fetchFn: async () => ({ ok: false, status: 503 }) }), false);
  assert.equal(await comprobarSalud('/api/health', { fetchFn: async () => { throw new TypeError('Failed to fetch'); } }), false);
  const colgada = (_url, { signal }) => new Promise((_resolve, reject) => {
    signal.addEventListener('abort', () => reject(new DOMException('abort', 'AbortError')));
  });
  assert.equal(await comprobarSalud('/api/health', { fetchFn: colgada, timeout: 20 }), false);
});

test('deploy: los reintentos cubren un arranque en frío (~1 min) y terminan', () => {
  const total = ESPERAS_REINTENTO.reduce((suma, ms) => suma + ms, 0);
  assert.ok(total >= 90_000, 'al menos 90 s de reintentos automáticos');
  assert.equal(esperaDelIntento(ESPERAS_REINTENTO.length), null);
  assert.ok(UMBRAL_AVISO_MS >= 1000, 'en local la API responde antes y el aviso no parpadea');
});

test('deploy: el cliente avisa cuando la API no responde y el aviso vive en main.jsx', async () => {
  const [cliente, main, aviso] = await Promise.all([
    leer('frontend/src/api/client.js'),
    leer('frontend/src/main.jsx'),
    leer('frontend/src/components/feedback/AvisoServidorDespertando.jsx'),
  ]);
  assert.match(cliente, /export const EVENTO_API_INALCANZABLE/);
  assert.match(cliente, /new Set\(\[502, 503, 504\]\)/);
  assert.match(main, /<AvisoServidorDespertando \/>/);
  assert.match(aviso, /role="status" aria-live="polite"/);
  assert.match(aviso, /Reintentar ahora/);
  assert.doesNotMatch(aviso, /Spinner/, 'carga con PuntosCarga, nunca spinners');
});

test('deploy: credenciales demo solo con VITE_DEMO_MODE y coinciden con el README y el seeder', async () => {
  const [demo, login, readme, catalogo] = await Promise.all([
    leer('frontend/src/config/demo.js'),
    leer('frontend/src/pages/LoginPage.jsx'),
    leer('README.md'),
    leer('backend/seeders/datos/catalogo.js'),
  ]);
  assert.match(demo, /MODO_DEMO = import\.meta\.env\.VITE_DEMO_MODE === 'true'/);
  assert.match(login, /\{MODO_DEMO && <CredencialesDemo /);
  const contrasena = /CONTRASENA_DEMO = '([^']+)'/.exec(demo)[1];
  assert.ok(catalogo.includes(`CONTRASENA_DEMO = '${contrasena}'`), 'misma contraseña que el seeder');
  assert.ok(readme.includes(`**\`${contrasena}\`**`), 'misma contraseña que el README');
  const usuarios = [...demo.matchAll(/usuario: '([^']+)'/g)].map((m) => m[1]);
  assert.ok(usuarios.length >= 5);
  const credenciales = readme.slice(readme.indexOf('## Credenciales de prueba'));
  for (const usuario of usuarios) assert.ok(credenciales.includes(`\`${usuario}\``), `${usuario} documentado en el README`);
});
