require("dotenv").config();

const app = require("./app");
const pool = require("./config/db");

const PORT = process.env.PORT || 3000;


async function startServer() {
  try {
    app.listen(PORT,"0.0.0.0", () => {
    console.log(`🚀 Servidor corriendo en: http://192.168.1.16:${PORT}`);
});

  } catch (error) {
    console.error("❌ Error al iniciar el servidor:", error);
    process.exit(1);
  }
}

startServer();
