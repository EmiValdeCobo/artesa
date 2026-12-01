import { CONTRASENA_DEMO, USUARIOS_DEMO } from '../../config/demo.js';

// Tarjeta del login en la demo pública: un clic rellena usuario y contraseña del rol elegido.
// Solo se monta con VITE_DEMO_MODE=true (ver config/demo.js).
export default function CredencialesDemo({ onUsar }) {
  return (
    <section aria-labelledby="demo-titulo" className="mt-8 rounded-lg border border-line bg-muted p-4">
      <h2 id="demo-titulo" className="rotulo">Demo pública</h2>
      <p className="mt-1 text-body-sm text-fg-muted">
        Elige un rol para rellenar el acceso. Todos usan la contraseña{' '}
        <code className="rounded-sm bg-surface px-1 text-fg">{CONTRASENA_DEMO}</code>.
      </p>
      <ul className="mt-3 grid grid-cols-2 gap-2">
        {USUARIOS_DEMO.map(({ usuario, rol }) => (
          <li key={usuario}>
            <button type="button" onClick={() => onUsar(usuario, CONTRASENA_DEMO)}
              aria-label={`Usar el usuario ${usuario} (${rol})`}
              className="flex w-full flex-col items-start rounded-md border border-line bg-surface px-3 py-2 text-left transition-colors hover:border-line-strong hover:bg-muted">
              <span className="text-label-sm text-fg">{rol}</span>
              <code className="text-label-sm text-fg-muted">{usuario}</code>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
