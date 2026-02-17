# Sistema Multi-Tenant: Afiliación de Usuarios a Cadenas

## Arquitectura Actual

### 1. CLIENTES (Clientes/Frecuent Customers)

Los clientes se registran libremente y NO necesitan estar afiliados a una cadena para hacer reservas.

**Flujo:**
```
Cliente se registra → Puede hacer reservas en CUALQUIER restaurante
```

- El cliente indica `restaurante_id` al hacer la reserva
- Gana puntos de lealtad por cada reserva completada
- No requiere afiliación previa

### 2. PERSONAL Y ADMINISTRADORES (Staff/Admins)

El personal (cocineros, meseros, gerentes) SÍ deben estar afiliados a una cadena/restaurante específico.

**Flujo:**
```
Superadmin crea cadena → Admin crea restaurante → Admin asigna personal a cadena
```

La afiliación se hace mediante la tabla `usuarios_cadenas`:

| Campo | Descripción |
|-------|-------------|
| `usuario_id` | ID del usuario |
| `cadena_id` | ID de la cadena |
| `restaurante_id` | (Opcional) Restaurant específico |
| `rol_en_cadena` | admin_staff, gerente, cocina, mesero, caja |

---

## ¿Cómo funciona el Login?

### Para Clientes:
```javascript
// Login normal - el usuario puede ver sus reservas
POST /api/auth/login
{ "email": "cliente@test.com", "password": "..." }

// Response incluye:
{
  "access_token": "...",
  "user": {
    "id": 1,
    "email": "cliente@test.com",
    "rol": "Cliente",
    "cadena_id": null,  // No necesita cadena
    "restaurante_id": null
  }
}
```

### Para Personal Admin:
```javascript
// El usuario debe estar asignado a una cadena primero
// El superadmin debe hacer:
POST /api/cadenas/:cadenaId/admins
{ "usuarioId": 5 }

// Ahora el usuario puede login y verá su restaurante
{
  "access_token": "...",
  "user": {
    "id": 5,
    "email": "gerente@test.com",
    "rol": "Empleado",
    "cadena_id": 1,
    "restaurante_id": 3,
    "rol_en_cadena": "gerente"
  }
}
```

---

## Endpoints para Afiliar Personal

### 1. Asignar usuario a cadena (Superadmin)
```
POST /api/cadenas/:cadenaId/usuarios
Headers: Authorization: Bearer <token_superadmin>
Body:
{
  "usuarioId": 5,
  "restauranteId": 3,
  "rolEnCadena": "gerente"
}
```

### 2. Ver usuarios de una cadena (Admin de cadena)
```
GET /api/cadenas/:cadenaId/usuarios
```

### 3. Remover usuario de cadena
```
DELETE /api/cadenas/:cadenaId/usuarios/:usuarioId
```

---

## Tablas Involucradas

### `usuarios` (Tabla principal)
```sql
-- Usuarios del sistema (todos los tipos)
CREATE TABLE usuarios (
    id SERIAL PRIMARY KEY,
    rol_id INT REFERENCES roles(id),
    email VARCHAR(100) UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    nombre VARCHAR(100) NOT NULL,
    ...
);
```

### `usuarios_cadenas` (Afiliación staff-cadena)
```sql
-- Relaciona usuarios con cadenas/restaurantes
-- NOTA: El sistema actual usa columnas directas en usuarios:
-- usuarios.cadena_id y usuarios.restaurante_id

CREATE TABLE IF NOT EXISTS usuarios_cadenas (
    id SERIAL PRIMARY KEY,
    usuario_id INT REFERENCES usuarios(id),
    cadena_id INT REFERENCES cadenas(id),
    restaurante_id INT REFERENCES restaurantes(id),
    rol_en_cadena VARCHAR(50), -- admin_cadena, gerente, cocina, mesero, caja
    fecha_asignacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

---

## Ejemplo Completo de Flujo

### Paso 1: Superadmin crea cadena
```bash
# Login como superadmin
POST /api/auth/login
{ "email": "super@admin.com", "password": "super123" }

# Crear cadena
POST /api/cadenas
{ "nombre": "Cadena Peruana", "ruc": "20123456789" }
# Response: { "id": 1 }
```

### Paso 2: Admin crea restaurante
```bash
# (Aún como superadmin o admin de cadena)
POST /api/restaurantes
{ 
  "nombre": "Restaurante Central",
  "cadena_id": 1,
  "capacidad_maxima": 50
}
# Response: { "id": 1 }
```

### Paso 3: Afiliar usuario existente como gerente
```bash
# El superadmin asigna un usuario existente a una cadena
POST /api/cadenas/1/admins
{
  "usuarioId": 5
}
```

### Paso 4: El usuario puede hacer login y ver su restaurante
```bash
# Ahora el usuario 5 puede login
POST /api/auth/login
{ "email": "gerente@test.com", "password": "..." }

# El response incluirá:
{
  "user": {
    "id": 5,
    "cadena_id": 1,
    "restaurante_id": 1
  }
}
```

---

## Resumen: ¿Quién puede hacer qué?

| Usuario | Puede crear reservas | Puede gestionar cadena | Puede gestionar restaurante |
|---------|---------------------|----------------------|---------------------------|
| Cliente | ✅ En cualquier restaurante | ❌ | ❌ |
| Empleado | ✅ En su restaurante | ❌ | Ver solo |
| Gerente | ✅ En su restaurante | ❌ | ✅ |
| Admin Cadena | ✅ En su restaurante | ✅ | ✅ |
| Superadmin | ✅ En cualquier restaurante | ✅ Todas | ✅ Todos |

---

## Error Común: "No belongs to any restaurant"

Este error ocurre cuando un usuario con rol de staff intenta acceder a funcionalidades que requieren `restaurante_id`, pero NO está afiliado a ninguna cadena.

**Solución:**
1. Un superadmin debe asignarlo a una cadena usando:
   ```
   POST /api/cadenas/:cadenaId/usuarios
   ```
2. O el sistema debe crear usuarios staff directamente con la afiliación

**Para clientes este error NO ocurre** - pueden hacer reservas directamente sin estar afiliados.
