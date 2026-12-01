import app from './app.js';
import { env } from './config/env.js';
import { exigirSinContrasenasDemo } from './utils/contrasenaDemo.js';

if (env.modoDemo) {
  // Demo pública (DEMO_MODE=true): los usuarios semilla con contraseña conocida son intencionales.
  console.warn('MODO DEMO activo: se permiten las contraseñas de demostración. No uses este modo con datos reales.');
} else {
  try {
    await exigirSinContrasenasDemo({ esProduccion: env.isProduction });
  } catch (err) {
    console.error(err.message);
    process.exit(1);
  }
}

app.listen(env.port, () => console.log(`API artesa escuchando en el puerto ${env.port}`));
