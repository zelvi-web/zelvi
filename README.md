# zelvi — MVP multiplataforma

MVP inicial de **zelvi**, con identidad visual beige/blanco y una sola base de código para web, iOS y Android mediante Expo + React Native.

## Qué incluye

- Panel de inicio con resumen.
- Objetivos: crear, completar y eliminar.
- Hábitos: crear, marcar como realizados hoy y eliminar.
- Seguimiento de ahorro personal (no es una cuenta bancaria).
- Comunidad de prueba: publicaciones, likes y botón de denuncia.
- Interfaz en español e inglés.
- Diseño adaptable a móvil, tablet y escritorio.
- Modo demo local.
- Registro e inicio de sesión opcional mediante Supabase cuando se configura.

## 1. Requisitos

- Node.js 20.19.4 o superior.
- npm.
- Una cuenta de GitHub para guardar el código.
- Una cuenta de Cloudflare para publicar la web.
- Supabase si quieres cuentas y sincronización en la nube.

## 2. Ejecutar en tu ordenador

Descomprime el ZIP y abre una terminal dentro de la carpeta `zelvi-mvp`:

```bash
npm install
npx expo start
```

Para abrir la web:

```bash
npm run web
```

Para generar la web lista para publicar:

```bash
npm run build
```

Expo crea la carpeta `dist/`. Esa es la carpeta que se publica en Cloudflare Pages.

## 3. Publicar gratis en Cloudflare Pages

1. Crea un repositorio nuevo en GitHub llamado `zelvi`.
2. Sube el contenido de esta carpeta al repositorio.
3. Entra en Cloudflare Dashboard → Workers & Pages → Create application → Pages → Import an existing Git repository.
4. Selecciona el repositorio `zelvi`.
5. Configura:
   - Framework preset: **None**
   - Build command: `npm run build`
   - Build output directory: `dist`
   - Root directory: `/`
6. Guarda y despliega.

Cloudflare te dará una dirección gratuita bajo `pages.dev`. No necesitas comprar un dominio para probar el MVP.

## 4. Activar cuentas y base de datos con Supabase

1. Crea un proyecto Supabase.
2. Abre SQL Editor y ejecuta todo el archivo `supabase/schema.sql`.
3. Copia la URL del proyecto y la clave **anon/public** desde Project Settings → API.
4. Crea un archivo `.env` en la raíz copiando `.env.example`.
5. Sustituye los valores:

```env
EXPO_PUBLIC_SUPABASE_URL=https://TU-PROYECTO.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=TU_CLAVE_ANON_PUBLICA
```

6. En Cloudflare Pages → Settings → Environment variables, añade también `EXPO_PUBLIC_SUPABASE_URL` y `EXPO_PUBLIC_SUPABASE_ANON_KEY` para el entorno Production (y Preview si lo utilizas). Vuelve a desplegar. Las variables `EXPO_PUBLIC_` se incorporan al bundle del cliente; solo deben contener la URL y la clave pública anon.

**Nunca pongas la clave `service_role` en la aplicación.** Solo debe usarse la clave pública anon con las políticas RLS activadas.

> Nota importante de esta versión: el inicio de sesión y registro se conectan a Supabase al configurar las variables. Las listas de objetivos, hábitos, ahorros y publicaciones siguen guardándose localmente en el dispositivo/navegador; aún falta conectar esas operaciones a las tablas de Supabase para sincronización entre dispositivos.

## 5. Preparar iPhone y Android

El mismo proyecto es una app Expo/React Native y contiene los objetivos de compilación:

```bash
npx expo run:android
npx expo run:ios
```

Para compilar instaladores y distribuirlos se usa EAS Build:

```bash
npx eas-cli build:configure
npx eas-cli build --platform android
npx eas-cli build --platform ios
```

La compilación iOS requiere macOS/Xcode para desarrollo local o un servicio de compilación en la nube. Publicar en App Store y Google Play requiere cuentas de desarrollador, revisión de las tiendas y cumplir sus normas. No está publicado automáticamente por subir la web.

## 6. Antes de abrirlo al público

Este proyecto es un MVP para pruebas, no una plataforma lista para gestionar una comunidad pública a gran escala.

Antes de permitir que personas reales publiquen contenido:
- Implementa moderación real, revisión de denuncias y bloqueo de usuarios.
- Añade límites anti-spam y controles de abuso.
- Crea política de privacidad, condiciones de uso y proceso de eliminación/exportación de cuentas y datos.
- Añade controles de seguridad y privacidad adecuados para menores.
- Revisa las obligaciones de protección de datos y consumo aplicables en España/UE.
- Prueba las políticas RLS y los flujos de autenticación.
- Conecta objetivos, hábitos, ahorros y publicaciones a Supabase; en esta versión esos datos son locales.
- No incluyas anuncios ni cobros hasta tener la parte legal, fiscal y de cuentas de pago correctamente preparada con ayuda adulta.

## 7. Qué falta para siguientes versiones

- Sincronización en la nube de todas las funciones.
- Moderación y panel de administración.
- Comentarios, seguimiento y notificaciones.
- Recuperación de contraseña y gestión de cuenta.
- Más idiomas.
- Suscripciones Premium y publicidad (no implementadas).
- Accesibilidad, pruebas y revisión de seguridad.
