# API Documentation - Restaurante App

Base URL: `http://<host>:3000/api`

---

## 🔑 Autenticación

### 1. Request Email Code
Solicita un código de verificación por email para registro.

| | |
|---|---|
| **Endpoint** | `POST /auth/request-email-code` |
| **Auth** | ❌ No requerida |
| **Body** | `{ "email": "usuario@ejemplo.com" }` |

**Responses:**
- `200` - Código enviado exitosamente
- `400` - Email requerido
- `409` - El email ya está registrado

---

### 2. Register
Registra un nuevo usuario en el sistema.

| | |
|---|---|
| **Endpoint** | `POST /auth/register` |
| **Auth** | ❌ No requerida |
| **Body** | ```json\n{\n  "email": "usuario@ejemplo.com",\n  "password": "contraseña123",\n  "nombre": "Juan",\n  "apellido": "Pérez",\n  "telefono": "+51999999999",\n  "dni": "12345678",\n  "codigo": "123456"\n}\n``` |

**Responses:**
- `201` - Registro exitoso
- `400` - Datos incompletos, código inválido o expirado
- `409` - El email ya está registrado

---

### 3. Login
Inicia sesión y devuelve tokens de acceso.

| | |
|---|---|
| **Endpoint** | `POST /auth/login` |
| **Auth** | ❌ No requerida |
| **Body** | `{ "email": "usuario@ejemplo.com", "password": "contraseña123" }` |

**Response `200`:**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "refreshToken": "eyJhbGciOiJIUzI1NiIs...",
  "tokenDispositivo": "a1b2c3d4e5f6...",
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
- `400` - Credenciales incompletas
- `401` - Credenciales inválidas
- `401` - Usuario inactivo

---

### 4. Refresh Token
Renueva el token de acceso usando el refresh token.

| | |
|---|---|
| **Endpoint** | `POST /auth/refresh-token` |
| **Auth** | ❌ No requerida |
| **Body** | `{ "refreshToken": "eyJhbGciOiJIUzI1NiIs..." }` |

**Response `200`:**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "refreshToken": "eyJhbGciOiJIUzI1NiIs...",
  "expiresIn": "15m",
  "expiresInMs": 900000
}
```

**Errores:**
- `400` - Refresh token requerido
- `401` - Refresh token inválido o expirado
- `401` - Sesión no encontrada o expirada
- `401` - Usuario inactivo

---

### 5. Logout
Cierra la sesión del usuario.

| | |
|---|---|
| **Endpoint** | `POST /auth/logout` |
| **Auth** | ✅ Requiere token (opcional para `allDevices`) |
| **Headers** | `Authorization: Bearer <access_token>` |

**Opciones del Body:**

*Cerrar sesión actual:*
```json
{
  "refreshToken": "eyJhbGciOiJIUzI1NiIs..."
}
```

*Cerrar todas las sesiones:*
```json
{
  "allDevices": true
}
```

**Response `200`:**
```json
{
  "message": "Sesión cerrada correctamente"
}
```
ó
```json
{
  "message": "Sesiones cerradas en todos los dispositivos"
}
```

---

## 👤 Cliente (Rutas Protegidas)

Todas las rutas de cliente requieren el header:
```
Authorization: Bearer <access_token>
```

### 6. Get Perfil
Obtiene el perfil del cliente logueado.

| | |
|---|---|
| **Endpoint** | `GET /clientes/me` |
| **Auth** | ✅ Requiere token |

**Response `200`:**
```json
{
  "id": 1,
  "usuario_id": 1,
  "fecha_nacimiento": "1990-01-15",
  "preferencias_alergicas": "Ninguna",
  "canal_preferido": "whatsapp",
  "puntos_lealtad": 150
}
```

---

### 7. Update Perfil
Actualiza el perfil del cliente.

| | |
|---|---|
| **Endpoint** | `PUT /clientes/me` |
| **Auth** | ✅ Requiere token |
| **Body** | ```json\n{\n  "fecha_nacimiento": "1990-01-15",\n  "preferencias_alergicas": "Gluten",\n  "canal_preferido": "whatsapp"\n}\n``` |

---

### 8. Listar Direcciones
Lista todas las direcciones del cliente.

| | |
|---|---|
| **Endpoint** | `GET /clientes/direcciones` |
| **Auth** | ✅ Requiere token |

**Response `200`:**
```json
[
  {
    "id": 1,
    "usuario_id": 1,
    "etiqueta": "Casa",
    "direccion_completa": "Av. Principal 123",
    "coordenadas_latitud": -12.0464,
    "coordenadas_longitud": -77.0428,
    "es_principal": true,
    "creado_at": "2024-01-01T00:00:00Z"
  }
]
```

---

### 9. Crear Dirección
Agrega una nueva dirección.

| | |
|---|---|
| **Endpoint** | `POST /clientes/direcciones` |
| **Auth** | ✅ Requiere token |
| **Body** | ```json\n{\n  "etiqueta": "Oficina",\n  "direccion_completa": "Av. Secundaria 456",\n  "coordenadas_latitud": -12.0555,\n  "coordenadas_longitud": -77.0555\n}\n``` |

---

### 10. Marcar Dirección Principal
Marca una dirección como principal.

| | |
|---|---|
| **Endpoint** | `PATCH /clientes/direcciones/:id/principal` |
| **Auth** | ✅ Requiere token |

`:id` - ID de la dirección

---

### 11. Eliminar Dirección
Elimina una dirección del cliente.

| | |
|---|---|
| **Endpoint** | `DELETE /clientes/direcciones/:id` |
| **Auth** | ✅ Requiere token |

`:id` - ID de la dirección

---

### 12. Obtener Puntos
Obtiene los puntos de lealtad del cliente.

| | |
|---|---|
| **Endpoint** | `GET /clientes/puntos` |
| **Auth** | ✅ Requiere token |

**Response `200`:**
```json
{
  "puntos_lealtad": 150
}
```

---

### 13. Listar Movimientos de Puntos
Historial de movimientos de puntos.

| | |
|---|---|
| **Endpoint** | `GET /clientes/puntos/movimientos` |
| **Auth** | ✅ Requiere token |

**Response `200`:**
```json
[
  {
    "id": 1,
    "usuario_id": 1,
    "tipo": "acreditacion",
    "puntos": 50,
    "descripcion": "Compra realizada",
    "creado_at": "2024-01-15T10:30:00Z"
  }
]
```

---

### 14. Listar Tags
Lista las etiquetas/tags del cliente.

| | |
|---|---|
| **Endpoint** | `GET /clientes/tags` |
| **Auth** | ✅ Requiere token |

**Response `200`:**
```json
[
  { "tag": "vegetariano" },
  { "tag": "frecuente" }
]
```

---

### 15. Agregar Tag
Agrega una etiqueta al cliente.

| | |
|---|---|
| **Endpoint** | `POST /clientes/tags` |
| **Auth** | ✅ Requiere token |
| **Body** | `{ "tag": "nuevo_tag" }` |

---

### 16. Eliminar Tag
Elimina una etiqueta del cliente.

| | |
|---|---|
| **Endpoint** | `DELETE /clientes/tags/:tag` |
| **Auth** | ✅ Requiere token |

`:tag` - Nombre del tag a eliminar

---

## 🌍 Health Check

### 17. Health
Verifica que la API esté funcionando.

| | |
|---|---|
| **Endpoint** | `GET /health` |
| **Auth** | ❌ No requerida |

**Response `200`:**
```json
{
  "ok": true,
  "message": "API funcionando correctamente"
}
```

---

## 📝 Códigos de Error Comunes

| Código | Descripción |
|--------|-------------|
| `400` | Solicitud incorrecta (datos inválidos o incompletos) |
| `401` | No autorizado (token inválido o expirado) |
| `404` | Recurso no encontrado |
| `409` | Conflicto (email ya existe) |
| `500` | Error interno del servidor |

---

## 🔐 Flujo de Autenticación Recomendado

```
1. Registro:
   POST /auth/request-email-code → { email }
   POST /auth/register → { email, password, nombre, dni, codigo }

2. Login:
   POST /auth/login → { email, password }
   → Recibes: token, refreshToken, tokenDispositivo

3. Solicitudes protegidas:
   Header: Authorization: Bearer <token>

4. Token expirado:
   POST /auth/refresh-token → { refreshToken }
   → Recibes: nuevo token, nuevo refreshToken

5. Logout:
   POST /auth/logout → { refreshToken }
   ó POST /auth/logout → { allDevices: true }
```

---

## ⏱️ Tiempos de Expiración

| Token | Expiración |
|-------|-------------|
| Access Token | 15 minutos |
| Refresh Token | 7 días |
| Código Email | 10 minutos |
