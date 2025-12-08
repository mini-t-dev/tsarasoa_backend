const { Sequelize } = require("sequelize");
const dbConfig = require("../config/db.config.js");

// Create Sequelize instance
const sequelize = new Sequelize(dbConfig.DB, dbConfig.USER, dbConfig.PASSWORD, {
  host: dbConfig.HOST,
  dialect: dbConfig.dialect,
  port: dbConfig.PORT,
  operatorsAliases: 0,
  pool: dbConfig.pool,
  logging: dbConfig.logging,
});

// Initialize models object
const db = {};

db.Sequelize = Sequelize;
db.sequelize = sequelize;

// Import models
db.utilisateurs = require("./utilisateur.model.js")(sequelize, Sequelize);
db.chambres = require("./chambre.model.js")(sequelize, Sequelize);
db.reservation_chambres = require("./reservationChambre.model.js")(
  sequelize,
  Sequelize
);
db.clients = require("./client.model.js")(sequelize, Sequelize);
db.reservations = require("./reservation.model.js")(sequelize, Sequelize);
db.prestations = require("./prestation.model.js")(sequelize, Sequelize);
db.ingredients = require("./ingredient.model.js")(sequelize, Sequelize);
db.mouvementsStock = require("./mouvement-stock.model.js")(
  sequelize,
  Sequelize
);
db.demandesStock = require("./demande-stock.model.js")(sequelize, Sequelize);
db.projetsChantier = require("./projet-chantier.model.js")(
  sequelize,
  Sequelize
);
db.projectMaterial = require("./projet-chantier-material.model.js")(
  sequelize,
  Sequelize
);
db.materiaux = require("./materiau.model.js")(sequelize, Sequelize);
db.materiauMouvemant = require("./materiau-mouvement-stock.model.js")(
  sequelize,
  Sequelize
);
// db.consommationChantier = require('./consommation-chantier.model.js')(sequelize, Sequelize);
db.outillages = require("./outillage.model.js")(sequelize, Sequelize);
db.buanderie = require("./buanderie.model.js")(sequelize, Sequelize);
db.employes = require("./employe.model.js")(sequelize, Sequelize);
db.pointages = require("./pointage.model.js")(sequelize, Sequelize);
db.conges = require("./conge.model.js")(sequelize, Sequelize);
db.avances = require("./avance.model.js")(sequelize, Sequelize);
db.bulletinsPaie = require("./bulletin-paie.model.js")(sequelize, Sequelize);
db.factures = require("./facture.model.js")(sequelize, Sequelize);
db.transaction = require("./transaction.model.js")(sequelize, Sequelize);
db.journalComptable = require("./journal-comptable.model.js")(
  sequelize,
  Sequelize
);
db.recipe = require("./recipe.model.js")(sequelize, Sequelize);
db.recipeIngredient = require("./recipe-ingredient.js")(sequelize, Sequelize);
db.SupplyPlan = require("./supply-plan.model.js")(sequelize, Sequelize);
db.SupplyPlanItem = require("./supply-plan-item.model.js")(
  sequelize,
  Sequelize
);
db.Tool = require("./tools.model.js")(sequelize, Sequelize);
db.MaintenanceRecord = require("./tools-maintenantce.model.js")(
  sequelize,
  Sequelize
);

// Saison tarifs par chambre
db.ChambreTarif = require("./chambre-tarif.model.js")(sequelize, Sequelize);

db.module = require("./module.model.js")(sequelize, Sequelize);
db.restriction = require("./restriction.model.js")(sequelize, Sequelize);

db.Activite = require("./activite.model.js")(sequelize, Sequelize);
db.TypeActivite = require("./typeActivite.model.js")(sequelize, Sequelize);
db.ReservationActivite = require("./reservationActivite.model.js")(
  sequelize,
  Sequelize
);
db.Calendrier = require("./calendrier.model.js")(sequelize, Sequelize);
db.BarStock = require("./bar-stock.model.js")(sequelize, Sequelize);
db.BarStockMouvement = require("./bar-stock-mouvement.model.js")(
  sequelize,
  Sequelize
);
db.bar_supply_plan = require("./bar-supply-plan.model.js")(
  sequelize,
  Sequelize
);
db.bar_supply_plan_item = require("./bar-supply-plan-Item.model.js")(
  sequelize,
  Sequelize
);

db.bar_supply_request = require("./bar-supply-request.model.js")(
  sequelize,
  Sequelize
);

db.Notification = require("./notification.model.js")(sequelize, Sequelize);

// Associations
db.chambres.hasMany(db.ChambreTarif, {
  foreignKey: "chambre_id",
  as: "tarifs",
  onDelete: "CASCADE",
});
db.ChambreTarif.belongsTo(db.chambres, {
  foreignKey: "chambre_id",
  as: "chambre",
});

db.commentaire = require("./commentaire.model.js")(sequelize, Sequelize);

// Define associations
// Utilisateurs - DemandesStock
// db.utilisateurs.hasMany(db.demandesStock, {
//   foreignKey: 'utilisateur_id',
//   indexes: false
// });
// db.demandesStock.belongsTo(db.utilisateurs, {
//   foreignKey: 'utilisateur_id',
//   indexes: false
// });

// Clients - Reservations
db.clients.hasMany(db.reservations, {
  foreignKey: "client_id",
  indexes: false,
});
db.reservations.belongsTo(db.clients, {
  foreignKey: "client_id",
  indexes: false,
});

// Clients - Factures
db.clients.hasMany(db.factures, {
  foreignKey: "client_id",
  indexes: false,
});
db.factures.belongsTo(db.clients, {
  foreignKey: "client_id",
  indexes: false,
});

// Factures - Transactions
db.factures.hasMany(db.transaction, {
  foreignKey: "facture_id",
  as: "transactions",
  indexes: false,
});
db.transaction.belongsTo(db.factures, {
  foreignKey: "facture_id",
  as: "facture",
  indexes: false,
});

// Chambres - Reservations
// db.chambres.hasMany(db.reservations, {
//   foreignKey: {
//     name: "chambre_id",
//     allowNull: true,
//   },
//   onDelete: "RESTRICT",
//   onUpdate: "CASCADE",
// });
// db.reservations.belongsTo(db.chambres, {
//   foreignKey: {
//     name: "chambre_id",
//     allowNull: true,
//   },
//   onDelete: "SET NULL",
//   onUpdate: "CASCADE",
// });

// Une réservation peut avoir plusieurs chambres
db.reservations.belongsToMany(db.chambres, {
  through: db.reservation_chambres,
  foreignKey: "reservation_id",
  otherKey: "chambre_id",
  as: "chambres",
});

// Une chambre peut être dans plusieurs réservations
db.chambres.belongsToMany(db.reservations, {
  through: db.reservation_chambres,
  foreignKey: "chambre_id",
  otherKey: "reservation_id",
  as: "reservations",
});

// Chambres - Buanderie
db.chambres.hasMany(db.buanderie, {
  foreignKey: "chambre_id",
  indexes: false,
});
db.buanderie.belongsTo(db.chambres, {
  foreignKey: "chambre_id",
  indexes: false,
});

// Reservations - Prestations
db.reservations.hasMany(db.prestations, {
  foreignKey: "reservation_id",
  indexes: false,
});
db.prestations.belongsTo(db.reservations, {
  foreignKey: "reservation_id",
  indexes: false,
});

// Ingredients - MouvementsStock
db.ingredients.hasMany(db.mouvementsStock, {
  foreignKey: "ingredient_id",
  indexes: false,
});
db.mouvementsStock.belongsTo(db.ingredients, {
  foreignKey: "ingredient_id",
  indexes: false,
});

// Ingredients - DemandesStock
db.ingredients.hasMany(db.demandesStock, {
  foreignKey: "produit_id",
  as: "demande_stock",
});
db.demandesStock.belongsTo(db.ingredients, {
  foreignKey: "produit_id",
  as: "ingredient",
});

// ProjetsChantier - ConsommationChantier
// db.projetsChantier.hasMany(db.consommationChantier, {
//   foreignKey: 'projet_id',
//   indexes: false
// });
// db.consommationChantier.belongsTo(db.projetsChantier, {
//   foreignKey: 'projet_id',
//   indexes: false
// });

// // Materiaux - ConsommationChantier
// db.materiaux.hasMany(db.consommationChantier, {
//   foreignKey: 'materiau_id',
//   indexes: false
// });
// db.consommationChantier.belongsTo(db.materiaux, {
//   foreignKey: 'materiau_id',
//   indexes: false
// });

// Employes - Pointages
db.employes.hasMany(db.pointages, {
  foreignKey: "employe_id",
  indexes: false,
});
db.pointages.belongsTo(db.employes, {
  foreignKey: "employe_id",
  indexes: false,
});

// Employes - Conges
db.employes.hasMany(db.conges, {
  foreignKey: "employe_id",
  indexes: false,
});
db.conges.belongsTo(db.employes, {
  foreignKey: "employe_id",
  indexes: false,
});

// Employes - Avances
db.employes.hasMany(db.avances, {
  foreignKey: "employe_id",
  indexes: false,
});
db.avances.belongsTo(db.employes, {
  foreignKey: "employe_id",
  indexes: false,
});

// Employes - BulletinsPaie
db.employes.hasMany(db.bulletinsPaie, {
  foreignKey: "employe_id",
  indexes: false,
});
db.bulletinsPaie.belongsTo(db.employes, {
  foreignKey: "employe_id",
  indexes: false,
});

// Association Recipe <-> Ingredient via RecipeIngredient
db.recipe.belongsToMany(db.ingredients, {
  through: db.recipeIngredient,
  foreignKey: "recipe_id",
  otherKey: "ingredient_id",
  as: "ingredients",
});

db.ingredients.belongsToMany(db.recipe, {
  through: db.recipeIngredient,
  foreignKey: "ingredient_id",
  otherKey: "recipe_id",
  as: "recipes",
});

// Relations directes pour faciliter les requêtes
db.recipe.hasMany(db.recipeIngredient, {
  foreignKey: "recipe_id",
  as: "recipeIngredients",
});

db.recipeIngredient.belongsTo(db.recipe, {
  foreignKey: "recipe_id",
  as: "recipe",
});

db.recipeIngredient.belongsTo(db.ingredients, {
  foreignKey: "ingredient_id",
  as: "ingredient",
});

db.ingredients.hasMany(db.recipeIngredient, {
  foreignKey: "ingredient_id",
  as: "recipeIngredients",
});

db.SupplyPlan.hasMany(db.SupplyPlanItem, {
  foreignKey: "supply_plan_id",
  as: "produits",
  onDelete: "CASCADE",
});

// SupplyPlanItem appartient à un SupplyPlan
db.SupplyPlanItem.belongsTo(db.SupplyPlan, {
  foreignKey: "supply_plan_id",
  as: "supply_plan",
});

// SupplyPlanItem fait référence à un Ingredient
db.SupplyPlanItem.belongsTo(db.ingredients, {
  foreignKey: "produit_id",
  as: "ingredient",
});

// Ingredient peut avoir plusieurs SupplyPlanItems
db.ingredients.hasMany(db.SupplyPlanItem, {
  foreignKey: "produit_id",
  as: "supply_plan_items",
});

// Un projet a plusieurs matériaux
db.projetsChantier.hasMany(db.projectMaterial, {
  foreignKey: "projectId",
  as: "materiaux",
});

// Un matériau de projet appartient à un projet
db.projectMaterial.belongsTo(db.projetsChantier, {
  foreignKey: "projectId",
  as: "projet_chantier",
});

// Un matériau de projet référence un matériau
db.projectMaterial.belongsTo(db.materiaux, {
  foreignKey: "materialId",
  as: "materiaux",
});

// Un matériau peut être utilisé dans plusieurs projets
db.materiaux.hasMany(db.projectMaterial, {
  foreignKey: "materialId",
  as: "project_materials",
  onDelete: "CASCADE",
  hooks: true,
});

db.materiauMouvemant.belongsTo(db.materiaux, {
  foreignKey: "materialId",
  as: "material",
});

db.materiauMouvemant.belongsTo(db.projetsChantier, {
  foreignKey: "projectId",
  as: "projet_chantier",
});

db.Tool.hasMany(db.MaintenanceRecord, {
  foreignKey: "toolId",
  as: "maintenanceRecords",
  onDelete: "CASCADE",
});

db.MaintenanceRecord.belongsTo(db.Tool, {
  foreignKey: "toolId",
  as: "tool",
  onDelete: "CASCADE",
});

// Relations Activite <-> TypeActivite
db.Activite.hasMany(db.TypeActivite, {
  foreignKey: "activite_id",
  as: "types",
  onDelete: "CASCADE",
});

db.TypeActivite.belongsTo(db.Activite, {
  foreignKey: "activite_id",
  as: "activite",
});

// Relations Reservation <-> ReservationActivite
db.reservations.hasMany(db.ReservationActivite, {
  foreignKey: "reservation_id",
  as: "activites",
  onDelete: "CASCADE",
});

db.ReservationActivite.belongsTo(db.reservations, {
  foreignKey: "reservation_id",
  as: "reservation",
});

// Relations TypeActivite <-> ReservationActivite
db.TypeActivite.hasMany(db.ReservationActivite, {
  foreignKey: "type_activite_id",
  as: "reservationActivites",
  onDelete: "CASCADE",
});

db.ReservationActivite.belongsTo(db.TypeActivite, {
  foreignKey: "type_activite_id",
  as: "typeActivite",
});

// Relations Many-to-Many via la table pivot
db.reservations.belongsToMany(db.TypeActivite, {
  through: db.ReservationActivite,
  foreignKey: "reservation_id",
  otherKey: "type_activite_id",
  as: "typesActivites",
});

db.TypeActivite.belongsToMany(db.reservations, {
  through: db.ReservationActivite,
  foreignKey: "type_activite_id",
  otherKey: "reservation_id",
  as: "reservations",
});
// Assumons que tu as déjà importé tes modèles

// Relation 1 : une réservation peut avoir plusieurs restrictions
db.reservations.hasMany(db.restriction, {
  foreignKey: "reservationId",
  as: "restrictions",
  onDelete: "CASCADE",
  onUpdate: "CASCADE",
});

// Relation 2 : chaque restriction appartient à une réservation
db.restriction.belongsTo(db.reservations, {
  foreignKey: "reservationId",
  as: "reservation",
});

db.transaction.belongsTo(db.module, { foreignKey: "module_id", as: "module" });
db.module.hasMany(db.transaction, {
  foreignKey: "module_id",
  as: "transactions",
});

db.BarStockMouvement.belongsTo(db.BarStock, {
  foreignKey: "ingredient_id",
  as: "drink_product",
});

db.BarStock.hasMany(db.BarStockMouvement, {
  foreignKey: "ingredient_id",
  as: "bar_stock_movement",
});

db.bar_supply_plan.hasMany(db.bar_supply_plan_item, {
  foreignKey: "supply_plan_id",
  as: "produits",
  onDelete: "CASCADE",
});

db.bar_supply_plan_item.belongsTo(db.bar_supply_plan, {
  foreignKey: "supply_plan_id",
  as: "supply_plan",
});

db.BarStock.hasMany(db.bar_supply_plan_item, {
  foreignKey: "produit_id",
  as: "bar_supply_plan_items",
});

db.bar_supply_plan_item.belongsTo(db.BarStock, {
  foreignKey: "produit_id",
  as: "drink_product",
});

db.bar_supply_request.belongsTo(db.BarStock, {
  foreignKey: "produit_id",
  as: "drink_product",
});

db.BarStock.hasMany(db.bar_supply_request, {
  foreignKey: "produit_id",
  as: "bar_supply_requests",
});

// Associations
db.reservations.hasMany(db.reservation_chambres, {
  foreignKey: "reservation_id",
  as: "rooms",
  onDelete: "CASCADE"
});

db.reservation_chambres.belongsTo(db.reservations, {
  foreignKey: "reservation_id",
});

db.reservation_chambres.belongsTo(db.chambres, {
  foreignKey: "chambre_id",
  as: "chambre"
});

db.chambres.hasMany(db.reservation_chambres, {
  foreignKey: "chambre_id"
});

module.exports = db;
