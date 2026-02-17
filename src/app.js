const express = require("express");
const cors = require("cors");

require("dotenv").config();

const app = express();


// 🌍 MIDDLEWARES GLOBALES
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));


// 🩺 HEALTH CHECK
app.get("/health", (req, res) => {
  res.status(200).json({
    ok: true,
    message: "API funcionando correctamente"
  });
});

// 🔑 AUTH — Rutas públicas
const authRoutes = require("./modules/auth/auth.routes");
app.use("/api/auth", authRoutes);

// 👤 CLIENTES — Rutas protegidas por requireAuth a nivel de módulo
const clientesRoutes = require("./modules/clientes/clientes.routes");
app.use("/api/clientes", clientesRoutes);

// 📅 RESERVAS — Rutas de reservas
const reservasRoutes = require("./modules/reservas/reservas.routes");
app.use("/api/reservas", reservasRoutes);

// 🏢 CADENAS — Rutas solo superadmin
const cadenasRoutes = require("./modules/cadenas/cadenas.routes");
app.use("/api/cadenas", cadenasRoutes);

// 🍽️ RESTAURANTES
const restaurantesRoutes = require("./modules/restaurantes/restaurantes.routes");
app.use("/api/restaurantes", restaurantesRoutes);


// ❌ 404
app.use((req, res) => {
  res.status(404).json({
    ok: false,
    message: "Ruta no encontrada"
  });
});


// 💥 MANEJADOR GLOBAL DE ERRORES
app.use((err, req, res, next) => {
  console.error("❌ ERROR GLOBAL:", err);

  res.status(err.status || 500).json({
    ok: false,
    message: err.message || "Error interno del servidor"
  });
});


module.exports = app;
