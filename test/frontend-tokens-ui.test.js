import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

function walk(dir) {
  let files = [];
  for (const item of fs.readdirSync(dir)) {
    const full = path.join(dir, item);
    if (fs.statSync(full).isDirectory()) {
      files = files.concat(walk(full));
    } else if (full.endsWith('.jsx')) {
      files.push(full);
    }
  }
  return files;
}

const files = walk('frontend/src');

test('frontend tokens UI: ningún .jsx usa tamaños de texto crudos de Tailwind (text-xs/sm/base/lg/xl/2xl)', () => {
  const regex = /\btext-(xs|sm|base|lg|xl|2xl)\b/g;
  const fallos = [];

  for (const file of files) {
    const content = fs.readFileSync(file, 'utf8');
    const matches = content.match(regex);
    if (matches) {
      fallos.push(`${file}: ${matches.join(', ')}`);
    }
  }

  assert.equal(
    fallos.length,
    0,
    `Se encontraron tamaños de texto crudos en los siguientes archivos:\n${fallos.join('\n')}`
  );
});

test('frontend tokens UI: ningún .jsx usa colores hexadecimales fuera de LoginPage, SplashScreen e imprimirTicket', () => {
  const hexRegex = /#[0-9a-fA-F]{3,8}\b/g;
  const permitidos = ['LoginPage.jsx', 'SplashScreen.jsx', 'imprimirTicket.js'];
  const fallos = [];

  for (const file of files) {
    const base = path.basename(file);
    if (permitidos.includes(base)) continue;

    const content = fs.readFileSync(file, 'utf8');
    const matches = content.match(hexRegex);
    if (matches) {
      fallos.push(`${file}: ${matches.join(', ')}`);
    }
  }

  assert.equal(
    fallos.length,
    0,
    `Se encontraron colores hexadecimales no autorizados en:\n${fallos.join('\n')}`
  );
});

test('frontend tokens UI: ningún .jsx usa clases de paleta cruda de Tailwind (ej. bg-red-500, text-blue-600)', () => {
  const twPaletteRegex = /\b(bg|text|border|ring|fill|stroke)-(slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)-\d+\b/g;
  const fallos = [];

  for (const file of files) {
    const content = fs.readFileSync(file, 'utf8');
    const matches = content.match(twPaletteRegex);
    if (matches) {
      fallos.push(`${file}: ${matches.join(', ')}`);
    }
  }

  assert.equal(
    fallos.length,
    0,
    `Se encontraron clases de paleta cruda de Tailwind en:\n${fallos.join('\n')}`
  );
});
