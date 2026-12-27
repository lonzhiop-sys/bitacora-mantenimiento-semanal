# Bitácora Mantenimiento Semanal

Aplicación web interna para el control de mantenimiento semanal de equipos de imprenta, con interfaz en **modo oscuro**, color secundario **`#FDD000`**, adaptada para celular, **inicio de sesión con separación de permisos** y respaldo en **Firebase Cloud Firestore**.

## Roles y cuentas iniciales

| Usuario | Rol | Contraseña inicial | Permisos |
| :--- | :--- | :--- | :--- |
| `alonso` | **Propietario** | `alonso123` | Acceso completo: historial **Propietario**, **Checklist**, gestión de **Equipos**, exportación CSV, eliminar registros, configuración de **Firebase** y cambio de contraseñas. |
| `manuel` | **Colaborador** | `manuel123` | Acceso restringido: únicamente formulario **Checklist** para registrar mantenimientos semanales y reportar anomalías. |

> Alonso puede cambiar tanto su contraseña como la de Manuel desde el icono de **Usuarios** en la barra superior (en modo local se guardan con hash SHA-256).

## Equipos iniciales registrados

1. **Plotter XP600 Ecosolvente 01** (8 tareas)
2. **Plotter XP600 Ecosolvente 02** (8 tareas)
3. **DTF/PRO60-A1** (11 tareas)
4. **AtomStack S20 Pro** (3 tareas)

## Instalación y ejecución local

```bash
npm install
npm run dev
```

Compilación de producción:

```bash
npm run build
```

## Conectar Firebase Cloud Firestore y Authentication

1. Entra a [Firebase Console](https://console.firebase.google.com/) y crea un proyecto.
2. Activa **Compilación → Firestore Database**.
3. Activa **Compilación → Authentication → Correo electrónico / Contraseña** y crea dos usuarios:
   - `alonso@imprenta.local` (Propietario)
   - `manuel@imprenta.local` (Colaborador)
4. En Firestore, crea la colección `users` con el `UID` de cada usuario como ID de documento:
   - Documento de Alonso: `{ "username": "alonso", "displayName": "Alonso", "role": "owner" }`
   - Documento de Manuel: `{ "username": "manuel", "displayName": "Manuel", "role": "collaborator" }`
5. Publica las reglas incluidas en [`firestore.rules`](./firestore.rules).
6. En la app, inicia sesión como **Alonso** → icono de estado **Local** → pega tu `firebaseConfig` → **Probar y conectar** (o usa `.env` basado en `.env.example`).

## Despliegue en Firebase Hosting

```bash
npm install -g firebase-tools
firebase login
npm run build
firebase deploy --only firestore:rules,hosting
```
