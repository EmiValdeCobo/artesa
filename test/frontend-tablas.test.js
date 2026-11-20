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

test('tablas nativas: <table solo aparece en Table.jsx y en tablas sr-only accesibles de gráficas', () => {
  const permitidos = [
    'Table.jsx',
    'GraficaVentas.jsx',
    'SalesChart.jsx',
    'GraficaTendencia.jsx',
  ];

  const regexTabla = /<table(\s|>)/;
  const fallos = [];

  for (const file of files) {
    const base = path.basename(file);
    if (permitidos.includes(base)) continue;

    const content = fs.readFileSync(file, 'utf8');
    const lines = content.split('\n');
    lines.forEach((line, idx) => {
      // Excluir <Table (componente con mayúscula) y buscar etiqueta nativa <table
      if (/<table(\s|>)/.test(line) && !/<Table(\s|>)/.test(line)) {
        fallos.push(`${file}:${idx + 1}: ${line.trim()}`);
      }
    });
  }

  assert.equal(
    fallos.length,
    0,
    `Se encontraron etiquetas nativas <table> no autorizadas en:\n${fallos.join('\n')}`
  );
});
