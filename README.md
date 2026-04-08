# importante, está doc está mejorada con la IA de GitHub para hacerla más clara, solo eso, lo demás está escrito por mi

# Cielo Observaciones 

Cielo Observaciones es una aplicación móvil desarrollada con **React Native** y **Expo** que permite a los usuarios registrar y gestionar observaciones del cielo, el clima, las nubes y fenómenos atmosféricos.

La aplicación destaca por su **arquitectura offline-first**, lo que significa que puedes seguir registrando tus observaciones incluso cuando te encuentres sin conexión a internet (por ejemplo, en medio de la naturaleza).

---

## Características Principales

- **Registro de Observaciones**: Crea nuevas observaciones de forma rápida (título, ubicación, categoría, condiciones del cielo, foto, audio y duración).
- **Perfil de Usuario**: Guarda tus datos personales como observador.
- **Funcionamiento Sin Conexión (Offline-First)**: Guarda tus datos localmente en tu dispositivo si no tienes internet.
- **Sincronización Automática**: Cuando recuperas la conexión, la aplicación sincroniza automáticamente tus registros locales con el servidor en la nube.
- **Soporte Multiplataforma**: Compatible con Android, iOS y Web gracias a Expo.

---

## Sincronización de Datos (Offline-First)

El sistema de sincronización es una de las partes fundamentales del proyecto. Funciona de la siguiente manera:

1. **Guardado Local**: Cuando creas una observación, la app primero intenta enviarla al servidor. Si esta petición falla (generalmente por falta de conexión), la observación se guarda localmente en el dispositivo usando `AsyncStorage` con una marca de `sync: false`.
2. **Sincronización en Segundo Plano**: Cada vez que abres la aplicación o refrescas la lista de observaciones, se ejecuta una función de sincronización (`syncPendingData()`).
3. **Envío al Servidor**: Esta función busca todos los registros locales que no han sido sincronizados y los envía al backend de uno en uno. Si el envío es exitoso, actualiza el estado local de esa observación a `sync: true`.
4. **Fusión de Datos**: Al mostrar el historial, la aplicación combina los datos reales que provienen del servidor con los registros locales que aún están pendientes de envío, garantizando que siempre veas toda tu información unificada.

---

## Tecnologías Utilizadas

- **Frontend**: React Native, Expo, React Navigation, AsyncStorage.
- **Backend**: Node.js, Express, CORS.
- **Base de Datos**: MySQL (a través del paquete `mysql2`).

---

## Cómo correr el proyecto localmente

El proyecto está dividido en dos partes principales: la aplicación móvil (Frontend) y el servidor API (Backend). Necesitarás ejecutar ambos para que la sincronización funcione correctamente.

### 1. Configurar la Base de Datos (MySQL)

Asegúrate de tener un servidor MySQL corriendo (en el puerto `3306`) y crea una base de datos llamada `cielo_observaciones`. Las credenciales por defecto en el código son:
- **Usuario**: `root`
- **Contraseña**: `12345`

Deberás crear las tablas `observacion` y `perfil` con las columnas correspondientes a los datos que envía la app.

### 2. Correr el Backend (Servidor)

1. Abre una terminal y navega a la carpeta del backend:
   ```bash
   cd backend
   ```
2. Instala las dependencias de Node:
   ```bash
   npm install
   ```
3. Inicia el servidor en modo desarrollo:
   ```bash
   npm run dev
   ```
El servidor se ejecutará en `http://localhost:3000`.

### 3. Correr la App (Frontend)

1. Abre una nueva terminal en la raíz del proyecto.
2. Instala las dependencias del proyecto:
   ```bash
   npm install
   ```
3. Inicia el servidor de desarrollo de Expo:
   ```bash
   npm start
   ```
4. Verás un código QR en la terminal. Puedes:
   - Escanearlo con la app **Expo Go** en tu dispositivo físico (Android/iOS).
   - Presionar `a` para abrirlo en un emulador de Android.
   - Presionar `i` para abrirlo en un simulador de iOS.

> **Nota sobre el entorno local**: La app está configurada para conectarse a `http://10.0.2.2:3000` en emuladores Android y a `http://localhost:3000` en iOS/Web. Asegúrate de que el backend esté corriendo sin problemas.
