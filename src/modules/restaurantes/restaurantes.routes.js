const express = require("express");
const router = express.Router();
const controller = require("./restaurantes.controller");
const { requireAuth } = require("../auth/auth.middleware");

// Rutas públicas
router.get("/", controller.listar);
router.get("/:id", controller.obtener);

// Rutas protegidas
router.post("/", requireAuth, controller.crear);
router.put("/:id", requireAuth, controller.actualizar);
router.delete("/:id", requireAuth, controller.eliminar);

module.exports = router;
