const express = require("express");
const router = express.Router();
const controller = require("./clientes.controller");
const { requireAuth } = require("../auth/auth.middleware");

// todo el módulo protegido
router.use(requireAuth);

// perfil
router.get("/me", controller.getPerfil);
router.put("/me", controller.updatePerfil);

// direcciones
router.get("/direcciones", controller.listarDirecciones);
router.post("/direcciones", controller.crearDireccion);
router.patch("/direcciones/:id/principal", controller.marcarPrincipal);
router.delete("/direcciones/:id", controller.eliminarDireccion);

// puntos
router.get("/puntos", controller.obtenerPuntos);
router.get("/puntos/movimientos", controller.listarMovimientos);

// tags
router.get("/tags", controller.listarTags);
router.post("/tags", controller.agregarTag);
router.delete("/tags/:tag", controller.eliminarTag);

module.exports = router;
