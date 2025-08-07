# Configuración de Firebase para MercadoSeguro

## Pasos para configurar Firebase:

### 1. Crear un proyecto en Firebase:
1. Ve a https://console.firebase.google.com/
2. Haz clic en "Crear proyecto"
3. Nombra tu proyecto (ej: "mercado-seguro")
4. Acepta los términos y crea el proyecto

### 2. Configurar Authentication:
1. En la consola de Firebase, ve a "Authentication"
2. Haz clic en "Comenzar"
3. Ve a la pestaña "Sign-in method"
4. Habilita "Correo electrónico/contraseña"

### 3. Configurar Firestore Database:
1. Ve a "Firestore Database"
2. Haz clic en "Crear base de datos"
3. Selecciona "Comenzar en modo de prueba" (para desarrollo)
4. Elige una ubicación (recomendado: us-central1)

### 4. Obtener las credenciales:
1. Ve a "Configuración del proyecto" (ícono de engrane)
2. En la pestaña "General", baja hasta "Tus aplicaciones"
3. Haz clic en "Agregar aplicación" > "Web"
4. Nombra tu app (ej: "mercado-seguro-web")
5. Copia las credenciales de configuración

### 5. Reemplazar credenciales en el código:
Edita el archivo `/app/frontend/src/firebaseConfig.js` y reemplaza las credenciales demo con las tuyas:

```javascript
const firebaseConfig = {
  apiKey: "TU_API_KEY",
  authDomain: "TU_AUTH_DOMAIN",
  projectId: "TU_PROJECT_ID",
  storageBucket: "TU_STORAGE_BUCKET",
  messagingSenderId: "TU_MESSAGING_SENDER_ID",
  appId: "TU_APP_ID"
};
```

### 6. Configurar reglas de Firestore (opcional para desarrollo):
En la pestaña "Reglas" de Firestore, puedes usar estas reglas básicas para desarrollo:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if request.auth != null;
    }
  }
}
```

### 7. Datos de ejemplo:
Puedes crear usuarios de prueba directamente desde la aplicación usando el formulario de registro.

**Usuario Administrador de ejemplo:**
- Email: admin@mercado.com
- Contraseña: admin123
- Rol: Administrador

**Usuario Comerciante de ejemplo:**
- Email: comerciante@mercado.com
- Contraseña: comercio123
- Rol: Comerciante

## Estructura de datos en Firestore:

### Colección "users":
```javascript
{
  name: "Nombre del Usuario",
  email: "email@example.com",
  role: "administrador" | "comerciante",
  createdAt: timestamp
}
```

### Colección "surveys":
```javascript
{
  title: "Título de la encuesta",
  description: "Descripción...",
  questions: [
    {
      id: "unique_id",
      text: "Pregunta...",
      type: "text" | "radio",
      options: ["opción1", "opción2"] // solo para tipo radio
    }
  ],
  status: "active" | "inactive",
  createdAt: timestamp,
  createdBy: "user_id"
}
```

### Colección "responses":
```javascript
{
  surveyId: "survey_id",
  userId: "user_id",
  answers: {
    "question_id": "respuesta"
  },
  timestamp: timestamp,
  userRole: "comerciante"
}
```