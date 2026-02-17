# Módulo Reservas - Documentación de Pruebas

## Endpoints del Módulo Reservas

### Rutas Públicas

#### 1. GET /api/reservas/restaurantes
Obtiene la lista de restaurantes disponibles.

**Respuesta esperada:**
```json
[
  {
    "id": 1,
    "nombre": "Restaurante Ejemplo",
    "direccion": "Av. Principal 123",
    "telefono": "123-456-789"
  }
]
```

#### 2. GET /api/reservas/restaurantes/:restauranteId/horarios
Obtiene los horarios de atención de un restaurante.

**Respuesta esperada:**
```json
[
  {
    "id": 1,
    "restaurante_id": 1,
    "dia_semana": 1,
    "hora_apertura": "12:00:00",
    "hora_cierre": "22:00:00"
  }
]
```

#### 3. GET /api/reservas/token/:token
Obtiene una reserva específica por token.

---

### Rutas Protegidas (Requiere Autenticación)

#### 4. POST /api/reservas
Crea una nueva reserva.

**Cuerpo de la petición:**
```json
{
  "restauranteId": 1,
  "mesaId": 1,
  "fecha": "2026-03-01",
  "personas": 4,
  "horaInicio": "19:00",
  "horaFinal": "21:00"
}
```

**Validaciones:**
- No se puede reservar en años pasados
- Debe reservar con al menos 2 horas de anticipación
- Máximo 20 personas por reserva
- La hora final debe ser mayor a la hora de inicio

#### 5. GET /api/reservas/mis-reservas
Lista las reservas del usuario autenticado.

**Parámetros opcionales:**
- `estado`: filtrar por estado (pendiente, confirmada, cancelada, completada)
- `fechaDesde`: fecha inicial
- `fechaHasta`: fecha final

#### 6. GET /api/reservas/mis-reservas/:id
Obtiene una reserva específica del usuario.

#### 7. GET /api/reservas/mis-puntos
Obtiene los puntos de lealtad del usuario.

**Respuesta esperada:**
```json
{
  "puntosLealtad": 150
}
```

#### 8. PUT /api/reservas/:id
Modifica una reserva (solo pendientes).

#### 9. DELETE /api/reservas/:id
Cancela una reserva.

---

### Rutas de Administrador

#### 10. GET /api/reservas
Lista todas las reservas (admin).

**Parámetros opcionales:**
- `estado`: filtrar por estado
- `fecha`: filtrar por fecha específica
- `restauranteId`: filtrar por restaurante

#### 11. GET /api/reservas/:id
Obtiene una reserva por ID (admin).

#### 12. PATCH /api/reservas/:id/estado
Cambia el estado de una reserva.

**Cuerpo de la petición:**
```json
{
  "estado": "completada",
  "notas": "Notas opcionales"
}
```

**Estados válidos:**
- `pendiente` → `confirmada`, `cancelada`
- `confirmada` → `completada`, `cancelada`, `no_show`

**Nota:** Al cambiar a `completada`, se agregan puntos de lealtad automáticamente (10 puntos por persona).

---

## Casos de Prueba

### ✅ Crear Reserva Exitosa
```bash
curl -X POST http://localhost:3000/api/reservas \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <TOKEN>" \
  -d '{
    "restauranteId": 1,
    "mesaId": 1,
    "fecha": "2026-03-15",
    "personas": 4,
    "horaInicio": "19:00",
    "horaFinal": "21:00"
  }'
```

### ❌ Error: Año Pasado
```bash
# Debe retornar 400 - "Fecha inválida o pasada"
```

### ❌ Error: Sin Anticipación
```bash
# Debe retornar 400 - "Debe reservar con al menos 2 horas de anticipación"
```

### ❌ Error: Demasiadas Personas
```bash
# Debe retornar 400 - "Máximo 20 personas por reserva"
```

### ✅ Completar Reserva (Con Puntos)
```bash
curl -X PATCH http://localhost:3000/api/reservas/1/estado \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <TOKEN_ADMIN>" \
  -d '{
    "estado": "completada"
  }'
```
**Resultado:** Se agregan 10 puntos por persona a `perfil_cliente` y se registra en `movimientos_puntos`.

---

## Tablas Involucradas

- `reservas` - Reservas principales
- `restaurantes` - Catálogo de restaurantes
- `mesas` - Mesas por restaurante
- `perfiles_clientes` - Puntos de lealtad
- `movimientos_puntos` - Historial de puntos
- `horarios_restaurante` - Horarios de atención
