# MediQR — MVP de visualización de información médica vía QR

Sistema mínimo viable para que personal médico, al escanear el QR de un paciente
(impreso, p. ej. en una pulsera/carnet), acceda a su ficha médica **solo tras
autenticarse**. Implementa el modelo de datos del diagrama ER proporcionado
(versión reducida pero extensible: persona, condiciones médicas, alergias,
medicamentos, contactos de emergencia, documentos, y bitácora de accesos).

## Arquitectura

```
proyecto/
├── backend/   Node + Express + MySQL + JWT
└── frontend/  React (Vite) + TailwindCSS
```

### Flujo

1. Un **admin** registra al paciente y genera su QR (`/admin`). El QR codifica
   una URL del tipo `https://tu-front.com/v/<token-opaco>` (el token NO es el
   id ni un dato personal: es aleatorio de 48 bytes, generado con `crypto`).
2. El personal médico escanea el QR con cualquier cámara → se abre esa URL.
3. Como la ruta `/v/:token` está protegida, si no hay sesión válida se
   redirige a `/login`. Tras autenticarse, vuelve automáticamente a la ficha.
4. El backend valida el JWT, busca la persona por el token del QR, **registra
   el acceso** (usuario, IP, user-agent, fecha) en `acceso_informacion`, y
   devuelve los datos médicos relevantes (alergias, condiciones, medicamentos,
   contactos de emergencia, documentos).

## Seguridad incluida (proporcional a un MVP)

- **Autenticación JWT** con expiración configurable; contraseñas con `bcrypt` (12 rounds).
- **QR con token opaco no enumerable** (no usa el ID secuencial ni datos personales).
- **Rate limiting** en login (anti fuerza bruta) y en la consulta de fichas (anti scraping).
- **Auditoría**: cada visualización de una ficha queda registrada (quién, cuándo, desde dónde).
- **Helmet** (cabeceras HTTP seguras) y **CORS** restringido al dominio del front.
- **Validación de entrada** (`express-validator`) y mensajes de error genéricos en login
  (no revela si el usuario existe).
- Las contraseñas y tokens nunca se loguean ni se devuelven en las respuestas.
- `sessionStorage` (no `localStorage`) para el JWT en el front: se borra al cerrar la pestaña.

### Para producción (siguiente nivel, no incluido en este MVP por simplicidad)

- Servir todo bajo **HTTPS** (obligatorio: datos médicos = información sensible).
- Migrar el JWT a **cookie httpOnly + SameSite** en vez de `sessionStorage` (mitiga XSS).
- **Refresh tokens** + revocación de sesiones.
- **2FA** para el personal médico.
- Cifrado en reposo de campos sensibles y backups cifrados de la BD.
- Política de privacidad / consentimiento del paciente y cumplimiento normativo local
  (p. ej. Ley de Protección de Datos Personales de tu país).
- Roles más granulares (ej. solo lectura vs. edición) y expiración/rotación de `qr_token`.

## Requisitos

- Node.js 18+
- MySQL 8.0+ (o MariaDB 10.5+)

## Instalación — Backend

```bash
cd backend
cp .env.example .env       # edita DB_HOST, DB_USER, DB_PASSWORD, DB_NAME, JWT_SECRET, etc.
# crea la base de datos vacía primero, p. ej.:
#   mysql -u root -p -e "CREATE DATABASE medi_qr CHARACTER SET utf8mb4;"
npm install
npm run migrate            # crea las tablas
npm run seed:demo          # (opcional) crea un médico y un paciente de prueba
npm run dev                # http://localhost:4000
```

Credenciales demo (si corriste `seed:demo`):
- usuario: `dra.lopez`
- clave: `Medico123!`

> Nota: el seed crea un médico, pero **no** un admin. Para crear un admin,
> inserta un usuario manualmente con `id_rol` apuntando al rol `admin`
> (ver tabla `rol`), o crea un endpoint de bootstrap si lo necesitas.

## Instalación — Frontend

```bash
cd frontend
cp .env.example .env       # ajusta VITE_API_URL si cambia el puerto/dominio del backend
npm install
npm run dev                 # http://localhost:5173
```

## Probar el flujo completo

1. Inicia backend y frontend.
2. Como **admin**, entra a `/admin`, registra un paciente y genera/imprime su QR
   (o simplemente copia la URL que codifica, visible si escaneas el PNG).
3. Abre esa URL en una pestaña nueva o modo incógnito (simula el escaneo) →
   te pedirá login.
4. Ingresa con el usuario médico (`dra.lopez` / `Medico123!`) → verás la ficha.
5. Revisa la tabla `acceso_informacion` en la BD: debe haber un nuevo registro
   con tu usuario, IP y fecha.

## Extender el modelo

El backend ya trae el esquema completo de `vacuna` y `cirugias` en SQL aunque
el endpoint de consulta del MVP no las devuelve todavía (para mantener el
payload liviano). Agregar esos bloques a `routes/personas.js` y a
`PersonaView.jsx` es directo siguiendo el mismo patrón que las demás secciones.
