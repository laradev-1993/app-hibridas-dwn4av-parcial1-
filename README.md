# API de Turnos - Backend

## Datos del proyecto
- Nombre y Apellido: Lara Esteva
- Materia: Aplicaciones Híbridas
- Docente: Jonathan Emanuel Cruz
- Comisión: DWN4AV

## Descripción
API REST para la gestión de turnos médicos: permite registrar pacientes, agendar turnos y llevar el control de cada consulta. Incluye registro e inicio de sesión de usuarios con contraseñas encriptadas, autenticación con JWT y permisos según el rol del usuario.

Este backend es consumido por el frontend en React del proyecto: https://github.com/laradev-1993/app-hibridas-dwn4av-parcial2-front

## Tecnologías
- Node.js con Express (ES Modules)
- MongoDB Atlas con Mongoose
- bcrypt (encriptación de contraseñas)
- jsonwebtoken (autenticación con JWT)
- dotenv y cors

## Requisitos previos
- Node.js instalado
- Una base de datos en MongoDB Atlas (o MongoDB local) y su cadena de conexión

## Instalación y puesta en marcha
1. Clonar el repositorio:
   ```bash
   git clone https://github.com/laradev-1993/app-hibridas-dwn4av-parcial1-.git
   cd app-hibridas-dwn4av-parcial1-
   ```
2. Instalar las dependencias:
   ```bash
   npm install
   ```
3. Crear el archivo `.env` en la raíz del proyecto, tomando como modelo `.env.example`, y completar los valores (ver la sección siguiente).
4. Iniciar el servidor:
   ```bash
   node index.js
   ```
5. El servidor queda disponible en `http://localhost:3000` (o el puerto definido en `PORT`). La página principal muestra información de la API con enlaces a sus endpoints.

## Variables de entorno
| Variable | Descripción |
|---|---|
| `PORT` | Puerto en el que corre el servidor (por ejemplo, 3000) |
| `MONGODB_URI` | Cadena de conexión a MongoDB Atlas, incluyendo el nombre de la base de datos |
| `SECRET_KEY` | Clave secreta usada para firmar y verificar los tokens JWT |

El archivo `.env` real no se incluye en el repositorio: se entrega por separado.

## Autenticación y roles
La API usa tokens JWT. Al iniciar sesión se recibe un token que debe enviarse en las rutas protegidas con el header:

```
Authorization: Bearer <token>
```

El token dura 1 hora y lleva dentro el rol del usuario.

| Rol | Permisos |
|---|---|
| `usuario` | Rol por defecto al registrarse. Sin acceso a turnos ni pacientes |
| `profesional` | Solo lectura de turnos y pacientes |
| `admin` (secretaria) | Lectura y gestión completa de turnos y pacientes, y acceso a usuarios |
| `superAdmin` | Mismos permisos que admin |

El registro **ignora** el rol enviado en el body: todos los usuarios nuevos quedan como `usuario`. Los roles `profesional`, `admin` y `superAdmin` se asignan editando el campo `role` del usuario directamente en MongoDB Atlas. Después de cambiar un rol, el usuario debe volver a iniciar sesión para obtener un token nuevo.

## Endpoints
Las rutas marcadas como "lectura" aceptan `admin`, `superAdmin` y `profesional`. Las marcadas como "gestión" aceptan solo `admin` y `superAdmin`.

### Autenticación (públicas)
| Método | Ruta | Descripción |
|---|---|---|
| POST | `/api/auth/register` | Registra un usuario (`nombre`, `email`, `password`) |
| POST | `/api/auth/login` | Inicia sesión (`email`, `password`) y devuelve el token |

### Usuarios (gestión)
| Método | Ruta | Descripción |
|---|---|---|
| GET | `/api/usuarios` | Lista los usuarios |
| GET | `/api/usuarios/:id` | Obtiene un usuario |
| POST | `/api/usuarios` | Crea un usuario |
| PUT | `/api/usuarios/:id` | Actualiza un usuario |
| DELETE | `/api/usuarios/:id` | Elimina un usuario |

### Pacientes
| Método | Ruta | Acceso | Descripción |
|---|---|---|---|
| GET | `/api/pacientes` | lectura | Lista pacientes. Filtros: `obraSocial`, `edad`, `nombreCompleto` (búsqueda parcial) |
| GET | `/api/pacientes/:id` | lectura | Obtiene un paciente |
| POST | `/api/pacientes` | gestión | Crea un paciente |
| PUT | `/api/pacientes/:id` | gestión | Actualiza un paciente |
| DELETE | `/api/pacientes/:id` | gestión | Elimina un paciente (no se permite si tiene turnos asociados) |

### Turnos
| Método | Ruta | Acceso | Descripción |
|---|---|---|---|
| GET | `/api/turnos` | lectura | Lista turnos con el paciente incluido. Filtros: `estadoTurno`, `fecha` |
| GET | `/api/turnos/:id` | lectura | Obtiene un turno |
| POST | `/api/turnos` | gestión | Crea un turno. El campo `paciente` puede ser el ID de un paciente existente o un objeto con los datos de un paciente nuevo, que se registra en el momento |
| PUT | `/api/turnos/:id` | gestión | Actualiza un turno |
| DELETE | `/api/turnos/:id` | gestión | Elimina un turno |

## Estructura del proyecto
```
config/        Conexión a la base de datos
controllers/   Lógica de cada recurso
middlewares/   authMiddleware, roleMiddleware y lecturaMiddleware
models/        Esquemas de Mongoose (Usuario, Paciente, Turno)
routes/        Definición de rutas
public/        Página principal
index.js       Punto de entrada del servidor
```

## Validaciones
Las rutas validan los datos recibidos (campos obligatorios, tipos de dato, formato de IDs, valores permitidos para el estado del turno) y responden con códigos HTTP acordes: 400 para datos inválidos, 401 sin token o token inválido, 403 sin permisos y 404 si el recurso no existe.