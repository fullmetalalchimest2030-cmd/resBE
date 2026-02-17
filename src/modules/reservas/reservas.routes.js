const express = require("express");
const router = express.Router();
const controller = require("./reservas.controller");
const { requireAuth } = require("../auth/auth.middleware");

// === RUTAS PÚBLICAS ===

// Obtener reserva por token
router.get("/token/:token", controller.getByToken);

// Obtener restaurantes disponibles
router.get("/restaurantes", controller.getRestaurantes);

// Obtener horarios de restaurante
router.get("/restaurantes/:restauranteId/horarios", controller.getHorariosRestaurante);

// === RUTAS PROTEGIDAS (USUARIO AUTENTICADO) ===
router.use(requireAuth);

// Mis reservas
router.get("/mis-reservas", controller.misReservas);
router.get("/mis-reservas/:id", controller.miReserva);

// Mis puntos de lealtad
router.get("/mis-puntos", controller.misPuntos);

// Crear reserva
router.post("/", controller.crear);

// Modificar mi reserva
router.put("/:id", controller.modificar);

// Cancelar mi reserva
router.delete("/:id", controller.cancelar);

// === RUTAS ADMIN ===
// Nota: En una implementación real, añadirías middleware de checkRole('Administrador')

// Listar todas las reservas
router.get("/", controller.listar);

// Obtener reserva por ID
router.get("/:id", controller.getById);

// Cambiar estado
router.patch("/:id/estado", controller.cambiarEstado);

// Modificar reserva (admin)
router.put("/:id/admin", controller.modificarAdmin);

// Cancelar reserva (admin)
router.delete("/:id/admin", controller.cancelarAdmin);

module.exports = router;
