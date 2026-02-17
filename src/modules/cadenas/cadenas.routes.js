const express = require("express");
const router = express.Router();
const controller = require("./cadenas.controller");
const { requireAuth } = require("../auth/auth.middleware");

// === RUTAS SOLO SUPERADMIN ===
// Todas requieren autenticación + ser superadmin

router.use(requireAuth);
router.use(controller.requireSuperAdmin);

// CRUD de Cadenas
router.get("/", controller.listar);                    // GET /api/cadenas
router.post("/", controller.crear);                     // POST /api/cadenas
router.get("/:id", controller.obtener);                // GET /api/cadenas/:id
router.delete("/:id", controller.eliminar);            // DELETE /api/cadenas/:id

// Gestión de admins de cadena
router.get("/:cadenaId/admins", controller.obtenerAdmins);     // GET /api/cadenas/:cadenaId/admins
router.post("/:cadenaId/admins", controller.asignarAdmin);     // POST /api/cadenas/:cadenaId/admins
router.delete("/:cadenaId/admins/:usuarioId", controller.removerAdmin); // DELETE /api/cadenas/:cadenaId/admins/:usuarioId

module.exports = router;
