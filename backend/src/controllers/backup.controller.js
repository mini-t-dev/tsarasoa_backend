const db = require("../models");

// ─── Récupère toutes les données de chaque table ────────────────────────────
exports.All = async (req, res) => {
  try {
    const [
      utilisateurs,
      chambres,
      reservation_chambres,
      clients,
      reservations,
      prestations,
      ingredients,
      mouvementsStock,
      demandesStock,
      projetsChantier,
      projectMaterial,
      materiaux,
      materiauMouvemant,
      outillages,
      buanderie,
      employes,
      pointages,
      conges,
      avances,
      bulletinsPaie,
      factures,
      transaction,
      journalComptable,
      recipe,
      recipeIngredient,
      SupplyPlan,
      SupplyPlanItem,
      Tool,
      MaintenanceRecord,
      ChambreTarif,
      module,
      restriction,
      Activite,
      TypeActivite,
      ReservationActivite,
      Calendrier,
      BarStock,
      BarStockMouvement,
      bar_supply_plan,
      bar_supply_plan_item,
      bar_supply_request,
      Notification,
    ] = await Promise.all([
      db.utilisateurs.findAll(),
      db.chambres.findAll(),
      db.reservation_chambres.findAll(),
      db.clients.findAll(),
      db.reservations.findAll(),
      db.prestations.findAll(),
      db.ingredients.findAll(),
      db.mouvementsStock.findAll(),
      db.demandesStock.findAll(),
      db.projetsChantier.findAll(),
      db.projectMaterial.findAll(),
      db.materiaux.findAll(),
      db.materiauMouvemant.findAll(),
      db.outillages.findAll(),
      db.buanderie.findAll(),
      db.employes.findAll(),
      db.pointages.findAll(),
      db.conges.findAll(),
      db.avances.findAll(),
      db.bulletinsPaie.findAll(),
      db.factures.findAll(),
      db.transaction.findAll(),
      db.journalComptable.findAll(),
      db.recipe.findAll(),
      db.recipeIngredient.findAll(),
      db.SupplyPlan.findAll(),
      db.SupplyPlanItem.findAll(),
      db.Tool.findAll(),
      db.MaintenanceRecord.findAll(),
      db.ChambreTarif.findAll(),
      db.module.findAll(),
      db.restriction.findAll(),
      db.Activite.findAll(),
      db.TypeActivite.findAll(),
      db.ReservationActivite.findAll(),
      db.Calendrier.findAll(),
      db.BarStock.findAll(),
      db.BarStockMouvement.findAll(),
      db.bar_supply_plan.findAll(),
      db.bar_supply_plan_item.findAll(),
      db.bar_supply_request.findAll(),
      db.Notification.findAll(),
    ]);

    return res.status(200).json({
      success: true,
      generatedAt: new Date().toISOString(),
      data: {
        utilisateurs,
        chambres,
        reservation_chambres,
        clients,
        reservations,
        prestations,
        ingredients,
        mouvementsStock,
        demandesStock,
        projetsChantier,
        projectMaterial,
        materiaux,
        materiauMouvemant,
        outillages,
        buanderie,
        employes,
        pointages,
        conges,
        avances,
        bulletinsPaie,
        factures,
        transaction,
        journalComptable,
        recipe,
        recipeIngredient,
        SupplyPlan,
        SupplyPlanItem,
        Tool,
        MaintenanceRecord,
        ChambreTarif,
        module,
        restriction,
        Activite,
        TypeActivite,
        ReservationActivite,
        Calendrier,
        BarStock,
        BarStockMouvement,
        bar_supply_plan,
        bar_supply_plan_item,
        bar_supply_request,
        Notification,
      },
    });
  } catch (error) {
    console.error("Backup error:", error);
    return res.status(500).json({
      success: false,
      message: "Erreur lors de la récupération des données",
      error: error.message,
    });
  }
};

// ─── Méthodes par table ──────────────────────────────────────────────────────

exports.getUtilisateurs       = (req, res) => fetchTable(db.utilisateurs, res);
exports.getChambres           = (req, res) => fetchTable(db.chambres, res);
exports.getReservationChambres= (req, res) => fetchTable(db.reservation_chambres, res);
exports.getClients            = (req, res) => fetchTable(db.clients, res);
exports.getReservations       = (req, res) => fetchTable(db.reservations, res);
exports.getPrestations        = (req, res) => fetchTable(db.prestations, res);
exports.getIngredients        = (req, res) => fetchTable(db.ingredients, res);
exports.getMouvementsStock    = (req, res) => fetchTable(db.mouvementsStock, res);
exports.getDemandesStock      = (req, res) => fetchTable(db.demandesStock, res);
exports.getProjetsChantier    = (req, res) => fetchTable(db.projetsChantier, res);
exports.getProjectMaterial    = (req, res) => fetchTable(db.projectMaterial, res);
exports.getMateriaux          = (req, res) => fetchTable(db.materiaux, res);
exports.getMateriauMouvemant  = (req, res) => fetchTable(db.materiauMouvemant, res);
exports.getOutillages         = (req, res) => fetchTable(db.outillages, res);
exports.getBuanderie          = (req, res) => fetchTable(db.buanderie, res);
exports.getEmployes           = (req, res) => fetchTable(db.employes, res);
exports.getPointages          = (req, res) => fetchTable(db.pointages, res);
exports.getConges             = (req, res) => fetchTable(db.conges, res);
exports.getAvances            = (req, res) => fetchTable(db.avances, res);
exports.getBulletinsPaie      = (req, res) => fetchTable(db.bulletinsPaie, res);
exports.getFactures           = (req, res) => fetchTable(db.factures, res);
exports.getTransaction        = (req, res) => fetchTable(db.transaction, res);
exports.getJournalComptable   = (req, res) => fetchTable(db.journalComptable, res);
exports.getRecipe             = (req, res) => fetchTable(db.recipe, res);
exports.getRecipeIngredient   = (req, res) => fetchTable(db.recipeIngredient, res);
exports.getSupplyPlan         = (req, res) => fetchTable(db.SupplyPlan, res);
exports.getSupplyPlanItem     = (req, res) => fetchTable(db.SupplyPlanItem, res);
exports.getTool               = (req, res) => fetchTable(db.Tool, res);
exports.getMaintenanceRecord  = (req, res) => fetchTable(db.MaintenanceRecord, res);
exports.getChambreTarif       = (req, res) => fetchTable(db.ChambreTarif, res);
exports.getModule             = (req, res) => fetchTable(db.module, res);
exports.getRestriction        = (req, res) => fetchTable(db.restriction, res);
exports.getActivite           = (req, res) => fetchTable(db.Activite, res);
exports.getTypeActivite       = (req, res) => fetchTable(db.TypeActivite, res);
exports.getReservationActivite= (req, res) => fetchTable(db.ReservationActivite, res);
exports.getCalendrier         = (req, res) => fetchTable(db.Calendrier, res);
exports.getBarStock           = (req, res) => fetchTable(db.BarStock, res);
exports.getBarStockMouvement  = (req, res) => fetchTable(db.BarStockMouvement, res);
exports.getBarSupplyPlan      = (req, res) => fetchTable(db.bar_supply_plan, res);
exports.getBarSupplyPlanItem  = (req, res) => fetchTable(db.bar_supply_plan_item, res);
exports.getBarSupplyRequest   = (req, res) => fetchTable(db.bar_supply_request, res);
exports.getNotification       = (req, res) => fetchTable(db.Notification, res);

// ─── Helper interne ──────────────────────────────────────────────────────────
async function fetchTable(model, res) {
  try {
    const rows = await model.findAll();
    return res.status(200).json({ success: true, data: rows });
  } catch (error) {
    console.error("Backup fetch error:", error);
    return res.status(500).json({
      success: false,
      message: "Erreur lors de la récupération",
      error: error.message,
    });
  }
}
