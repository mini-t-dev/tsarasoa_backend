const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const dotenv = require("dotenv");
const { sequelize } = require("./models");
const db = require("./models");
const path = require("path");

const http = require("http");
const { init } = require("./config/socket");
// Load environment variables
dotenv.config();

// Configuration CORS avec gestion des environnements
// Configuration CORS avec gestion des environnements
const corsOption = {
  origin: function (origin, callback) {
    // Permettre les requêtes sans origine (applications mobiles, Postman, etc.)
    if (!origin) return callback(null, true);

    // Fonction pour splitter les origines depuis les variables d'environnement
    const parseOrigins = (originsString) => {
      if (!originsString) return [];
      return originsString.split(',').map(s => s.trim()).filter(Boolean);
    };

    // Définir les origines autorisées selon l'environnement
    const baseOrigins = 
      process.env.NODE_ENV === "production"
        ? [
            "https://tsarasoa-lodge.vercel.app",
            "https://tsarasoa.vercel.app", 
            "https://tsarasoa.com",
            "https://admin.tsarasoa.com",
            "https://www.tsarasoa.com",
            "https://www.admin.tsarasoa.com",
            "capacitor://localhost",
            "https://localhost",
            "http://localhost",
            "http://localhost:5173",
            "https://script.google.com"
          ]
        : [
            "http://localhost:5173",
            "http://localhost:5174",
            "http://localhost:8080", 
            "http://localhost:8082",
            "http://localhost:3000",
            "http://127.0.0.1:5173",
            "capacitor://localhost",
            "https://localhost",
            "http://localhost"
          ];

    // Ajouter les origines depuis les variables d'environnement (correctement parsées)
    const envOrigins = parseOrigins(process.env.CORS_ORIGIN);
    const allowedOrigins = [...new Set([...baseOrigins, ...envOrigins])]; // Éviter les doublons

    console.log(`🔍 Vérification CORS - Origin: ${origin}`);
    console.log(`📋 Origines autorisées:`, allowedOrigins);

    if (allowedOrigins.includes(origin)) {
      console.log(`✅ Origine ACCEPTÉE: ${origin}`);
      callback(null, true);
    } else {
      console.log(`❌ Origine REJETÉE: ${origin}`);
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
    "Origin",
  ],
  exposedHeaders: ["Content-Range", "X-Content-Range"],
  optionsSuccessStatus: 200,
  maxAge: 86400,
};

// Initialize Express app
const app = express();
const server = http.createServer(app);
const io = init(server); // initialise et garde l'instance partagée
const PORT = process.env.PORT || 5000;

// Middleware
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" },
  })
);

// Utiliser la configuration CORS//
app.use(cors(corsOption));

app.use(morgan("dev"));
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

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
app.use("/api/module", require("./routes/module.routes"));
app.use("/api/dashboard", require("./routes/dashboard.route"));
app.use("/api/calendrier", require("./routes/calendrier.routes"));
app.use("/api/bar", require("./routes/bar.route"));
app.use("/api/commentaire", require("./routes/commentaire.routes"));
app.use("/api/backup", require("./routes/backup.routes"));

app.use("/uploads", express.static(path.join(__dirname, "../uploads")));

// Root route
app.get("/", (req, res) => {
  res.json({
    message: "Bienvenue sur l'API de Tsarasoa Lodge",
    environment: process.env.NODE_ENV || "development",
    timestamp: new Date().toISOString(),
  });
});

// Health check route
app.get("/health", (req, res) => {
  res.json({
    status: "OK",
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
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
    ...(process.env.NODE_ENV === "development" && { stack: err.stack }),
  });
});

// 404 handler
app.use("*", (req, res) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.originalUrl} non trouvée`,
  });
});

// Start server
const startServer = async () => {
  try {
    // config/defaultModules.js
    // config/defaultModules.js
    const now = new Date();
    const currentYear = now.getFullYear();
    const currentMonth = now.getMonth() + 1; // getMonth() retourne 0–11
    const defaultModules = [
      {
        annee: currentYear,
        mois: currentMonth,
        montant: 100000,
        name: "R.H",
        description: "Aucune description",
      },
      {
        annee: currentYear,
        mois: currentMonth,
        montant: 100000,
        name: "Chantier",
        description: "Aucune description",
      },
      {
        annee: currentYear,
        mois: currentMonth,
        montant: 100000,
        name: "Booking",
        description: "Aucune description",
      },
      {
        annee: currentYear,
        mois: currentMonth,
        montant: 100000,
        name: "Cuisine",
        description: "Aucune description",
      },
      {
        annee: currentYear,
        mois: currentMonth,
        montant: 0,
        name: "Autres",
        description: "Aucune description",
      },
    ];
    async function seedModules() {
      try {
        const count = await db.module.count();
        if (count === 0) {
          await db.module.bulkCreate(defaultModules);
          console.log("✅ Données par défaut insérées dans la table `modules`");
        } else {
          console.log("ℹ️ Table `modules` déjà remplie, aucun seed nécessaire");
        }
      } catch (error) {
        console.error("❌ Erreur lors du seed des modules:", error);
      }
    }

    console.log(
      `🚀 Démarrage du serveur en mode ${process.env.NODE_ENV || "development"}`
    );

    // Test de connexion à la base de données
    await sequelize.authenticate();
    console.log("🔗 Connexion à la base de données établie avec succès");

    // Gestion de la base de données selon l'environnement
    if (process.env.NODE_ENV === "development") {
      try {
        // Désactiver les contraintes de clé étrangère pour le développement
        await sequelize.query("SET FOREIGN_KEY_CHECKS = 0;");
        console.log("🔧 Contraintes de clé étrangère désactivées");
      } catch (error) {
        console.log(
          "⚠️ Impossible de désactiver les contraintes FK (normal si pas MySQL)"
        );
      }
    }

    // Sync database
    const enableAlter =
      process.env.SEQUELIZE_ALTER === "true" ||
      process.env.NODE_ENV === "development";
    console.log(
      `🔄 Synchronisation de la base de données... (alter=${enableAlter ? "ON" : "OFF"}, force=false)`
    );
    await sequelize.sync({
      alter: enableAlter, // Active la mise à jour automatique du schéma en dev ou si SEQUELIZE_ALTER=true
      force: false,
    });

    // Assurer que reservations.chambre_id est nullable et FK en ON DELETE SET NULL
    async function ensureReservationChambreNullable() {
      try {
        console.log(
          "🔧 Vérification/ajustement de reservations.chambre_id NULL + FK SET NULL"
        );
        await sequelize.query("SET FOREIGN_KEY_CHECKS = 0;");
        await sequelize.query(
          "ALTER TABLE `reservations` MODIFY `chambre_id` INT NULL;"
        );
        // Tenter de supprimer la contrainte si elle existe
        try {
          await sequelize.query(
            "ALTER TABLE `reservations` DROP FOREIGN KEY `reservations_ibfk_66`;"
          );
        } catch (dropErr) {
          console.log(
            "ℹ️ Aucune contrainte reservations_ibfk_66 à supprimer (ok)"
          );
        }
        await sequelize.query(
          "ALTER TABLE `reservations` ADD CONSTRAINT `reservations_ibfk_66` FOREIGN KEY (`chambre_id`) REFERENCES `chambres`(`id`) ON UPDATE CASCADE ON DELETE SET NULL;"
        );
        await sequelize.query("SET FOREIGN_KEY_CHECKS = 1;");
        console.log(
          "✅ Schema ajusté: chambre_id est NULLABLE et FK en SET NULL"
        );
      } catch (schemaErr) {
        console.error(
          "⚠️ Impossible d'ajuster le schéma automatiquement:",
          schemaErr?.message || schemaErr
        );
        try {
          await sequelize.query("SET FOREIGN_KEY_CHECKS = 1;");
        } catch {}
      }
    }

    await ensureReservationChambreNullable();

    if (process.env.NODE_ENV === "development") {
      try {
        // Réactiver les contraintes de clé étrangère
        await sequelize.query("SET FOREIGN_KEY_CHECKS = 1;");
        console.log("🔧 Contraintes de clé étrangère réactivées");
      } catch (error) {
        console.log(
          "⚠️ Impossible de réactiver les contraintes FK (normal si pas MySQL)"
        );
      }
    }
    seedModules();

    console.log("✅ Base de données synchronisée avec succès");

    // Start the server
    server.listen(PORT, "0.0.0.0", () => {
      console.log("🎉 Serveur prêt !");
      console.log(`🌍 Serveur accessible sur http://localhost:${PORT}`);
      console.log(`📱 API prête pour les applications web et mobile`);
      console.log("💡 Pour arrêter le serveur, appuyez sur Ctrl+C");

      // Afficher la configuration CORS active
      if (process.env.NODE_ENV === "development") {
        console.log("🔒 CORS configuré pour le développement");
        console.log("   - http://localhost:5173 (Vite)");
        console.log("   - http://127.0.0.1:5173");
      } else {
        console.log("🔒 CORS configuré pour la production");
        console.log("   - https://tsarasoa-lodge.vercel.app");
      }

      console.log("📊 Variables d'environnement:");
      console.log(`   - NODE_ENV: ${process.env.NODE_ENV || "development"}`);
      console.log(`   - PORT: ${PORT}`);
      console.log(
        `   - CORS_ORIGIN: ${process.env.CORS_ORIGIN || "non défini"}`
      );
    });

    // Gestion propre de l'arrêt du serveur
    const gracefulShutdown = async (signal) => {
      console.log(`\n🛑 Signal ${signal} reçu. Arrêt du serveur...`);

      server.close(async () => {
        console.log("📡 Serveur HTTP fermé");

        try {
          await sequelize.close();
          console.log("🗄️ Connexion base de données fermée");
          console.log("✅ Arrêt propre du serveur terminé");
          process.exit(0);
        } catch (error) {
          console.error("❌ Erreur lors de la fermeture:", error);
          process.exit(1);
        }
      });

      // Force l'arrêt après 10 secondes
      setTimeout(() => {
        console.log("⏰ Timeout: Arrêt forcé du serveur");
        process.exit(1);
      }, 10000);
    };

    // Gestion des signaux d'arrêt
    process.removeAllListeners("SIGTERM");
    process.removeAllListeners("SIGINT");

    process.on("SIGTERM", () => gracefulShutdown("SIGTERM"));
    process.on("SIGINT", () => gracefulShutdown("SIGINT"));
  } catch (error) {
    console.error("❌ Erreur lors du démarrage du serveur:", error);
    console.error("Stack:", error.stack);
    process.exit(1);
  }
};

startServer();
