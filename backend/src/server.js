const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const dotenv = require("dotenv");
const { sequelize } = require("./models");

// Load environment variables
dotenv.config();
// const corsOption = {
//   origin: function (origin, callback) {
//     if (!origin) return callback(null, true);
//     const allowedOrigins = [
//       "https://tsarasoa-lodge.vercel.app",
//       "http://localhost:5173",
//     ];
//     if (allowedOrigins.indexOf(origin) !== -1) {
//       callback(null, true);
//     } else {
//       callback(new Error("Not allowed by cors"));
//     }
//   },
//   credentials: true,
//   optionsSuccessStatus: 200,
// };
// Initialize Express app
const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(helmet());
app.use(
  cors({
    origin: process.env.NODE_ENV === "development"
      ? true  // Autoriser toutes les origines en développement
      : [
          "*"
        ].filter(Boolean),
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS", "PATCH"],
    allowedHeaders: ["Content-Type", "Authorization", "X-Requested-With", "Accept"],
    exposedHeaders: ["Content-Range", "X-Content-Range"],
    maxAge: 86400 // 24 heures
  })
);
app.use(morgan("dev"));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use("/api/auth", require("./routes/auth.routes"));
app.use("/api/utilisateurs", require("./routes/utilisateurs.routes"));
app.use("/api/chambres", require("./routes/chambres.routes"));
app.use("/api/clients", require("./routes/clients.routes"));
app.use("/api/reservations", require("./routes/reservations.routes"));
app.use("/api/prestations", require("./routes/prestations.routes"));
app.use("/api/cuisine", require("./routes/cuisine.routes"));
app.use("/api/chantier", require("./routes/chantier.routes"));
app.use("/api/buanderie", require("./routes/buanderie.routes"));
app.use("/api/rh", require("./routes/rh.routes"));
app.use("/api/comptabilite", require("./routes/comptabilite.routes"));
app.use("/api/transaction", require("./routes/transaction.routes"));
app.use("/api/budget", require("./routes/budget.routes"));
app.use("/api/dashboard", require("./routes/dashboard.route"));
app.use("/api/calendrier", require("./routes/calendrier.routes"));

// Root route
app.get("/", (req, res) => {
  res.json({ message: "Bienvenue sur l'API de Tsarasoa Lodge" });
});

// Error handling middleware
app.use((err, req, res, next) => {
  const statusCode = err.statusCode || 500;
  console.error(err.message, err.stack);
  res.status(statusCode).json({
    message: err.message,
    stack: process.env.NODE_ENV === "production" ? "🥞" : err.stack,
  });
});

// Start server
const startServer = async () => {
  try {
    // Désactiver les contraintes de clé étrangère pour permettre la recréation
    if (process.env.NODE_ENV === "development") {
      await sequelize.query('SET FOREIGN_KEY_CHECKS = 0;');
    }

    // Sync database - force: true pour recréer toutes les tables
    await sequelize.sync({
    
      alter: false,
    });

    // Réactiver les contraintes de clé étrangère
    if (process.env.NODE_ENV === "development") {
      await sequelize.query('SET FOREIGN_KEY_CHECKS = 1;');
    }

    console.log("✅ Base de données synchronisée avec succès");

    // Start the server
    app.listen(PORT, () => {
      console.log("🎉 Serveur prêt !");
      console.log("💡 Pour arrêter le serveur, appuyez sur Ctrl+C");
    });
  } catch (error) {
    console.error("❌ Erreur lors du démarrage du serveur:", error);
    process.exit(1);
  }
};

startServer();
