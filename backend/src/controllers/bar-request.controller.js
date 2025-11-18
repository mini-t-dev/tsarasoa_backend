const db = require("../models");
const SupplyRequest = db.bar_supply_request;
const DrinkProduct = db.BarStock;

const { getIo } = require("../config/socket");
const {
  notifierDemandeApprovisionnement,
} = require("../service/notification.service");

// Créer une nouvelle demande d'approvisionnement

exports.create = async (req, res) => {
  try {
    const {
      produit_id,
      quantite_demandee,
      priorite,
      date_besoin,
      demandeur,
      commentaire,
      fournisseur_suggeste,
      prix_estime,
    } = req.body;

    // Vérifier que le produit existe et récupérer ses informations
    const product = await DrinkProduct.findByPk(produit_id);
    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Produit non trouvé",
      });
    }

    // Créer la demande avec les informations du produit
    const supplyRequest = await SupplyRequest.create({
      produit_id,
      produit_nom: product.nom,
      quantite_demandee,
      quantite_actuelle: product.stock_actuel,
      quantite_minimum: product.stock_minimum,
      priorite: priorite || "normale",
      date_besoin: new Date(date_besoin),
      demandeur,
      commentaire,
      fournisseur_suggeste: fournisseur_suggeste || product.fournisseur,
      prix_estime,
    });

    // Créer la notification pour la nouvelle demande d'approvisionnement
    const nouvelleNotification = await notifierDemandeApprovisionnement(
      supplyRequest
    );

    // Émettre la notification via socket.io
    const io = getIo();
    io.emit("notification", nouvelleNotification);

    res.status(201).json({
      success: true,
      message: "Demande d'approvisionnement créée avec succès",
      data: supplyRequest,
    });
  } catch (error) {
    console.log(error);
    res.status(400).json({
      success: false,
      message: "Erreur lors de la création de la demande d'approvisionnement",
      error: error.message,
    });
  }
};

// Récupérer toutes les demandes d'approvisionnement
exports.findAll = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      priorite,
      statut,
      demandeur,
      date_debut,
      date_fin,
    } = req.query;

    const offset = (page - 1) * limit;

    // Construire les conditions de filtrage
    const where = {};
    if (priorite) where.priorite = priorite;
    if (statut) where.statut = statut;
    if (demandeur)
      where.demandeur = { [db.Sequelize.Op.like]: `%${demandeur}%` };

    // Filtrage par date de besoin
    if (date_debut && date_fin) {
      where.date_besoin = {
        [db.Sequelize.Op.between]: [new Date(date_debut), new Date(date_fin)],
      };
    } else if (date_debut) {
      where.date_besoin = {
        [db.Sequelize.Op.gte]: new Date(date_debut),
      };
    } else if (date_fin) {
      where.date_besoin = {
        [db.Sequelize.Op.lte]: new Date(date_fin),
      };
    }

    const requests = await SupplyRequest.findAndCountAll({
      where,
      include: [
        {
          model: DrinkProduct,
          as: "drink_product",
          attributes: [
            "id",
            "nom",
            "categorie",
            "unite",
            "stock_actuel",
            "stock_minimum",
            "statut",
          ],
        },
      ],
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [
        ["priorite", "DESC"],
        ["date_besoin", "ASC"],
        ["date_demande", "DESC"],
      ],
    });

    res.status(200).json({
      success: true,
      data: requests.rows,
      totalItems: requests.count,
      totalPages: Math.ceil(requests.count / limit),
      currentPage: parseInt(page),
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      success: false,
      message:
        "Erreur lors de la récupération des demandes d'approvisionnement",
      error: error.message,
    });
  }
};

// Récupérer une demande d'approvisionnement par ID
exports.findOne = async (req, res) => {
  try {
    const { id } = req.params;

    const request = await SupplyRequest.findByPk(id, {
      include: [
        {
          model: DrinkProduct,
          as: "drink_product",
          attributes: [
            "id",
            "nom",
            "categorie",
            "unite",
            "stock_actuel",
            "stock_minimum",
            "statut",
            "prix_unitaire",
            "fournisseur",
          ],
        },
      ],
    });

    if (!request) {
      return res.status(404).json({
        success: false,
        message: "Demande d'approvisionnement non trouvée",
      });
    }

    res.status(200).json({
      success: true,
      data: request,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message:
        "Erreur lors de la récupération de la demande d'approvisionnement",
      error: error.message,
    });
  }
};

// Mettre à jour une demande d'approvisionnement
exports.update = async (req, res) => {
  try {
    const { id } = req.params;

    const request = await SupplyRequest.findByPk(id);
    if (!request) {
      return res.status(404).json({
        success: false,
        message: "Demande d'approvisionnement non trouvée",
      });
    }

    // Si le produit_id change, mettre à jour les informations du produit
    if (req.body.produit_id && req.body.produit_id !== request.produit_id) {
      const product = await DrinkProduct.findByPk(req.body.produit_id);
      if (!product) {
        return res.status(404).json({
          success: false,
          message: "Produit non trouvé",
        });
      }
      req.body.produit_nom = product.nom;
      req.body.quantite_actuelle = product.stock_actuel;
      req.body.quantite_minimum = product.stock_minimum;
    }

    await request.update(req.body);

    // Récupérer la demande mise à jour
    const updatedRequest = await SupplyRequest.findByPk(id, {
      include: [
        {
          model: DrinkProduct,
          as: "drink_product",
          attributes: [
            "id",
            "nom",
            "categorie",
            "unite",
            "stock_actuel",
            "stock_minimum",
            "statut",
          ],
        },
      ],
    });

    res.status(200).json({
      success: true,
      message: "Demande d'approvisionnement mise à jour avec succès",
      data: updatedRequest,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message:
        "Erreur lors de la mise à jour de la demande d'approvisionnement",
      error: error.message,
    });
  }
};

// Supprimer une demande d'approvisionnement
exports.delete = async (req, res) => {
  try {
    const { id } = req.params;

    const deletedRows = await SupplyRequest.destroy({
      where: { id },
    });

    if (deletedRows === 0) {
      return res.status(404).json({
        success: false,
        message: "Demande d'approvisionnement non trouvée",
      });
    }

    res.status(200).json({
      success: true,
      message: "Demande d'approvisionnement supprimée avec succès",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message:
        "Erreur lors de la suppression de la demande d'approvisionnement",
      error: error.message,
    });
  }
};

// Changer le statut d'une demande
exports.updateStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { statut } = req.body;

    if (!statut) {
      return res.status(400).json({
        success: false,
        message: "Le statut est requis",
      });
    }

    const request = await SupplyRequest.findByPk(id);
    if (!request) {
      return res.status(404).json({
        success: false,
        message: "Demande d'approvisionnement non trouvée",
      });
    }

    await request.update({ statut });

    res.status(200).json({
      success: true,
      message: `Statut mis à jour: ${statut}`,
      data: request,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: "Erreur lors de la mise à jour du statut",
      error: error.message,
    });
  }
};

// Récupérer les demandes urgentes
exports.getUrgentRequests = async (req, res) => {
  try {
    const requests = await SupplyRequest.findAll({
      where: {
        priorite: ["haute", "urgente"],
        statut: ["en_attente", "approuvee"],
      },
      include: [
        {
          model: DrinkProduct,
          as: "drink_product",
          attributes: [
            "id",
            "nom",
            "categorie",
            "unite",
            "stock_actuel",
            "statut",
          ],
        },
      ],
      order: [
        ["priorite", "DESC"],
        ["date_besoin", "ASC"],
      ],
    });

    res.status(200).json({
      success: true,
      data: requests,
      count: requests.length,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Erreur lors de la récupération des demandes urgentes",
      error: error.message,
    });
  }
};

// Créer automatiquement des demandes pour les produits en rupture/alerte
exports.createAutoRequests = async (req, res) => {
  const transaction = await db.sequelize.transaction();

  try {
    const { demandeur, date_besoin } = req.body;

    // Récupérer les produits en rupture ou en alerte
    const productsInNeed = await DrinkProduct.findAll({
      where: {
        [db.Sequelize.Op.or]: [{ statut: "rupture" }, { statut: "alerte" }],
      },
      transaction,
    });

    if (productsInNeed.length === 0) {
      await transaction.rollback();
      return res.status(200).json({
        success: true,
        message: "Aucun produit nécessitant un réapprovisionnement",
        data: [],
      });
    }

    const createdRequests = [];

    for (const product of productsInNeed) {
      // Vérifier qu'il n'y a pas déjà une demande en attente pour ce produit
      const existingRequest = await SupplyRequest.findOne({
        where: {
          produit_id: product.id,
          statut: ["en_attente", "approuvee"],
        },
        transaction,
      });

      if (!existingRequest) {
        const quantite_demandee = Math.max(
          product.stock_maximum - product.stock_actuel,
          product.stock_minimum
        );

        const request = await SupplyRequest.create(
          {
            produit_id: product.id,
            produit_nom: product.nom,
            quantite_demandee,
            quantite_actuelle: product.stock_actuel,
            quantite_minimum: product.stock_minimum,
            priorite: product.statut === "rupture" ? "urgente" : "haute",
            date_besoin: new Date(date_besoin),
            demandeur,
            commentaire: `Demande automatique - Produit en ${product.statut}`,
            fournisseur_suggeste: product.fournisseur,
            prix_estime: product.prix_unitaire * quantite_demandee,
          },
          { transaction }
        );

        createdRequests.push(request);
      }
    }

    await transaction.commit();

    res.status(201).json({
      success: true,
      message: `${createdRequests.length} demande(s) d'approvisionnement créée(s) automatiquement`,
      data: createdRequests,
    });
  } catch (error) {
    await transaction.rollback();
    res.status(400).json({
      success: false,
      message: "Erreur lors de la création automatique des demandes",
      error: error.message,
    });
  }
};
