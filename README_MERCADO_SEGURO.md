# MercadoSeguro - Sistema de Encuestas 📊

Una aplicación completa de encuestas para evaluar la seguridad en mercados, desarrollada con React y Firebase.

## 🚀 Características

### Para Administradores:
- ✅ Crear y editar encuestas
- ✅ Activar/desactivar encuestas
- ✅ Ver resultados en tiempo real
- ✅ Exportar resultados a CSV
- ✅ Gestión completa de preguntas (texto abierto y opción múltiple)

### Para Comerciantes:
- ✅ Responder encuestas activas
- ✅ Interfaz intuitiva y fácil de usar
- ✅ Confirmación de envío

## 🛠 Tecnologías Utilizadas

- **Frontend**: React 19, Tailwind CSS, Framer Motion, Lucide React
- **Backend**: Firebase Auth + Firestore
- **Animaciones**: Framer Motion
- **Iconos**: Lucide React
- **Enrutamiento**: React Router DOM

## 📦 Estructura del Proyecto

```
/app/frontend/src/
├── components/
│   ├── Auth/
│   │   ├── LoginForm.js      # Formulario de inicio de sesión
│   │   └── RegisterForm.js   # Formulario de registro
│   ├── Admin/
│   │   ├── SurveyCreator.js  # Crear/editar encuestas
│   │   ├── SurveyList.js     # Lista de encuestas
│   │   └── ResultsViewer.js  # Visualizar resultados
│   └── Survey/
│       └── SurveyForm.js     # Formulario para responder encuestas
├── pages/
│   ├── AuthPage.js           # Página de autenticación
│   └── DashboardPage.js      # Dashboard principal
├── firebaseConfig.js         # Configuración de Firebase
├── App.js                    # Componente principal
└── App.css                   # Estilos CSS
```

## 🔧 Configuración de Firebase

### 1. **IMPORTANTE**: Configurar Firebase
Antes de usar la aplicación, debes configurar Firebase siguiendo las instrucciones en `FIREBASE_SETUP.md`.

### 2. Credenciales Demo
El código actual incluye credenciales demo. **Debes reemplazarlas** con tus propias credenciales de Firebase en `/app/frontend/src/firebaseConfig.js`:

```javascript
const firebaseConfig = {
  apiKey: "TU_API_KEY_AQUI",
  authDomain: "TU_AUTH_DOMAIN_AQUI",
  projectId: "TU_PROJECT_ID_AQUI",
  storageBucket: "TU_STORAGE_BUCKET_AQUI",
  messagingSenderId: "TU_MESSAGING_SENDER_ID_AQUI",
  appId: "TU_APP_ID_AQUI"
};
```

## 🎯 Cómo Usar la Aplicación

### 1. Registro y Autenticación
- Visita la aplicación en tu navegador
- Usa el toggle para alternar entre "Iniciar Sesión" y "Registrarse"
- Al registrarte, selecciona tu rol (Administrador o Comerciante)

### 2. Como Administrador:
1. **Crear Encuestas**: Haz clic en "Crear Encuesta"
2. **Añadir Preguntas**: Usa el botón "+ Añadir Pregunta"
3. **Tipos de Preguntas**: Texto abierto u opción múltiple
4. **Activar Encuestas**: Usa el botón de play para activar
5. **Ver Resultados**: Usa el botón de gráfico para ver análisis
6. **Exportar**: Descarga los resultados en formato CSV

### 3. Como Comerciante:
1. **Responder Encuestas**: Ve las encuestas activas automáticamente
2. **Completar Respuestas**: Llena todos los campos obligatorios
3. **Enviar**: Confirma el envío para guardar tus respuestas

## 🎨 Características de UI/UX

- **Diseño Moderno**: Interfaz con gradientes y sombras suaves
- **Animaciones Fluidas**: Transiciones suaves con Framer Motion
- **Responsive**: Funciona en desktop, tablet y móvil
- **Iconografía Intuitiva**: Iconos claros para cada acción
- **Estados Visuales**: Indicadores de estado para encuestas activas/inactivas

## 📊 Funcionalidades Avanzadas

### Análisis de Resultados:
- **Porcentajes automáticos** para preguntas de opción múltiple
- **Visualización de respuestas** de texto abiertas
- **Exportación CSV** con timestamp y detalles completos

### Gestión de Encuestas:
- **Editor en línea** para preguntas
- **Validación de campos** antes del guardado
- **Confirmaciones** para acciones destructivas
- **Estados de encuesta** (activa/inactiva)

## 🔐 Seguridad

- **Autenticación Firebase**: Manejo seguro de usuarios
- **Roles de usuario**: Separación clara entre administradores y comerciantes
- **Validación de formularios**: Campos obligatorios y validación client-side
- **Reglas Firestore**: Control de acceso a datos (configurable)

## 🚀 Próximas Mejoras Sugeridas

- [ ] Dashboard con métricas avanzadas
- [ ] Tipos de pregunta adicionales (escala, fecha, etc.)
- [ ] Notificaciones en tiempo real
- [ ] Filtros avanzados en resultados
- [ ] Temas personalizables
- [ ] API REST complementaria
- [ ] Reportes automatizados

## 🐛 Troubleshooting

### Problemas Comunes:

1. **"No aparece la aplicación"**: 
   - Verifica que Firebase esté configurado correctamente
   - Revisa la consola del navegador para errores

2. **"Error de autenticación"**:
   - Confirma que Authentication esté habilitado en Firebase
   - Verifica las credenciales en firebaseConfig.js

3. **"No se guardan las encuestas"**:
   - Asegúrate de que Firestore esté configurado
   - Revisa las reglas de seguridad de Firestore

## 📞 Soporte

Si encuentras algún problema:
1. Revisa los logs del navegador (F12 → Console)
2. Verifica la configuración de Firebase
3. Consulta la documentación de Firebase

---

**¡Disfruta usando MercadoSeguro para mejorar la seguridad en tu mercado! 🏪🔐**