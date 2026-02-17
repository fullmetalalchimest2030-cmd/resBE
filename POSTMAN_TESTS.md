# Guía de Pruebas Postman - Sistema de Reservas

## Flujo de Pruebas - Orden Correcto

### 1. AUTENTICACIÓN

#### 1.1 Login como Superadmin (o administrador existente)
```
POST /api/auth/login
Body:
{
  "email": "admin@test.com",
  "password": "password123"
}
```
**Response:** Token de acceso que usarás en los headers de las siguientes peticiones.

> ⚠️ **IMPORTANTE:** Copia el `access_token` y úsalo en el header `Authorization: Bearer <token>` para todas las peticiones siguientes.

---

### 2. GESTIÓN DE CADENAS (Solo Superadmin)

#### 2.1 Crear una Cadena
```
POST /api/cadenas
Headers: Authorization: Bearer <token>
Body:
{
  "nombre": "Cadena Peruana SAC",
  "ruc": "20123456789",
  "direccion": "Av. Principal 123, Lima",
  "telefono": "012345678",
  "email": "contacto@cadena-peruana.com"
}
```
**Response:** `{ "id": 1, "nombre": "Cadena Peruana SAC", ... }`

---

### 3. GESTIÓN DE RESTAURANTES

#### 3.1 Crear un Restaurante (asociado a la cadena)
```
POST /api/restaurantes
Headers: Authorization: Bearer <token>
Body:
{
  "nombre": "Restaurante Central",
  "direccion": "Calle Gourmet 456, Lima",
  "telefono": "012345679",
  "email": "central@restaurante.com",
  "cadena_id": 1,
  "capacidad_maxima": 50,
  "hora_apertura": "11:00",
  "hora_cierre": "23:00"
}
```
**Response:** `{ "id": 1, "nombre": "Restaurante Central", "cadena_id": 1, ... }`

> ⚠️ **IMPORTANTE:** Anota el `id` del restaurante (ej: 1) - lo necesitarás para las reservas.

---

### 4. GESTIÓN DE MESAS

#### 4.1 Crear Mesas para el Restaurante
```
POST /api/mesas
Headers: Authorization: Bearer <token>
Body:
{
  "restaurante_id": 1,
  "capacidad": 4,
  "numero_mesa": "Mesa-01",
  "estado": "disponible"
}
```
**Response:** `{ "id": 1, "numero_mesa": "Mesa-01", ... }`

---

### 5. REGISTRO DE CLIENTES

#### 5.1 Registrar un Cliente
```
POST /api/clientes/register
Body:
{
  "email": "cliente@test.com",
  "password": "password123",
  "nombre": "Juan",
  "apellido": "Perez",
  "telefono": "999888777",
  "dni": "12345678"
}
```
**Response:** `{ "id": 1, "email": "cliente@test.com", ... }`

#### 5.2 Login como Cliente
```
POST /api/auth/login
Body:
{
  "email": "cliente@test.com",
  "password": "password123"
}
```
**Response:** Token para el cliente.

---

### 6. RESERVAS

#### 6.1 Crear una Reserva
```
POST /api/reservas
Headers: Authorization: Bearer <token>
Body:
{
  "restaurante_id": 1,
  "fecha": "2026-03-15",
  "hora": "19:00",
  "numero_personas": 4,
  "nombre_cliente": "Juan Perez",
  "telefono": "999888777",
  "observaciones": "Cumpleaños"
}
```
**Response:** `{ "id": 1, "token": "abc123...", "estado": "confirmada", ... }`

> ⚠️ **NOTA:** La fecha debe ser:
> - En el futuro (año actual o siguiente)
> - Mínimo 2 horas de anticipación
> - El restaurante debe estar abierto

#### 6.2 Ver mis Reservas (Cliente)
```
GET /api/reservas/mis-reservas
Headers: Authorization: Bearer <token>
```

#### 6.3 Listar Todas las Reservas (Admin/Gerente)
```
GET /api/reservas?restaurante_id=1
Headers: Authorization: Bearer <token>
```

#### 6.4 Cambiar Estado de Reserva
```
PATCH /api/reservas/1/estado
Headers: Authorization: Bearer <token>
Body:
{
  "estado": "completada"
}
```

---

## Códigos de Estado de Reserva

| Estado | Descripción |
|--------|-------------|
| `pendiente` | Esperando confirmación |
| `confirmada` | Confirmada por el restaurante |
| `cancelada` | Cancelada por el cliente o restaurante |
| `completada` | Reserva finalizada (genera puntos de lealtad) |
| `no_show` | Cliente no se presentó |

---

## Errores Comunes

### "No belongs to any restaurant"
→ El usuario no está asociado a ningún restaurante. Asegúrate de que el admin tenga `restaurante_id` asignado en `usuarios_cadenas`.

### "Restaurante no encontrado"
→ El `restaurante_id` no existe. Verifica que hayas creado el restaurante primero.

### "El restaurante no está abierto en ese horario"
→ La hora solicitada está fuera del horario de atención del restaurante.

### "No hay mesas disponibles"
→ No hay mesas con capacidad suficiente para el número de personas.

---

## Datos de Prueba Incluidos en DATABASE_INIT.sql

El script incluye datos de prueba:

| Tipo | Email | Password |
|------|-------|----------|
| Superadmin | `superadmin@test.com` | `super123` |
| Admin Cadena | `admin@test.com` | `password123` |
| Cliente | `cliente@test.com` | `password123` |

**Nota:** Si los datos de prueba no funcionan, significa que no ejecutaste el script. Ejecuta:
```sql
\i DATABASE_INIT.sql
```

---

## Ejemplo Completo de Flujo

```bash
# 1. Login como admin
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@test.com","password":"password123"}'

# Guardar token...
TOKEN="eyJhbGciOiJIUzI1NiIs..."

# 2. Crear cadena
curl -X POST http://localhost:3000/api/cadenas \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"nombre":"Mi Cadena","ruc":"20123456789","direccion":"Lima","telefono":"012345678"}'

# 3. Crear restaurante (usar id de cadena = 1)
curl -X POST http://localhost:3000/api/restaurantes \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"nombre":"Restaurante 1","cadena_id":1,"direccion":"Lima","capacidad_maxima":50}'

# 4. Hacer reserva (usar id de restaurante = 1)
curl -X POST http://localhost:3000/api/reservas \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"restaurante_id":1,"fecha":"2026-03-20","hora":"19:00","numero_personas":4}'
```
