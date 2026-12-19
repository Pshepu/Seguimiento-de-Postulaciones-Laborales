# Seguimiento de Postulaciones Laborales

Aplicación para registrar y seguir el estado de cada postulación laboral: empresa, cargo, estado del proceso (Aplicado / Entrevista / Rechazado / Oferta), fecha, link a la oferta, sueldo estimado y notas. Login real con Google — los datos son privados por usuario y quedan guardados en una base de datos de producción.

**Demo en vivo:** https://seguimiento-de-postulaciones-labora.vercel.app/

## Por qué este proyecto

Es el segundo proyecto de mi portafolio, después del [Analizador de CV y Oferta](https://github.com/Pshepu). Ese primer proyecto no tiene usuarios ni persistencia — es *stateless*. Este lo complementa a propósito: demuestra el ciclo completo de una app con autenticación real, base de datos relacional y un pipeline de CI que efectivamente valida el código antes de llegar a producción.

## Funcionalidad

- CRUD completo de postulaciones (crear, listar, cambiar estado, eliminar).
- Autenticación con Google (Auth.js / NextAuth v5) — cada usuario ve solo sus propias postulaciones.
- Estados de UI: vacío, cargando y con datos.
- Indicador de color distinto por estado del proceso.
- Modo claro/oscuro con persistencia en `localStorage`.
- Responsive (mobile-friendly).

## Stack técnico

| Capa | Tecnología |
|---|---|
| Frontend | Next.js (App Router) + React + TypeScript estricto + Tailwind CSS v4 |
| Backend | API routes de Next.js, validadas con Zod |
| Base de datos | PostgreSQL — Docker local en desarrollo, [Supabase](https://supabase.com) en producción |
| ORM | Prisma 7 (patrón driver adapter, `@prisma/adapter-pg`) |
| Autenticación | Auth.js (NextAuth v5) con proveedor de Google |
| CI | GitHub Actions — type-check + build en cada push y PR |
| Deploy | Vercel, conectado directo al repo |

## Decisiones y problemas resueltos

Algunos detalles no triviales que aparecieron construyendo esto:

- **Id de usuario inestable en Auth.js**: sin un adapter de base de datos, Auth.js genera un id aleatorio distinto en cada login OAuth en vez de reusar el id estable de la cuenta de Google. Se detectó comparando filas de la base de datos entre dos inicios de sesión, y se corrigió con un callback `jwt` que fija `token.sub` al `providerAccountId` real.
- **Conexión pooled vs. directa con Prisma 7 + Supabase**: en producción, la app corre contra el pooler de Supabase (`DATABASE_URL`, puerto 6543, `pgbouncer=true`) porque es serverless, mientras que las migraciones usan una conexión de sesión separada (`DIRECT_URL`, puerto 5432) — el pooler en modo transacción no soporta los *prepared statements* que necesita `prisma migrate`.
- **CI que valida de verdad**: se provocó un error de tipos a propósito, se confirmó que el workflow fallaba, y recién después se revirtió — para no terminar con un pipeline que "siempre pasa" sin revisar nada real.
- **Tipos de rutas de Next.js en CI**: `tsc --noEmit` fallaba en un checkout limpio porque `LayoutProps`/`PageProps` son tipos que Next.js genera recién al correr `next dev` o `next build`; se resolvió agregando `next typegen` antes del type-check.

## Correrlo en local

```bash
# 1. Levantar Postgres con Docker
docker compose up -d

# 2. Instalar dependencias (esto también genera el cliente de Prisma)
npm install

# 3. Variables de entorno — copia .env.example a .env y completa:
#    DATABASE_URL, DIRECT_URL (local: la misma, apuntando a tu Postgres de Docker)
#    AUTH_GOOGLE_ID, AUTH_GOOGLE_SECRET (credenciales OAuth propias)
#    AUTH_SECRET (genera una con: openssl rand -base64 32)

# 4. Aplicar el schema
npx prisma migrate dev

# 5. Levantar la app
npm run dev
```
