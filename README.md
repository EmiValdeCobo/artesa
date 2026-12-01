<div align="center">

# artesa

### ERP + POS para la gestión integral de una cafetería y panadería artesanal

![Node](https://img.shields.io/badge/Node-22-339933?logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express-API_REST-000000?logo=express&logoColor=white)
![React](https://img.shields.io/badge/React-Vite-61DAFB?logo=react&logoColor=black)
![Tailwind](https://img.shields.io/badge/Tailwind_CSS-estilos-06B6D4?logo=tailwindcss&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-4169E1?logo=postgresql&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?logo=docker&logoColor=white)

*Proyecto de cátedra — Programación Web (ciclo 02-2026)*

**Demo en vivo:** _(pendiente)_ · [Cómo desplegarla gratis](#desplegar-la-demo-gratis)

</div>

---

## Tabla de contenidos

- [Propósito del proyecto](#propósito-del-proyecto)
- [Funcionalidades principales](#funcionalidades-principales)
- [Arquitectura y estructura del proyecto](#arquitectura-y-estructura-del-proyecto)
  - [Arquitectura general](#arquitectura-general)
  - [Estructura de carpetas](#estructura-de-carpetas)
  - [Stack tecnológico](#stack-tecnológico)
- [Guía rápida de instalación y ejecución](#guía-rápida-de-instalación-y-ejecución)
  - [Requisitos previos](#requisitos-previos)
  - [Opción 1: desarrollo local con pnpm](#opción-1-desarrollo-local-con-pnpm)
  - [Opción 2: entorno completo con Docker Compose](#opción-2-entorno-completo-con-docker-compose)
  - [Resumen de URLs y puertos](#resumen-de-urls-y-puertos)
- [Base de datos: esquema y migraciones](#base-de-datos-esquema-y-migraciones)
  - [Datos de demostración (`seed:reset`)](#datos-de-demostración-seedreset)
- [Desplegar la demo gratis](#desplegar-la-demo-gratis)
  - [1. Base de datos en Neon](#1-base-de-datos-en-neon)
  - [2. API en Render](#2-api-en-render)
  - [3. Frontend en Vercel o Netlify](#3-frontend-en-vercel-o-netlify)
  - [4. Conectar las piezas y probar](#4-conectar-las-piezas-y-probar)
  - [Variables de entorno de la demo](#variables-de-entorno-de-la-demo)
- [Pruebas y control de calidad (QA)](#pruebas-y-control-de-calidad-qa)
- [Flujo de uso y casos de ejemplo](#flujo-de-uso-y-casos-de-ejemplo)
- [Flujos de negocio y lógica operativa](#flujos-de-negocio-y-lógica-operativa)
  - [1. Ciclo de vida y apertura de una sucursal](#1-ciclo-de-vida-y-apertura-de-una-sucursal)
  - [2. Flujo integral de inventario y recetas](#2-flujo-integral-de-inventario-y-recetas)
  - [3. Flujo de pedidos del cliente y preparación KDS](#3-flujo-de-pedidos-del-cliente-y-preparación-kds)
  - [4. Flujo de abastecimiento y compras a proveedores](#4-flujo-de-abastecimiento-y-compras-a-proveedores)
  - [5. Flujo de caja, turnos y cuadre](#5-flujo-de-caja-turnos-y-cuadre)
- [Credenciales de prueba](#credenciales-de-prueba)
- [Trabajo con agentes de IA](#trabajo-con-agentes-de-ia)
- [Flujo de trabajo colaborativo (Git Flow)](#flujo-de-trabajo-colaborativo-git-flow)
- [Equipo](#equipo)
- [Preguntas frecuentes y solución de problemas](#preguntas-frecuentes-y-solución-de-problemas)

---

## Propósito del proyecto

Los negocios de alimentos artesanales (cafeterías, panaderías) suelen llevar sus operaciones en cuadernos, hojas de cálculo y herramientas desconectadas: las ventas por un lado, el inventario por otro, y la planilla en un tercer archivo. El resultado son inventarios desactualizados, cierres de caja que no cuadran y decisiones tomadas sin datos.

**artesa** unifica esas operaciones en una sola aplicación web:

- **POS (punto de venta):** registra ventas y cobros en mostrador.
- **ERP (planificación de recursos):** administra inventario, recetas, compras, personal y reportes sobre una única base de datos, de modo que cada venta descuenta existencias automáticamente.

> **¿Qué es un ERP?** Un sistema que integra en un solo lugar los procesos internos de un negocio (ventas, inventario, compras, recursos humanos), evitando la duplicación de datos entre herramientas.

---

## Funcionalidades principales

| Módulo | Qué resuelve |
|--------|--------------|
| **Seguridad y roles** | Inicio de sesión y permisos diferenciados por rol (administrador, gerente, cajero, barista, bodega). |
| **Inventario y recetas** | Control de existencias, kárdex de movimientos y recetas que relacionan productos con insumos. |
| **POS y facturación** | Registro de ventas, cobro y emisión de comprobantes. |
| **Caja y turnos** | Apertura y cierre de turnos de caja y conciliación del efectivo. |
| **Compras y proveedores** | Catálogo de proveedores y registro de compras de insumos. |
| **RR. HH. y planilla** | Gestión de empleados y cálculo de planilla. |
| **Dashboard y reportes** | Indicadores y reportes del negocio para la toma de decisiones. |
| **Empresa y sucursales** | Configuración de establecimientos físicos y parámetros operativos/fiscales globales. |

---

## Arquitectura y estructura del proyecto

### Arquitectura general

El sistema sigue una arquitectura de tres capas: una interfaz React, una API REST en Express y una base de datos PostgreSQL. En modo Docker, Nginx sirve el frontend y reenvía las peticiones `/api/*` al backend.

```mermaid
flowchart LR
    U([Navegador]) -->|":8080"| W["web<br/>React + Nginx"]
    W -->|"/api/* (reverse proxy)"| A["api<br/>Express · Node 22<br/>:3000"]
    A -->|"DB_HOST=db · :5432"| D[("db<br/>PostgreSQL 16<br/>volumen pgdata")]
```

### Estructura de carpetas

> Árbol orientativo con los directorios y archivos clave mencionados en el proyecto. Puede contener archivos adicionales.

```text
artesa/
├── backend/                  # API REST (Express, Node 22)
│   ├── Dockerfile            # Imagen del servicio `api`
│   └── .env.example          # Variables de entorno del backend
├── frontend/                 # Interfaz web (React + Vite + Tailwind)
│   ├── vercel.json           # Demo: reenvío de /api a Render y rutas de la SPA (Vercel)
│   ├── public/_redirects     # Lo mismo para Netlify
│   └── .env.example          # Variables de entorno del frontend
├── database/
│   ├── init/                 # Scripts que Docker ejecuta en el primer arranque
│   │   ├── 01_schema.sql             # Esquema: tablas, funciones, triggers, vistas
│   │   ├── 02_create_web_user.sql    # Rol restringido `web_user` para la aplicación
│   │   ├── 03_soft_delete.sql        # Columna `deleted_at` (eliminación lógica)
│   │   └── 04_timestamps.sql         # Columna `modificado_en` + triggers automáticos
│   ├── migrations/           # Migraciones para bases de datos ya existentes
│   ├── seeders/              # Seeder SQL de permisos (`pnpm db:seed`)
│   └── demo/
│       └── 02_demo.sql       # Datos de ejemplo para demostración
├── test/                     # Batería de pruebas automatizadas (node --test)
├── scripts/
│   └── db.js                 # Runner: db:init (base vacía), migraciones y seeders (registra SHA-256)
├── backend/seeders/          # Datos demo: `pnpm seed:reset` (Sequelize, reemplaza los datos)
├── docs/
│   ├── ai/                   # Contexto para agentes de IA y CHANGELOG_AGENTE.md
│   └── USO_IA.md             # Declaración del uso de IA en el proyecto
├── docker-compose.yml        # Orquestación de los servicios db, api y web
├── render.yaml               # Blueprint de Render para la API de la demo
├── AGENTS.md                 # Instrucciones comunes para agentes de IA
├── .env.example              # Variables de entorno raíz (usadas por Docker Compose)
└── README.md                 # Este documento
```

| Elemento | Responsabilidad |
|----------|-----------------|
| `test/` | Pruebas de contrato de API, validaciones Zod, FSM, seguridad y lógica pura. |
| `backend/` | Lógica de negocio, autenticación y acceso a datos mediante una API REST. |
| `frontend/` | Pantallas de administración, POS, caja, inventario, compras, RR. HH. y reportes. |
| `database/init/` | Crea el esquema completo en el primer arranque del contenedor. |
| `database/migrations/` | Aplica cambios incrementales sobre bases con datos existentes. |
| `scripts/db.js` | Ejecuta migraciones y seeders pendientes y detecta cambios no autorizados en archivos ya aplicados. |
| `docs/ai/` | Contexto y bitácora de cambios hechos con asistencia de IA. |

### Stack tecnológico

| Capa | Tecnología | Notas |
|------|-----------|-------|
| Frontend | React, Vite, Tailwind CSS | Recarga en caliente en desarrollo. |
| Backend | Express sobre Node.js 22 | Endpoint de salud: `/api/health`. |
| Base de datos | PostgreSQL 16 (Alpine) | Persistencia en el volumen `pgdata`. |
| Gestor de paquetes | pnpm (workspace) | Un solo `pnpm install` para raíz, backend y frontend. |
| Contenedores | Docker Compose | Servicios `db`, `api` y `web`. |
| Servidor web | Nginx | Sirve estáticos y actúa como reverse proxy hacia la API. |
| Pruebas / QA | Node.js Test Runner (`node --test`) | 125 pruebas automatizadas (unitarias, contratos de API y FSM). |

---

## Guía rápida de instalación y ejecución

Hay dos formas de ejecutar el proyecto. Elige según tu objetivo:

| Criterio | Opción 1: `pnpm` + Docker (solo BD) | Opción 2: Docker Compose completo |
|----------|-------------------------------------|-----------------------------------|
| Uso recomendado | Programar y depurar | Evaluar o simular producción |
| Hot Reload | Sí (backend y frontend) | No |
| Requiere Node y pnpm | Sí | No |
| Requiere Docker | Sí (solo la BD) | Sí (todo el sistema) |
| Frontend | `http://localhost:5173` | `http://localhost:8080` |

### Requisitos previos

- [Git](https://git-scm.com/)
- [Docker](https://www.docker.com/) con Docker Compose
- **Solo para la Opción 1:** Node.js 22 y `pnpm`

```bash
# Instalar pnpm si aún no lo tienes
npm install -g pnpm
```

### Opción 1: desarrollo local con pnpm

Ejecuta únicamente la base de datos en Docker; backend y frontend corren en tu máquina con recarga automática.

```bash
# 1. Crear los archivos de variables de entorno
cp .env.example .env
cp frontend/.env.example frontend/.env
cp backend/.env.example backend/.env

# 2. Levantar solo la base de datos PostgreSQL
docker compose up -d db

# 3. Instalar dependencias de todo el workspace (raíz, backend y frontend)
pnpm install

# 4. Iniciar backend y frontend en modo desarrollo
pnpm dev
```

- **Frontend (Vite):** <http://localhost:5173>
- **API (Express):** <http://localhost:3000/api/health>

<details>
<summary><strong>Ejecutar backend o frontend por separado</strong></summary>

```bash
# Solo backend
pnpm --filter artesa-backend dev

# Solo frontend
pnpm --filter artesa-frontend dev
```

</details>

### Opción 2: entorno completo con Docker Compose

Pensada para probar la aplicación tal como correría en producción, sin instalar Node ni pnpm en tu máquina.

<details>
<summary><strong>¿Cómo funciona esta arquitectura? (3 servicios)</strong></summary>

Docker Compose levanta y conecta tres servicios aislados en una misma red virtual interna:

1. **`db` (PostgreSQL 16 Alpine)**
   - Inicializa el esquema (`database/init/01_schema.sql` y siguientes) la primera vez.
   - Persiste los datos en el volumen Docker `pgdata`.
   - Incluye un *healthcheck* (`pg_isready`) para que el backend espere a que la BD esté lista.
2. **`api` (Backend Express)**
   - Se construye con `backend/Dockerfile` sobre una imagen Node 22.
   - Se conecta a la base con `DB_HOST=db` y puerto `5432` (no usa el `localhost` de tu máquina).
   - Expone el puerto `3000`.
3. **`web` (Frontend React + Nginx)**
   - Se compila en una fase *multi-stage* y sirve los archivos estáticos con Nginx.
   - Actúa como **reverse proxy**: redirige `/api/*` al contenedor `api:3000`.
   - Expone la aplicación en el puerto `8080`.

</details>

```bash
# 1. Crear el archivo de entorno raíz
cp .env.example .env
#    Edita .env y reemplaza TODOS los valores CAMBIAR_*

# 2. Construir las imágenes y levantar los contenedores en segundo plano
docker compose up -d --build

# 3. Verificar el estado y revisar los registros
docker compose ps
docker compose logs -f

# 4. Detener los servicios cuando termines
docker compose down
```

> [!WARNING]
> El archivo `.env` contiene secretos. **Nunca lo subas a Git.**

- **Aplicación web:** <http://localhost:8080>
- **API directa:** <http://localhost:3000/api/health>

### Resumen de URLs y puertos

| Servicio | Opción 1 (`pnpm`) | Opción 2 (Docker) |
|----------|-------------------|-------------------|
| Frontend | `http://localhost:5173` | `http://localhost:8080` |
| API (salud) | `http://localhost:3000/api/health` | `http://localhost:3000/api/health` |
| PostgreSQL | `5432` (contenedor `db`) | `5432` (red interna Docker) |

---

## Base de datos: esquema y migraciones

La aplicación usa el rol restringido `WEB_DB_USER` (por defecto `web_user`), definido en `.env`. El rol `POSTGRES_USER` es el administrador que usa Docker.

### Clon fresco (modo recomendado)

Al levantar el contenedor con el volumen vacío, Docker ejecuta **todos** los archivos de `database/init/` en orden alfabético:

| Archivo | Qué hace |
|---------|----------|
| `01_schema.sql` | Esquema completo (tablas, funciones, triggers, vistas). |
| `02_create_web_user.sql` | Rol restringido `web_user` para la aplicación. |
| `03_soft_delete.sql` | Columna `deleted_at` en catálogos (eliminación lógica). |
| `04_timestamps.sql` | Columna `modificado_en` y triggers `BEFORE UPDATE` automáticos. |
| `05_dashboard.sql` | Vistas y métricas agregadas del dashboard de negocio. |
| `05_rbac_roles_activos.sql` | Soporte de borrado lógico e integridad para roles y permisos activos. |
| `06_bitacora_analitica.sql` | Auditoría analítica (`ip_cliente`, `agente_cliente`, `severidad`) e índices. |

```bash
# En un clon limpio basta con esto
docker compose up -d db
```

> [!IMPORTANT]
> Docker solo ejecuta `database/init/` cuando el volumen `pgdata` está **vacío** (primera vez). Si ya tienes datos, aplica las migraciones manualmente.

### ¿Qué método usar?

| Situación | Solución |
|-----------|----------|
| Cloné el repositorio y levanto por primera vez | `docker compose up -d` (automático). |
| Ya tenía datos y llegó una migración nueva | Opción A (`psql`) u Opción B (`pnpm db:migrate`). |
| Quiero un entorno limpio desde cero | `docker compose down -v && docker compose up -d` |

> [!CAUTION]
> `docker compose down -v` **elimina el volumen `pgdata`** y, con él, todos los datos almacenados.

<details>
<summary><strong>Base existente — Opción A: <code>psql</code> directo (más simple)</strong></summary>

```powershell
# Levanta la BD si no está corriendo
docker compose up -d db

# Aplica cada migración pendiente, en orden
docker exec -i artesa-db-1 psql -U $env:POSTGRES_USER -d $env:POSTGRES_DB < database/migrations/003_soft_delete.sql
docker exec -i artesa-db-1 psql -U $env:POSTGRES_USER -d $env:POSTGRES_DB < database/migrations/004_timestamps.sql
```

> Los comandos usan sintaxis de PowerShell (Windows). El nombre `artesa-db-1` puede variar según el nombre de tu carpeta; verifícalo con `docker compose ps`.

</details>

<details>
<summary><strong>Base existente — Opción B: runner <code>scripts/db.js</code> (con registro de migraciones)</strong></summary>

El runner se conecta con `DATABASE_URL` o con las variables `POSTGRES_*` del entorno. Registra cada archivo aplicado en `public.schema_migrations` junto con su hash SHA-256 y **no reaplica** archivos ya registrados. Si un archivo ya aplicado fue modificado, falla para evitar deriva del esquema.

```powershell
docker compose up -d db
pnpm db:migrate   # aplica las migraciones pendientes de database/migrations/
pnpm db:seed      # aplica los seeders pendientes de database/seeders/
```

</details>

### Datos de demostración (`seed:reset`)

> [!WARNING]
> **Este comando REEMPLAZA todos los datos operativos de la base** (ventas, inventario, compras, usuarios, bitácora, etc.). Úsalo solo en desarrollo o contra la base de la [demo pública](#desplegar-la-demo-gratis). No borres ni recrees la base a mano: basta con correr el comando.

```powershell
docker compose up -d db
pnpm db:migrate     # opcional: solo si hay migraciones nuevas
pnpm seed:reset     # también funciona: npm run seed:reset
```

**Qué hace**
- Se conecta con el usuario administrador del `.env` (`DATABASE_ADMIN_URL` o `POSTGRES_USER`/`POSTGRES_PASSWORD`/`POSTGRES_DB`), porque `web_user` no puede vaciar tablas.
- Todo ocurre en **una sola transacción** de Sequelize: si cualquier paso o verificación falla, se hace *rollback* y la base queda como estaba.
- Vacía solo las tablas de datos con `TRUNCATE ... RESTART IDENTITY` (sin `CASCADE` y sin desactivar claves foráneas) y vuelve a cargarlas en orden de dependencias, por lotes de 1000 filas.
- **No toca** el esquema, las migraciones ni `public.schema_migrations`, `seguridad.permisos`, `seguridad.tokens_revocados`, `empresa.parametros`, `rrhh.tramos_renta` ni `rrhh.parametros_legales`.
- Es **determinista e idempotente**: usa un generador pseudoaleatorio con semilla fija (mulberry32), UUID y hashes bcrypt derivados de la semilla. Correrlo varias veces en la misma hora deja exactamente los mismos datos. Las fechas son relativas a hoy (zona `America/El_Salvador`), así que las ventas de hoy llegan hasta la hora en curso. Para fijar la fecha de referencia, usa `SEED_AHORA=2026-11-16T09:00`.
- Con `NODE_ENV=production` se niega a correr, salvo que se pase `pnpm seed:reset -- --confirmar-produccion`.
- Al terminar muestra los registros por tabla, las ventas de los últimos 7 días por sucursal y las alertas de stock.

**Qué datos genera**

| Área | Contenido |
|------|-----------|
| Sucursales | **Orígenes Escalón** (alto volumen, 2 cajas, ≈150 tickets/día), **Orígenes Santa Tecla** (medio, 2 cajas, fuerte viernes/sábado por la noche) y **Orígenes Centro Histórico** (pequeña, 1 caja, zona de oficinas: fuerte entre semana y débil el domingo). |
| Catálogo | 10 unidades con factor de conversión (g, kg, lb, oz, ml, L, gal, oz fl, unidad, docena), 6 categorías, 60 insumos (ingredientes, empaques y reventa) con costo, stock y mínimo por sucursal, 37 productos (29 elaborados con receta completa y 8 de reventa). Hay productos estrella (pupusas, americano, latte), medios y de muy baja rotación (café en bolsa, chocolate artesanal). |
| Historial | 120 días hasta hoy: ≈33 000 ventas con detalle, pagos (efectivo, tarjeta, Chivo, transferencia, mixtos), FCF/CCF, ≈1 % de anulaciones, turnos con cuadre y movimientos de caja. |
| Comportamiento | Fines de semana más fuertes, picos de quincena y fin de mes, promociones (jueves de frappé 2x1, Día del Café, Día de la Pupusa), feriados (Fiestas Agostinas, 15 de septiembre, Día de los Difuntos), días de lluvia, una tormenta, una semana floja y una tendencia creciente con ruido. |
| Inventario | Kárdex completo: inventario inicial, compras según los días de entrega de cada proveedor, descuento por receta en cada venta, reversión por anulación, mermas y ajustes semanales. El stock nunca queda negativo y coincide con el último `stock_resultante`. Algunos insumos quedan bajo el mínimo o agotados en las tres sucursales. |
| Compras | 11 proveedores, ≈740 facturas de COSTO y GASTO (energía, mantenimiento), pagos de contado y crédito, con cuentas por pagar pendientes, parciales y por vencer. |
| Operación de hoy | Turnos abiertos, pedidos en la cola de preparación (uno demorado) y un turno olvidado del día anterior para la alerta de caja. |
| Bitácora | ≈4 500 registros: inicios de sesión (incluye fuera de horario e intentos fallidos o de fuerza bruta), creación del catálogo, cambios de precio y receta, desactivación y eliminación de productos y usuarios, cambios de permisos y recálculo de costos por compras. |
| RRHH | 11 puestos y 33 empleados con DUI válido, enlazados a sus usuarios. Las planillas quedan vacías para calcularlas desde la app. |

Las credenciales están en [Credenciales de prueba](#credenciales-de-prueba).

---

## Desplegar la demo gratis

La demo pública usa tres servicios con plan gratuito. El frontend reenvía `/api/*` a la API, así que el navegador solo habla con un dominio y la cookie de sesión `httpOnly` es *first-party* (funciona aunque el navegador bloquee cookies de terceros, como Safari).

| Pieza | Servicio | Qué corre | Archivo del repo |
|-------|----------|-----------|------------------|
| Frontend | Vercel (o Netlify) | `frontend/` compilado con Vite. Reescribe `/api/*` a Render y el resto a `index.html`. | `frontend/vercel.json` · `frontend/public/_redirects` |
| API | Render (web service *Free*) | `backend/` con Express. Aplica las migraciones pendientes en cada build. | `render.yaml` |
| Base de datos | Neon (*Free*) | PostgreSQL 16 con el esquema de `database/init/` y los datos de `seed:reset`. | — |

> [!NOTE]
> **Arranque en frío.** Render apaga la API gratuita tras ~15 minutos sin tráfico; la siguiente visita tarda entre 30 s y 1 min mientras arranca (Neon también suspende la base, pero despierta en menos de un segundo). Mientras tanto, el frontend muestra **"Despertando el servidor…"** y reintenta solo; cuando la API responde, avisa **"Servidor listo"**. No hace falta recargar la página.

> [!WARNING]
> La demo es **pública**: cualquiera puede entrar como `admin` y modificar datos. No cargues datos reales. Render y Vercel despliegan la rama que elijas (recomendado: `main`) en cada push, y cada build de Render aplica las migraciones pendientes en Neon: **coordina con el equipo** qué se integra a esa rama.

### 1. Base de datos en Neon

1. Crea un proyecto en [Neon](https://neon.tech) con **PostgreSQL 16** y región **AWS US East 2 (Ohio)**, la misma de `render.yaml`.
2. En **Connect**, copia la cadena del rol dueño (`neondb_owner`) con **Connection pooling desactivado**. Esa es tu `DATABASE_ADMIN_URL` y debe terminar en `?sslmode=require`.
3. Genera una contraseña larga para el rol `web_user`, que usará la API (Neon rechaza contraseñas débiles en roles creados por SQL):

   ```powershell
   node -e "console.log(require('crypto').randomBytes(24).toString('hex'))"
   ```

4. Desde la raíz del repositorio, con `pnpm install` hecho, crea el esquema y carga los datos demo **una sola vez**:

   ```powershell
   $env:DATABASE_ADMIN_URL = "postgresql://neondb_owner:<clave>@ep-<id>.us-east-2.aws.neon.tech/neondb?sslmode=require"
   $env:WEB_DB_PASSWORD = "<contraseña del paso 3>"
   $env:DB_SSL = "true"
   pnpm db:init      # ejecuta database/init/*.sql como el primer arranque de Docker y crea web_user
   pnpm seed:reset   # carga los datos demo; por la red tarda unos minutos
   Remove-Item Env:DATABASE_ADMIN_URL, Env:WEB_DB_PASSWORD, Env:DB_SSL
   ```

   - `pnpm db:init` registra además todas las migraciones de `database/migrations/` como aplicadas (paridad 1:1 con `database/init/`). Se niega a correr si la base ya tiene el esquema; a partir de ahí se usa `pnpm db:migrate`.
   - `pnpm seed:reset` reemplaza todos los datos operativos. Vuelve a correr solo esa línea (con las mismas variables) cuando quieras refrescar la demo: las fechas se generan relativas al día en que se corre. Si tu terminal tiene `NODE_ENV=production`, el seeder se niega a correr.
   - En Bash: `DATABASE_ADMIN_URL="…" WEB_DB_PASSWORD="…" DB_SSL=true pnpm db:init`.

5. Arma la cadena de la API cambiando usuario y contraseña por los de `web_user`. Esa es tu `DATABASE_URL`:

   ```text
   postgresql://web_user:<contraseña del paso 3>@ep-<id>.us-east-2.aws.neon.tech/neondb?sslmode=require
   ```

### 2. API en Render

1. En [Render](https://render.com), elige **New → Blueprint**, conecta este repositorio y la rama `main`. Render lee `render.yaml` y propone el servicio `artesa-api` (plan *Free*, región Ohio).
2. Completa las variables que el blueprint deja vacías:

   | Variable | Valor |
   |----------|-------|
   | `DATABASE_URL` | La cadena de `web_user` del paso 1.5. |
   | `DATABASE_ADMIN_URL` | La cadena de `neondb_owner`. Solo la usa `pnpm db:migrate` durante el build. |
   | `CORS_ORIGIN` | La URL del frontend, p. ej. `https://artesa.vercel.app`. Si aún no la tienes, pon un valor provisional y corrígelo en el paso 4. |

3. Crea el servicio. El build ejecuta `corepack enable && pnpm install --frozen-lockfile && pnpm db:migrate` (con la base recién inicializada no hay migraciones pendientes) y el arranque, `cd backend && node src/server.js`. Render vigila `/api/health`.
4. Comprueba la API (el primer acceso puede tardar por el arranque en frío):

   ```powershell
   curl.exe https://artesa-api.onrender.com/api/health
   # {"estado":"ok","baseDeDatos":"conectada"}
   ```

5. Si Render te asignó otra URL (el nombre `artesa-api` ya estaba tomado), cámbiala en `frontend/vercel.json` y `frontend/public/_redirects`, y haz commit.

> El blueprint fija `DEMO_MODE=true`. Sin esa variable, el backend se niega a arrancar en producción porque los usuarios demo usan una contraseña pública (guardia de `AUDITORIA.md`, hallazgo D1). Úsala solo en la demo.

### 3. Frontend en Vercel o Netlify

**Vercel (recomendado)**

1. **Add New → Project** e importa el repositorio.
2. **Root Directory:** `frontend`. Vercel detecta Vite y usa su build y la carpeta `dist` por defecto.
3. **Environment Variables:** `VITE_DEMO_MODE=true`. Deja `VITE_API_URL` sin definir: vale `/api` y `vercel.json` lo reenvía a Render.
4. Despliega. `frontend/vercel.json` reenvía `/api/*` a Render y cualquier otra ruta a `index.html`, así que recargar `/admin/login` o `/pos` no da 404.

**Netlify (alternativa)**

- **Base directory:** `frontend` · **Build command:** `pnpm build` · **Publish directory:** `frontend/dist` · variable `VITE_DEMO_MODE=true`.
- `frontend/public/_redirects` se copia a `dist/` y hace los mismos reenvíos que `vercel.json`.

> Las variables `VITE_*` se incrustan al compilar: si las cambias, vuelve a desplegar el frontend.

### 4. Conectar las piezas y probar

1. En Render, pon en `CORS_ORIGIN` la URL final del frontend (puedes poner varias separadas por coma, sin `/` final) y guarda: Render vuelve a desplegar.
2. Abre `https://<tu-frontend>/admin/login`. Con `VITE_DEMO_MODE=true`, la tarjeta **Demo pública** rellena las [credenciales de prueba](#credenciales-de-prueba) con un clic.
3. Cambia `_(pendiente)_` por el enlace real en la línea **Demo en vivo** al inicio de este README.
4. Opcional: en **Seguridad → Bitácora**, tu inicio de sesión debe mostrar tu IP pública. Si todos los accesos muestran la misma IP de Vercel o AWS, ajusta `TRUST_PROXY` en Render: el límite de intentos de login se calcula por IP.

<details>
<summary><strong>Alternativa sin reenvío: el frontend llama directo a Render</strong></summary>

Define `VITE_API_URL=https://artesa-api.onrender.com/api` en el frontend y, en Render, `COOKIE_SAMESITE=none` y `TRUST_PROXY=1`. La cookie de sesión pasa a ser de terceros: Safari y los navegadores con cookies de terceros bloqueadas no podrán iniciar sesión. Por eso se recomienda el reenvío.

</details>

### Variables de entorno de la demo

| Variable | Dónde | Valor en la demo | Para qué |
|----------|-------|------------------|----------|
| `NODE_ENV` | Render | `production` | Cookies `secure`, logs `combined`, guardias de producción. |
| `DATABASE_URL` | Render | Cadena de `web_user` en Neon | Conexión de la API con el rol restringido. |
| `DATABASE_ADMIN_URL` | Render y tu terminal | Cadena de `neondb_owner` | `db:init`, `db:migrate` y `seed:reset` (DDL y `TRUNCATE`). |
| `DB_SSL` | Render y tu terminal | `true` | TLS hacia Neon. También se activa si la URL trae `sslmode=require`. |
| `JWT_SECRET` | Render | Generado por Render | Firma de la sesión (mínimo 32 bytes en producción). |
| `CORS_ORIGIN` | Render | URL del frontend | Orígenes permitidos, separados por coma. |
| `COOKIE_SECURE` / `COOKIE_SAMESITE` | Render | `true` / `lax` | Cookie de sesión solo por HTTPS y *first-party*. |
| `TRUST_PROXY` | Render | `2` | Saltos de proxy (Vercel/Netlify + Render) para que `req.ip` y el límite de login usen la IP real. |
| `DEMO_MODE` | Render | `true` | Permite arrancar con los usuarios demo. |
| `PORT` | Render | Lo asigna Render | Puerto de Express (por defecto `3000`). |
| `WEB_DB_PASSWORD` | Solo tu terminal | Contraseña de `web_user` | La usa `db:init` para crear el rol. |
| `VITE_DEMO_MODE` | Vercel/Netlify | `true` | Muestra las credenciales de prueba en el login. |
| `VITE_API_URL` | Vercel/Netlify | Sin definir (`/api`) | Base de la API; absoluta solo en la alternativa sin reenvío. |

**Mantenimiento:** una migración nueva en `database/migrations/` (con su espejo en `database/init/`) se aplica sola en el siguiente deploy de Render. Para refrescar los datos, repite `pnpm seed:reset` del paso 1.4.

---

## Pruebas y control de calidad (QA)

El proyecto cuenta con una suite integral de **125 pruebas automatizadas** que se ejecutan utilizando el runner nativo de Node.js (`node:test`) sin necesidad de levantar servicios externos ni base de datos activa:

```bash
# Ejecutar todas las pruebas del proyecto
pnpm test
```

### Estrategia de pruebas

Las pruebas cubren tanto el backend como el frontend bajo una arquitectura por capas:

1. **Contratos de API y Seguridad (Backend):**
   - **Autenticación y Sesión (`test/auth-contracts.test.js`):** límites de intentos de login (`express-rate-limit`), cookies HTTP-only, validación de estado activo (`activo = true`) y mitigación de enumeración de usuarios.
   - **Empresa y Sucursales (`test/empresa-contracts.test.js`):** RBAC estricto (`EMP_GESTIONAR_SUCURSALES`, `EMP_EDITAR_PARAMETROS`), validaciones Zod, transacciones (`withTransaction`) y manejo de unicidad (409).
   - **Dashboard y Políticas (`test/dashboard-contracts.test.js`):** esquemas de consulta estrictos (`strictObject`), aislamiento por sucursal vs. ventas propias, ocultamiento selectivo de importes en ranking según permisos.
   - **Seguridad y Usuarios (`test/usuarios-contracts.test.js`):** esquemas de alta/edición, hashing seguro con `bcrypt`, transacciones con bitácora y protección anti-bloqueo/auto-eliminación de cuentas activas.
   - **POS y Preparación (`test/pos-ordenes-t02.test.js`, `test/pos-preparacion-contracts.test.js`):** máquina de estados finitos (FSM) estricta, bloqueos por concurrencia (`FOR UPDATE`) y regla anti-float.
   - **Caja e Inventario (`test/caja-contracts.test.js`, `test/inventario-contracts.test.js`):** cuadre de turnos, llamado de funciones SQL críticas y kárdex.

2. **Lógica de Negocio y Utilidades (Frontend):**
   - **Cálculo de Impuestos y POS (`test/frontend-pos-logic.test.js`):** desglose exacto de IVA 13% en precios incluidos y reducer de carrito (límites por stock, agregar, cambiar cantidades, vaciar).
   - **Formatos y Traducción de Errores (`test/frontend-formatos-errores.test.js`):** formateo monetario sin pérdida de precisión sobre tipos NUMERIC, fechas locales sin desfase horario y traducción amigable de errores HTTP y PostgreSQL (P0001, 23505).
   - **RBAC y Navegación Dinámica (`test/frontend-rbac-menu.test.js`):** filtrado recursivo de menús por permisos, validación de códigos de permiso en mayúsculas y agrupación por módulos.
   - **Menú del POS y encabezados (`test/frontend-pos-menu.test.js`):** agrupamiento por categoría sin pérdida de datos, CCF condicionado a `POS_EMITIR_CCF`, menú condicionado a `INV_VER_STOCK` y uso del encabezado compartido.
   - **Contratos de Pantallas (`test/frontend-pages-contracts.test.js`):** consumo a través del cliente unificado (`api/client.js`), protección de rutas con `ProtectedRoute` y transparencia mediante `PendienteApiPage` para módulos sin endpoints backend.

---

## Flujo de uso y casos de ejemplo

Con la aplicación en marcha (consulta [Guía rápida](#guía-rápida-de-instalación-y-ejecución)), sigue estos recorridos para validar las funciones principales. Las credenciales están en [Credenciales de prueba](#credenciales-de-prueba).

### Caso 0: verificar que el sistema está vivo

```bash
curl http://localhost:3000/api/health
```

Si la API y su conexión funcionan, recibirás una respuesta exitosa. Si falla, revisa [Preguntas frecuentes](#preguntas-frecuentes-y-solución-de-problemas).

### Caso 1: ingresar al área administrativa

1. Abre `/admin/login` (por ejemplo, `http://localhost:8080/admin/login`).
2. Inicia sesión con `admin` / `Cambiar123*`.
3. Explora los módulos disponibles para ese rol.

### Caso 2: probar los permisos por rol

1. Cierra sesión e ingresa con otro usuario demo, por ejemplo `cajero1`.
2. Observa que solo ves las opciones correspondientes a su rol.
3. Repite con `bodega1` y compara las diferencias.

### Caso 3: recorrido sugerido de una jornada

| Paso | Usuario | Acción |
|------|---------|--------|
| 1 | `gerente1` | Revisar catálogo, recetas e inventario de ejemplo. |
| 2 | `cajero1` | Abrir turno de caja y registrar una venta en el POS. |
| 3 | `bodega1` | Consultar el inventario y comprobar el movimiento generado por la venta. |
| 4 | `gerente1` | Cerrar el turno y revisar el dashboard y los reportes. |

> Los pasos del Caso 3 describen el recorrido previsto de los módulos; los nombres exactos de pantallas y botones pueden variar según el avance de cada módulo.

---

## Flujos de negocio y lógica operativa

Este apartado describe en detalle cómo interactúan los módulos de **artesa** en el día a día operativo, desde la apertura de sucursales hasta el KDS de baristas, el control de inventario y el cuadre de caja.

> **Menú de navegación rápida:**
> - [1. Ciclo de vida y apertura de una sucursal](#1-ciclo-de-vida-y-apertura-de-una-sucursal)
> - [2. Flujo integral de inventario y recetas](#2-flujo-integral-de-inventario-y-recetas)
> - [3. Flujo de pedidos del cliente y preparación KDS](#3-flujo-de-pedidos-del-cliente-y-preparación-kds)
> - [4. Flujo de abastecimiento y compras a proveedores](#4-flujo-de-abastecimiento-y-compras-a-proveedores)
> - [5. Flujo de caja, turnos y cuadre](#5-flujo-de-caja-turnos-y-cuadre)

---

### 1. Ciclo de vida y apertura de una sucursal

En **artesa**, el catálogo de productos y recetas es corporativo y centralizado; sin embargo, cada establecimiento físico opera de forma aislada e independiente en cuanto a empleados, cajas registradoras y existencia física de inventario.

```mermaid
flowchart TD
    A["1. Registro de Sucursal<br/>(empresa.sucursales)"] --> B["2. Asignación de Usuarios<br/>(seguridad.usuario_sucursal)"]
    B --> C["3. Configuración de Caja POS<br/>(pos.cajas)"]
    C --> D["4. Dotación de Stock Inicial / Compra<br/>(inventario.stock_sucursal)"]
    D --> E["5. Definición de Stock Mínimo<br/>(Umbrales de alerta)"]
    E --> F["Sucursal Lista para Operar en POS"]
```

#### Pasos para la puesta en marcha:
1. **Creación en base de datos (`empresa.sucursales`)**: Se ingresan los datos de establecimiento (código DTE, nombre, dirección y departamento). La sucursal nace sin usuarios ni stock.
2. **Asignación de personal (`seguridad.usuario_sucursal`)**: Los cajeros, gerentes y baristas deben vincularse a la sucursal. Los middlewares de autenticación impiden que un empleado vea o mueva inventario de sedes no autorizadas.
3. **Punto de venta físico (`pos.cajas`)**: Se configura la caja registradora asignada a la sucursal con su código de punto de venta y series fiscales.
4. **Carga de inventario inicial**: Mediante un movimiento de tipo `INVENTARIO_INICIAL` o `TRASLADO_ENTRADA` (o una primera compra), se asignan existencias en `inventario.stock_sucursal`.
5. **Umbrales preventivos**: Se establece el `stock_minimo` por insumo para disparar alertas automáticas de reabastecimiento en el dashboard.

[↑ Volver al menú de flujos](#flujos-de-negocio-y-lógica-operativa)

---

### 2. Flujo integral de inventario y recetas

El inventario físico vive exclusivamente en la tabla `inventario.stock_sucursal` indexada por `(id_sucursal, id_insumo)`. Todas las alteraciones pasan obligatoriamente por la función con bloqueo transaccional `inventario.fn_mover_stock`.

```mermaid
flowchart TD
    subgraph ENTRADAS ["Entradas de Stock (+)"]
        E1["Compras a Proveedores<br/>(compras.fn_registrar_compra)"]
        E2["Ajuste Manual / Inicial / Traslado<br/>(POST /api/inventario/insumos/:id/movimientos)"]
        E3["Anulación de Venta en Caja<br/>(inventario.fn_revertir_stock_venta)"]
    end

    subgraph STOCK ["Almacén por Sucursal"]
        S[("inventario.stock_sucursal<br/>PK: id_sucursal, id_insumo<br/>stock_actual | stock_minimo")]
    end

    subgraph SALIDAS ["Salidas de Stock (-)"]
        S1["Venta POS con Receta (Elaborado)<br/>(inventario.fn_descontar_stock_por_venta)"]
        S2["Venta POS Directa (Reventa)<br/>(Descuento de insumo asociado)"]
        S3["Registro de Mermas / Desperdicio<br/>(inventario.fn_registrar_merma)"]
    end

    subgraph AUDITORIA ["Kárdex Inmutable"]
        K[("inventario.movimientos_inventario<br/>tipo, cantidad, costo, stock_resultante, usuario")]
    end

    E1 & E2 & E3 -->|"fn_mover_stock (+)"| S
    S -->|"fn_mover_stock (-)"| S1 & S2 & S3
    S -.->|"Auditoría por movimiento"| K
```

#### Reglas de negocio y mínimo para operar:
* **Catálogo central vs. existencias locales**: Las recetas no se duplican por sucursal. La sucursal comparte el recetario global, pero su disponibilidad real depende de su propio stock en bodega.
* **Cálculo de unidades preparables**: En el punto de venta, la cantidad máxima que se puede preparar de un producto elaborado se calcula dinámicamente según el insumo más escaso de la receta:
  $$\text{Unidades Preparables} = \min_{i \in \text{Receta}} \left( \left\lfloor \frac{\text{Stock Disponible}_i}{\text{Cantidad Requerida}_i} \right\rfloor \right)$$
* **Protección contra stock negativo**: Con el parámetro `permitir_stock_negativo = 'false'`, cualquier venta o salida que deje el saldo menor a cero arroja una excepción SQL `P0001 (Stock insuficiente)` y aborta la transacción.
* **Semáforo de alertas preventivas (`reportes.vw_alertas_stock`)**:
  * `AGOTADO` (`stock_actual <= 0`): Alerta crítica; venta bloqueada en POS.
  * `BAJO_MINIMO` (`stock_actual <= stock_minimo`): Advertencia preventiva para reabastecimiento antes de agotar existencias.

[↑ Volver al menú de flujos](#flujos-de-negocio-y-lógica-operativa)

---

### 3. Flujo de pedidos del cliente y preparación KDS

Gestiona el ciclo de vida de las comandas desde que el cliente ordena en mostrador hasta la preparación en barra y su cobro fiscal.

```mermaid
flowchart LR
    A["Toma de Comanda<br/>(Cajero en Mostrador/Delivery)<br/><b>ABIERTA</b>"] -->|"Avanza en KDS"| B["Barra / Cocina<br/>(Preparando bebidas)<br/><b>EN_PREPARACION</b>"]
    B -->|"Terminado"| C["Llamar al Cliente<br/>(Bebida en mostrador)<br/><b>LISTA</b>"]
    C -->|"Entrega"| D["Cliente servido<br/><b>ENTREGADA</b>"]
    
    A -.->|"Cobro en caja"| E["pos.fn_registrar_venta<br/>(Emisión DTE FCF/CCF)"]
    E -->|"Actualización automática"| F["Orden <b>FACTURADA</b>"]
    E -->|"Explosión de recetas"| G[("Descuento de Stock<br/>en Sucursal")]
```

#### Estados de una comanda (`pos.ordenes`):
| Estado | Responsable | Acción en cafetería |
|---|---|---|
| `ABIERTA` | Cajero | Toma de productos, variantes y notas especiales (ej. "sin azúcar", "leche deslactosada"). |
| `EN_PREPARACION` | Barista | Inicio de preparación en barra visualizada en la pantalla KDS (`/api/pos/preparacion`). |
| `LISTA` | Barista | Notificación o llamado al cliente para retirar su bebida en el mostrador de entrega. |
| `ENTREGADA` | Servicio / Barra | El cliente retira sus productos físicamente. |
| `FACTURADA` | Sistema POS | Registro del pago, emisión del documento tributario electrónico (DTE) y descuento automático de insumos en inventario. |
| `ANULADA` | Cajero | Cancelación previa al inicio de preparación en barra. |

[↑ Volver al menú de flujos](#flujos-de-negocio-y-lógica-operativa)

---

### 4. Flujo de abastecimiento y compras a proveedores

Describe cómo ingresa la mercadería a las bodegas de la empresa y cómo se gestionan las cuentas por pagar asociadas.

```mermaid
flowchart TD
    A["1. Alerta de Stock Bajo / Agotado<br/>(reportes.vw_alertas_stock)"] --> B["2. Emisión y Recepción de Factura Proveedor<br/>(compras.fn_registrar_compra)"]
    B --> C{"Tipo de Adquisición"}
    
    C -->|"Insumo / Mercadería (COSTO)"| D["Trigger compras.fn_trg_detalle_compra"]
    C -->|"Gasto Operativo (GASTO)"| G["Registro Contable sin Inventario"]
    
    D --> E["Recálculo Costo Promedio Ponderado<br/>(inventario.insumos.costo_promedio)"]
    D --> F["Ingreso Físico de Existencias<br/>(inventario.fn_mover_stock a la Sucursal)"]
    
    B --> H["Control de Cuentas por Pagar (CxP)<br/>(Estado PENDIENTE / PARCIAL / PAGADO)"]
    H --> I["Registro de Abonos / Pagos<br/>(compras.pagos_proveedor)"]
```

#### Aspectos destacados:
* **Recálculo de costo promedio**: Cada compra actualiza el costo unitario de los insumos ponderando las existencias previas con las nuevas:
  $$\text{Costo Nuevo} = \frac{(\text{Stock Previo} \times \text{Costo Previo}) + (\text{Cantidad Nueva} \times \text{Costo Nuevo})}{\text{Stock Previo} + \text{Cantidad Nueva}}$$
* **IVA y crédito fiscal**: El precio se captura tal como viene en el documento, **con IVA incluido**. Si el documento es un Comprobante de Crédito Fiscal (`CCF`), el sistema separa el 13 % en `iva_credito` y costea el insumo con el valor neto, porque ese IVA se recupera al declarar. Con Factura de Consumidor Final (`CF`) o de Sujeto Excluido (`FSE`), el IVA no se recupera y forma parte del costo.
* **Margen protegido**: El precio de venta nunca cambia solo. Si una compra encarece una receta y su margen baja de `margen_minimo` (60 % por defecto), al guardar se muestra una alerta y el producto aparece en `GET /api/reportes/margen-bajo`. Detalle y ejemplo numérico en [docs/compras-iva-costeo.md](docs/compras-iva-costeo.md).
* **Compras tipo Gasto vs. Costo**: Las facturas de energía eléctrica, internet o alquiler se registran como `GASTO` sin afectar existencias ni recetas.
* **Automatización de CxP**: El trigger `compras.fn_trg_pago_proveedor` actualiza de forma automática el saldo pendiente de las compras al crédito.

[↑ Volver al menú de flujos](#flujos-de-negocio-y-lógica-operativa)

---

### 5. Flujo de caja, turnos y cuadre

Garantiza la conciliación estricta del efectivo y los pagos electrónicos en cada punto de venta físico.

```mermaid
flowchart LR
    A["Apertura de Turno<br/>(Monto inicial / fondo de caja)"] --> B["Operación del Turno<br/>(Cobro de ventas, ingresos y egresos)"]
    B --> C["Cierre Ciego de Turno<br/>(Arqueo físico declarado por el cajero)"]
    C --> D["Conciliación y Cuadre<br/>(reportes.vw_cuadre_turno)"]
    D --> E["Diferencias Auditadas<br/>(Sobrantes o faltantes registrados)"]
```

#### Reglas de control de caja:
* **Unicidad de turno**: Una caja solo puede tener un turno abierto a la vez por un cajero específico.
* **Cierre ciego**: El cajero declara el efectivo real en gaveta y los comprobantes físicos de tarjeta sin conocer el saldo teórico calculado por el sistema, previniendo manipulaciones.
* **Auditoría de diferencias**: El sistema calcula la diferencia (`dif_efectivo`, `dif_tarjeta`) y queda asentada en la bitácora para revisión del gerente o auditor.

[↑ Volver al menú de flujos](#flujos-de-negocio-y-lógica-operativa)

---

## Pagos simulados (tarjeta y transferencia)

El cobro del POS **no integra ninguna pasarela real**. Tarjeta y transferencia son simulaciones marcadas con `pos.pagos.simulado = TRUE`.
Solo se guardan marca, últimos 4 dígitos y la autorización generada; nunca el número completo, el CVV ni el vencimiento.

| Tarjeta de prueba | Marca | Resultado |
|---|---|---|
| 4242 4242 4242 4242 | Visa | Aprobada |
| 5555 5555 5555 4444 | Mastercard | Aprobada |
| 3782 822463 10005 | American Express (CVV de 4) | Aprobada |
| 4000 0000 0000 0002 | Visa | Rechazada: "Tarjeta rechazada (simulación)" |

Usa cualquier titular, un vencimiento futuro (MM/AA) y un CVV de 3 dígitos (4 en Amex).
Transferencia: el QR codifica `ARTESA-SIM|sucursal|monto|referencia`; "Simular escaneo" rellena una referencia de ejemplo (6 a 20 letras o números).
Si el monto transferido es mayor, el excedente se confirma y se guarda en `monto_recibido` (no se entrega vuelto).
Para conectar una pasarela real se reemplazan `frontend/src/modules/pos/pagosSimulados/` y `backend/src/modules/pos/pagos/pasarelaSimulada.js`.

## Credenciales de prueba

> [!NOTE]
> Estas credenciales las crea `pnpm seed:reset` (ver [Datos de demostración](#datos-de-demostración-seedreset)) y son solo para demostración. **No las uses en producción.**

Todos los usuarios administrativos usan la contraseña **`Cambiar123*`** y entran por `/admin/login`. Sucursales: 1 = Escalón, 2 = Santa Tecla, 3 = Centro Histórico.

| Rol | Usuarios | Sucursales |
|-----|----------|------------|
| `ADMIN` | `admin` | 1, 2, 3 |
| `GERENTE_SUCURSAL` | `gerente1` · `gerente2` · `gerente3` | 1 · 2 · 3 |
| `SUPERVISOR_ZONAL` (rol personalizado) | `supervisor1` | 2, 3 |
| `CAJERO` | `cajero1`–`cajero4` · `cajero6`–`cajero9` · `cajero11` | 1 · 2 · 3 |
| `BARISTA` | `barista1`, `barista2` · `barista3` · `barista4` | 1 · 2 · 3 |
| `BODEGUERO` | `bodega1` · `bodega2` | 1 · 2, 3 |
| `CONTADOR` | `contador1` | 1, 2, 3 |
| `RRHH` | `rrhh1` | 1, 2, 3 |

Casos especiales para probar: `cajero10` está **desactivado** y `cajero5` está **eliminado**; ninguno puede iniciar sesión.

En la demo pública (`VITE_DEMO_MODE=true`) el login muestra estos usuarios en una tarjeta: un clic rellena usuario y contraseña.

---

## Trabajo con agentes de IA

El proyecto admite asistentes como **opencode**, **Cursor** y **Antigravity**.

- Todos leen el archivo `AGENTS.md` (`GEMINI.md` y `.cursor/rules` solo apuntan a él).
- El contexto adicional está en `docs/ai/`.
- Cada cambio realizado con IA se registra en `docs/ai/CHANGELOG_AGENTE.md`.
- El uso de IA se declara en `docs/USO_IA.md`.

---

## Flujo de trabajo colaborativo (Git Flow)

Se usa una adaptación práctica de **Git Flow**:

| Rama | Propósito | Reglas |
|------|-----------|--------|
| `main` | Versiones estables, listas para entrega o defensa. | Protegida; no se hacen commits directos. |
| `develop` | Integración diaria. | Recibe el trabajo completado y probado. |
| `feature/<modulo>-<descripcion>` | Una funcionalidad individual. | Ej.: `feature/pos-cobro`, `feature/inventario-kardex`. |

### Crear una rama de trabajo

```bash
git checkout develop
git pull origin develop
git checkout -b feature/<modulo>-<descripcion>
```

### Convención de commits

El proyecto sigue una convención estricta que combina **Gitmoji** y **Conventional Commits** en formato `<emoji> <tipo>(<alcance>): <descripción>`:

| Gitmoji + Prefijo | Uso | Ejemplo |
|---------|-----|---------|
| `:sparkles: feat(<modulo>)` | Nueva funcionalidad | `:sparkles: feat(pos): agregar cobro en efectivo` |
| `:bug: fix(<modulo>)` | Corrección de errores | `:bug: fix(caja): corregir cierre de turno` |
| `:white_check_mark: test(<modulo>)` | Pruebas unitarias o de contrato | `:white_check_mark: test(empresa): validar RBAC de sucursales` |
| `:memo: docs(<modulo>)` | Documentación | `:memo: docs(instalacion): actualizar guía de ejecución` |
| `:recycle: refactor(<modulo>)` | Reestructuración sin cambio funcional | `:recycle: refactor(inventario): simplificar servicio de movimientos` |
| `:wrench: chore(<modulo>)` | Tareas de mantenimiento y dependencias | `:wrench: chore(deps): actualizar paquetes del workspace` |

### Integrar los cambios

Al terminar tu funcionalidad, sube la rama y abre un **Pull Request (PR)** hacia `develop`:

```bash
git push -u origin feature/<modulo>-<descripcion>
```

---

## Equipo

| Módulo | Responsables | Rama |
|--------|--------------|------|
| Empresa y configuración | | `feature/empresa-*` |
| Seguridad y roles | | `feature/seguridad-*` |
| Inventario y recetas | | `feature/inventario-*` |
| POS y facturación | | `feature/pos-*` |
| Caja y turnos | | `feature/caja-*` |
| Compras y proveedores | | `feature/compras-*` |
| RR. HH. y planilla | | `feature/rrhh-*` |
| Dashboard y reportes | | `feature/reportes-*` |
| Documentación, IEEE, despliegue | | `feature/docs-*` |

---

## Preguntas frecuentes y solución de problemas

<details>
<summary><strong>Cambié los scripts de <code>database/init/</code> pero la base no se actualiza</strong></summary>

Docker solo ejecuta esos scripts cuando el volumen `pgdata` está vacío. Para recrear la base desde cero (se pierden los datos):

```bash
docker compose down -v && docker compose up -d
```

Para conservar los datos, usa las migraciones (ver [Base de datos](#base-de-datos-esquema-y-migraciones)).

</details>

<details>
<summary><strong><code>docker exec</code> falla con "No such container: artesa-db-1"</strong></summary>

El nombre del contenedor depende del nombre de la carpeta del proyecto. Consúltalo con:

```bash
docker compose ps
```

Luego sustituye `artesa-db-1` por el nombre que aparezca. También puedes usar la Opción B (`pnpm db:migrate`), que no depende de ese nombre.

</details>

<details>
<summary><strong>El backend no conecta con la base de datos</strong></summary>

- **Opción 1 (`pnpm`):** confirma que la BD está activa con `docker compose ps` y que `backend/.env` apunta a `localhost`.
- **Opción 2 (Docker):** la API debe usar `DB_HOST=db`, no `localhost`; dentro de un contenedor, `localhost` es el propio contenedor.
- Revisa los registros con `docker compose logs -f db api`.

</details>

<details>
<summary><strong>Los puertos 3000, 5173, 5432 u 8080 ya están ocupados</strong></summary>

Otro programa está usando el puerto. Detén ese proceso o cambia el puerto en tu configuración. Para ver qué contenedores tuyos ocupan puertos, ejecuta `docker compose ps`.

</details>

<details>
<summary><strong><code>pnpm: command not found</code></strong></summary>

Instálalo con `npm install -g pnpm` y abre una nueva terminal.

</details>

<details>
<summary><strong>El runner <code>pnpm db:migrate</code> falla indicando que un archivo cambió</strong></summary>

El runner compara el hash SHA-256 de cada migración ya aplicada. Si editaste un archivo que ya estaba registrado, falla a propósito para evitar inconsistencias. No modifiques migraciones aplicadas: crea una **nueva** migración con el cambio.

</details>

<details>
<summary><strong>¿Puedo usar las credenciales demo en producción?</strong></summary>

No. Son datos de demostración con contraseñas conocidas. Para un despliegue real, reemplaza todos los valores `CAMBIAR_*` de `.env` y elimina o cambia los usuarios demo. La única excepción es la [demo pública](#desplegar-la-demo-gratis), que arranca con `DEMO_MODE=true` justamente para exponer esos usuarios y no debe contener datos reales.

</details>

<details>
<summary><strong>La demo muestra "Despertando el servidor…" o el primer login tarda</strong></summary>

Es el arranque en frío del plan gratuito de Render: la API se apaga tras ~15 minutos sin uso y tarda entre 30 s y 1 min en volver. El aviso reintenta solo durante unos 2 minutos; si aparece "El servidor no responde", pulsa **Reintentar ahora** o revisa los registros del servicio en Render. Ver [Desplegar la demo gratis](#desplegar-la-demo-gratis).

</details>

---

<div align="center">

**artesa** · Programación Web · Ciclo 02-2026

</div>