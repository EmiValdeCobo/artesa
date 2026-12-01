// Modo demo pública (VITE_DEMO_MODE=true en el build de Vercel/Netlify).
// Muestra en el login los usuarios de prueba que crea `pnpm seed:reset` (documentados en el README).
// Nunca lo actives en un despliegue con datos reales.
export const MODO_DEMO = import.meta.env.VITE_DEMO_MODE === 'true';

export const CONTRASENA_DEMO = 'Cambiar123*';

export const USUARIOS_DEMO = [
  { usuario: 'admin', rol: 'Administrador' },
  { usuario: 'gerente1', rol: 'Gerente' },
  { usuario: 'cajero1', rol: 'Cajero' },
  { usuario: 'barista1', rol: 'Barista' },
  { usuario: 'bodega1', rol: 'Bodeguero' },
  { usuario: 'contador1', rol: 'Contador' },
  { usuario: 'rrhh1', rol: 'RR. HH.' },
  { usuario: 'supervisor1', rol: 'Supervisor zonal' },
];
