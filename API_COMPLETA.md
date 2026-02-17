# Documentación Completa de API - Sistema de Reservas

## Tabla de Contenidos

1. [Autenticación](#módulo-auth)
2. [Clientes](#módulo-clientes)
3. [Reservas](#módulo-reservas)
4. [Cadenas](#módulos-cadenas)
5. [Identidad](#módulo-identity)
6. [Autorización](#módulo-authorization)

---

## MÓDULO AUTH

### Endpoints

| Método | Ruta | Acceso | Descripción |
|--------|------|--------|-------------|
| POST | `/api/auth/register` | Público | Registrar nuevo usuario |
| POST | `/api/auth/login` | Público | Iniciar sesión |
| POST | `/api/auth/request-email-code` | Público | Solicitar código de verificación |
| POST | `/api/auth/refresh-token` | Público | Renovar token |
| POST | `/api/auth/logout` | Público | Cerrar sesión |

---

### POST /api/auth/register

Registra un nuevo usuario en el sistema.

**Encabezados:**
```
Content-Type: application/json
```

**Cuerpo:**
```json
{
  "email": "string (requerido)",
  "password": "string (requerido, min 6 caracteres)",
  "nombre": "string (requerido)",
  "apellido": "string",
  "telefono": "string",
  "dni": "string (requerido)",
  "codigo": "string (requerido, código del email)"
}
```

**Respuesta Exitosa (201):**
```json
{
  "message": "Registro exitoso"
}
```

**Errores:**
- `400`: Datos incompletos
- `409`: Email ya registrado
- `400`: Código inválido o expirado

---

### POST /api/auth/login

Inicia sesión y retorna tokens de acceso.

**Encabezados:**
```
Content-Type: application/json
```

**Cuerpo:**
```json
{
  "email": "string (requerido)",
  "password": "string (requerido)"
}
```

**Respuesta Exitosa (200):**
```json
{
  "token": "string (JWT access token)",
  "refreshToken": "string (JWT refresh token)",
  "tokenDispositivo": "string",
  "expiresIn": "15m",
  "expiresInMs": 900000,
  "usuario": {
    "id": 1,
    "nombre": "Juan",
    "rolId": 2
  }
}
```

**Errores:**
- `400`: Credenciales incompletas
- `401`: Credenciales inválidas

---

### POST /api/auth/request-email-code

Solicita código de verificación por email.

**Encabezados:**
```
Content-Type: application/json
```

**Cuerpo:**
```json
{
  "email": "string (requerido)"
}
```

**Respuesta Exitosa (200):**
```json
{
  "message": "Código enviado al correo"
}
```

**Nota:** El código se imprime en consola del servidor.

---

### POST /api/auth/refresh-token

Renueva el token de acceso usando el refresh token.

**Encabezados:**
```
Content-Type: application/json
```

**Cuerpo:**
```json
{
  "refreshToken": "string (requerido)"
}
```

**Respuesta Exitosa (200):**
```json
{
  "token": "string (nuevo JWT)",
  "refreshToken": "string (nuevo refresh token)",
  "expiresIn": "15m",
  "expiresInMs": 900000
}
```

---

### POST /api/auth/logout

Cierra la sesión actual.

**Encabezados:**
```
Content-Type: application/json
Authorization: Bearer <token>
```

**Cuerpo:**
```json
{
  "refreshToken": "string",
  "tokenDispositivo": "string",
  "allDevices": false
}
```

**Respuesta Exitosa (200):**
```json
{
  "message": "Sesión cerrada correctamente"
}
```

---

## MÓDULO CLIENTES

### Endpoints

Todos los endpoints requieren autenticación (`Authorization: Bearer <token>`).

| Método | Ruta | Descripción |
|--------|------|-------------|
| GET | `/api/clientes/me` | Obtener perfil del cliente |
| PUT | `/api/clientes/me` | Actualizar perfil |
| GET | `/api/clientes/direcciones` | Listar direcciones |
| POST | `/api/clientes/direcciones` | Crear dirección |
| PATCH | `/api/clientes/direcciones/:id/principal` | Marcar como principal |
| DELETE | `/api/clientes/direcciones/:id` | Eliminar dirección |
| GET | `/api/clientes/puntos` | Obtener puntos de lealtad |
| GET | `/api/clientes/puntos/movimientos` | Listar movimientos de puntos |
| GET | `/api/clientes/tags` | Listar tags |
| POST | `/api/clientes/tags` | Agregar tag |
| DELETE | `/api/clientes/tags/:tag` | Eliminar tag |

---

### GET /api/clientes/me

Obtiene el perfil del cliente autenticado.

**Encabezados:**
```
Authorization: Bearer <token>
```

**Respuesta Exitosa (200):**
```json
{
  "usuario_id": 1,
  "fecha_nacimiento": "1990-05-15",
  "puntos_lealtad": 150,
  "preferencias_alergicas": null,
  "canal_preferido": "whatsapp"
}
```

---

### PUT /api/clientes/me

Actualiza el perfil del cliente.

**Encabezados:**
```
Authorization: Bearer <token>
Content-Type: application/json
```

**Cuerpo:**
```json
{
  "fecha_nacimiento": "1990-05-15",
  "preferencias_alergicas": {"gluten": true},
  "canal_preferido": "whatsapp"
}
```

**Validaciones:**
- `canal_preferido`: debe ser "email", "sms", "whatsapp" o "push"

---

### GET /api/clientes/direcciones

Lista todas las direcciones del cliente.

**Respuesta Exitosa (200):**
```json
[
  {
    "id": 1,
    "usuario_id": 1,
    "etiqueta": "Casa",
    "direccion_completa": "Av. Principal 123",
    "coordenadas_latitud": -12.0464,
    "coordenadas_longitud": -77.0428,
    "es_principal": true
  }
]
```

---

### POST /api/clientes/direcciones

Crea una nueva dirección.

**Cuerpo:**
```json
{
  "etiqueta": "Trabajo",
  "direccion_completa": "Av. Ejemplo 456",
  "coordenadas_latitud": -12.05,
  "coordenadas_longitud": -77.05
}
```

**Validaciones:**
- `etiqueta`: máximo 50 caracteres
- `direccion_completa`: requerido

---

### GET /api/clientes/puntos

Obtiene los puntos de lealtad del cliente.

**Respuesta (200):**
```json
{
  "puntos_lealtad": 150
}
```

---

## MÓDULO RESERVAS

### Endpoints

| Método | Ruta | Acceso | Descripción |
|--------|------|--------|-------------|
| GET | `/api/reservas/restaurantes` | Público | Listar restaurantes |
| GET | `/api/reservas/restaurantes/:id/horarios` | Público | Ver horarios |
| GET | `/api/reservas/token/:token` | Público | Ver reserva por token |
| POST | `/api/reservas` | Autenticado | Crear reserva |
| GET | `/api/reservas/mis-reservas` | Autenticado | Mis reservas |
| GET | `/api/reservas/mis-reservas/:id` | Autenticado | Ver reserva propia |
| PUT | `/api/reservas/:id` | Autenticado | Modificar reserva |
| DELETE | `/api/reservas/:id` | Autenticado | Cancelar reserva |
| GET | `/api/reservas/mis-puntos` | Autenticado | Mis puntos |
| GET | `/api/reservas` | Admin | Todas las reservas |
| PATCH | `/api/reservas/:id/estado` | Admin | Cambiar estado |

---

### GET /api/reservas/restaurantes

Lista restaurantes disponibles. Filtra por cadena si no es superadmin.

**Respuesta (200):**
```json
[
  {
    "id": 1,
    "nombre": "Parrillas Deluxe - Centro",
    "direccion": "Av. Principal 123, Lima",
    "telefono": "012345678",
    "cadena_id": 2
  }
]
```

---

### GET /api/reservas/restaurantes/:restauranteId/horarios

Obtiene los horarios de atención de un restaurante.

**Respuesta (200):**
```json
[
  {
    "id": 1,
    "restaurante_id": 1,
    "dia_semana": 1,
    "hora_apertura": "11:00:00",
    "hora_cierre": "22:00:00"
  }
]
```

**Días de la semana:** 0 = Domingo, 6 = Sábado

---

### POST /api/reservas

Crea una nueva reserva.

**Encabezados:**
```
Authorization: Bearer <token>
Content-Type: application/json
```

**Cuerpo:**
```json
{
  "restauranteId": 1,
  "mesaId": 1,
  "fecha": "2026-03-15",
  "personas": 4,
  "horaInicio": "19:00",
  "horaFinal": "21:00"
}
```

**Validaciones:**
- No permite años pasados
- Mínimo 2 horas de anticipación
- Máximo 20 personas
- Hora final > hora inicio

**Respuesta (201):**
```json
{
  "id": 1,
  "restauranteId": 1,
  "mesaId": 1,
  "usuarioId": 4,
  "fecha": "2026-03-15",
  "personas": 4,
  "estado": "pendiente",
  "horaInicio": "19:00",
  "horaFinal": "21:00",
  "tokenReserva": "abc123...",
  "creadoAt": "2026-02-16T..."
}
```

---

### GET /api/reservas/mis-reservas

Lista las reservas del usuario autenticado.

**Parámetros query:**
- `estado`: filtrar por estado (pendiente, confirmada, cancelada, completada)
- `fechaDesde`: fecha inicial
- `fechaHasta`: fecha final

**Ejemplo:**
```
GET /api/reservas/mis-reservas?estado=pendiente&fechaDesde=2026-03-01
```

---

### PATCH /api/reservas/:id/estado

Cambia el estado de una reserva (solo admin).

**Cuerpo:**
```json
{
  "estado": "completada",
  "notas": "Notas opcionales"
}
```

**Estados válidos:**
- `pendiente` → `confirmada`, `cancelada`
- `confirmada` → `completada`, `cancelada`, `no_show`

**Efecto:** Al completar, se agregan **10 puntos por persona** al cliente.

---

### GET /api/reservas/mis-puntos

Obtiene los puntos de lealtad del usuario.

**Respuesta:**
```json
{
  "puntosLealtad": 150
}
```

---

## MÓDULO CADENAS

### Endpoints

**Solo accesible para superadmin** (tabla system_admins).

| Método | Ruta | Descripción |
|--------|------|-------------|
| GET | `/api/cadenas` | Listar todas las cadenas |
| POST | `/api/cadenas` | Crear cadena |
| GET | `/api/cadenas/:id` | Ver cadena |
| DELETE | `/api/cadenas/:id` | Eliminar cadena (soft delete) |
| GET | `/api/cadenas/:id/admins` | Ver admins de cadena |
| POST | `/api/cadenas/:id/admins` | Asignar admin a cadena |
| DELETE | `/api/cadenas/:id/admins/:usuarioId` | Remover admin |

---

### GET /api/cadenas

Lista todas las cadenas. Solo superadmin.

**Encabezados:**
```
Authorization: Bearer <token>
```

**Respuesta (200):**
```json
[
  {
    "id": 1,
    "nombre": "ADMINISTRADOR",
    "razon_social": "Super Administrador del Sistema",
    "ruc": "12345678901",
    "email_contacto": "admin@super.com",
    "telefono": "999999999",
    "esta_activa": true
  },
  {
    "id": 2,
    "nombre": "Parrillas Deluxe",
    "razon_social": "Parrillas Deluxe S.A.C.",
    "ruc": "20547896321",
    "email_contacto": "contacto@parrilladeluxe.com",
    "telefono": "012345678",
    "esta_activa": true
  }
]
```

---

### POST /api/cadenas

Crea una nueva cadena.

**Cuerpo:**
```json
{
  "nombre": "Nueva Cadena",
  "razon_social": "Nueva Cadena S.A.C.",
  "ruc": "20123456789",
  "email_contacto": "contacto@nuevacadena.com",
  "telefono": "012345678"
}
```

**Validaciones:**
- `nombre`: requerido, 3-100 caracteres
- `ruc`: mínimo 8 caracteres

---

### POST /api/cadenas/:cadenaId/admins

Asigna un usuario como admin de una cadena.

**Cuerpo:**
```json
{
  "usuarioId": 5
}
```

**Validaciones:**
- El usuario no debe ser superadmin
- El usuario no debe ser admin de otra cadena

---

## MÓDULO IDENTITY

### Descripción

Módulo para gestionar la identidad del usuario actual. Proporciona contexto de usuario en cada request.

---

## MÓDULO AUTHORIZATION

### Descripción

Módulo para manejar reglas de autorización y permisos por roles.

---

## ROLES DEL SISTEMA

| ID | Nombre | Descripción |
|----|--------|-------------|
| 1 | Administrador | Admin del sistema/cadena |
| 2 | Cliente | Cliente final |
| 3 | Empleado | Staff (cocina, mesero, etc.) |
| 4 | Gerente | Gerente de restaurante |

---

## ESPECIALIDADES (perfiles_staff)

| Valor | Descripción |
|-------|-------------|
| `cocina` | Trabajador de cocina |
| `mesero` | Atención al cliente |
| `caja` | Gestión de pagos |
| `gerente` | Administración total |

---

## CÓDIGOS DE ESTADO

### Reservas
- `pendiente` - Esperando confirmación
- `confirmada` - Confirmada por el restaurante
- `cancelada` - Cancelada por cliente/admin
- `completada` - Finalizada (genera puntos)
- `no_show` - Cliente no asistió

### Tickets Soporte
- `abierto` - Pendiente
- `en_proceso` - Siendo atendido
- `cerrado` - Resuelto

---

## EJEMPLOS DE USO

### Iniciar sesión
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"cliente1@test.com","password":"123456"}'
```

### Crear reserva
```bash
curl -X POST http://localhost:3000/api/reservas \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <TOKEN>" \
  -d '{
    "restauranteId": 1,
    "mesaId": 1,
    "fecha": "2026-03-20",
    "personas": 4,
    "horaInicio": "19:00",
    "horaFinal": "21:00"
  }'
```

### Completar reserva (con puntos)
```bash
curl -X PATCH http://localhost:3000/api/reservas/1/estado \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <TOKEN_ADMIN>" \
  -d '{"estado":"completada"}'
```

---

## NOTAS

- Todos los endpoints que requieren autenticación deben incluir el header `Authorization: Bearer <token>`
- El token expira en 15 minutos (configurable en `.env`)
- Los puntos de lealtad se ganan automáticamente al completar una reserva
- Solo el superadmin puede gestionar cadenas (tabla `system_admins`)
