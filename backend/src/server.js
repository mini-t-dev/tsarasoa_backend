const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const dotenv = require("dotenv");
const { sequelize } = require("./models");

// Load environment variables
dotenv.config();

// Configuration CORS avec gestion des environnements
const corsOption = {
  origin: function (origin, callback) {
    // Permettre les requêtes sans origine (applications mobiles, Postman, etc.)
    if (!origin) return callback(null, true);
    
    // Définir les origines autorisées selon l'environnement
    const allowedOrigins = process.env.NODE_ENV === "production" 
      ? [
          "https://tsarasoa-lodge.vercel.app",
          process.env.CORS_ORIGIN 
        ].filter(Boolean)
      : [
          "http://localhost:5173",
          "http://localhost:3000", 
          "http://127.0.0.1:5173",
          process.env.CORS_ORIGIN
        ].filter(Boolean);

    console.log(`🔍 Vérification CORS - Origin: ${origin}`);
    console.log(`📋 Origines autorisées:`, allowedOrigins);

    if (allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      console.log(`❌ Origine non autorisée: ${origin}`);
      callback(new Error(`Origin ${origin} not allowed by CORS policy`));
    }
  },
  credentials: true,
  methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS", "PATCH"],
  allowedHeaders: [
    "Content-Type", 
    "Authorization", 
    "X-Requested-With", 
    "Accept",
    "Origin"
  ],
  exposedHeaders: ["Content-Range", "X-Content-Range"],
  optionsSuccessStatus: 200,
  maxAge: 86400 // 24 heures
};

// Initialize Express app
const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(helmet({
  crossOriginResourcePolicy: { policy: "cross-origin" }
}));

// Utiliser la configuration CORS
app.use(cors(corsOption));

app.use(morgan("dev"));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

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
  res.json({ 
    message: "Bienvenue sur l'API de Tsarasoa Lodge",
    environment: process.env.NODE_ENV || "development",
    timestamp: new Date().toISOString()
  });
});

// Health check route
app.get("/health", (req, res) => {
  res.json({ 
    status: "OK", 
    uptime: process.uptime(),
    timestamp: new Date().toISOString()
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  const statusCode = err.statusCode || 500;
  
  // Log détaillé de l'erreur
  console.error(`❌ Erreur ${statusCode}:`, err.message);
  if (process.env.NODE_ENV === "development") {
    console.error("Stack trace:", err.stack);
  }
  
  res.status(statusCode).json({
    success: false,
    message: err.message,
    ...(process.env.NODE_ENV === "development" && { stack: err.stack })
  });
});

// 404 handler
app.use("*", (req, res) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.originalUrl} non trouvée`
  });
});

// Start server
const startServer = async () => {
  try {
    console.log(`🚀 Démarrage du serveur en mode ${process.env.NODE_ENV || "development"}`);
    
    // Gestion de la base de données selon l'environnement
    if (process.env.NODE_ENV === "development") {
      // Désactiver les contraintes de clé étrangère pour le développement
      await sequelize.query('SET FOREIGN_KEY_CHECKS = 0;');
      console.log("🔧 Contraintes de clé étrangère désactivées");
    }

    // Sync database
    await sequelize.sync({
      alter: process.env.NODE_ENV === "development", // alter en dev, pas en prod
      force: false // Ne jamais utiliser force: true en production
    });

    if (process.env.NODE_ENV === "development") {
      // Réactiver les contraintes de clé étrangère
      await sequelize.query('SET FOREIGN_KEY_CHECKS = 1;');
      console.log("🔧 Contraintes de clé étrangère réactivées");
    }

    console.log("✅ Base de données synchronisée avec succès");

    // Start the server
    app.listen(PORT, () => {
      console.log("🎉 Serveur prêt !");
      console.log(`🌍 Serveur accessible sur http://localhost:${PORT}`);
      console.log(`📱 API prête pour les applications web et mobile`);
      console.log("💡 Pour arrêter le serveur, appuyez sur Ctrl+C");
      
      // Afficher la configuration CORS active
      if (process.env.NODE_ENV === "development") {
        console.log("🔒 CORS configuré pour le développement");
        console.log("   - http://localhost:5173 (Vite)");
        console.log("   - http://localhost:3000 (React)");
      } else {
        console.log("🔒 CORS configuré pour la production");
        console.log("   - https://tsarasoa-lodge.vercel.app");
      }
    });
  } catch (error) {
    console.error("❌ Erreur lors du démarrage du serveur:", error);
    process.exit(1);
  }
};

// Gestion propre de l'arrêt du serveur
process.on('SIGTERM', async () => {
  console.log('🛑 Arrêt du serveur...');
  await sequelize.close();
  process.exit(0);
});

process.on('SIGINT', async () => {
  console.log('🛑 Arrêt du serveur...');
  await sequelize.close();
  process.exit(0);
});

startServer();