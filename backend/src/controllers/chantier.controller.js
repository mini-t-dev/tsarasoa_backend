const db = require("../models");
const { Op, Sequelize } = require("sequelize");
const ProjetChantier = db.projetsChantier;
const ProjectMaterial = db.projectMaterial;
const Material = db.materiaux;
// const ConsommationChantier = db.consommationChantier;
const Outillage = db.outillages;
const MaterialMovement = db.materiauMouvemant;
const Tool = db.Tool;
const MaintenanceRecord = db.MaintenanceRecord;
const { getIo } = require("../config/socket");
const {
  getDashboardNotificationsData,
} = require("../service/dashboard.service");

// Create un nouveau projet
// exports.createProjet = async (req, res) => {
//   try {
//     const projet = await ProjetChantier.create(req.body);
//     res.status(201).json(projet);
//   } catch (error) {
//     res.status(400).json({ message: error.message });
//   }
// };

// // Get tous les projets
// exports.getAllProjets = async (req, res) => {
//   try {
//     const projets = await ProjetChantier.findAll({
//       include: [{
//         model: db.employes,
//         as: 'responsable'
//       }]
//     });
//     res.json(projets);
//   } catch (error) {
//     res.status(500).json({ message: error.message });
//   }
// };

// // Get un projet par son ID
// exports.getProjetById = async (req, res) => {
//   try {
//     const projet = await ProjetChantier.findByPk(req.params.id, {
//       include: [{
//         model: db.employes,
//         as: 'responsable'
//       }]
//     });
//     if (!projet) {
//       return res.status(404).json({ message: 'Projet non trouvé' });
//     }
//     res.json(projet);
//   } catch (error) {
//     res.status(500).json({ message: error.message });
//   }
// };

// // Update un projet
// exports.updateProjet = async (req, res) => {
//   try {
//     const projet = await ProjetChantier.findByPk(req.params.id);
//     if (!projet) {
//       return res.status(404).json({ message: 'Projet non trouvé' });
//     }
//     await projet.update(req.body);
//     res.json(projet);
//   } catch (error) {
//     res.status(400).json({ message: error.message });
//   }
// };

// // Delete un projet
// exports.deleteProjet = async (req, res) => {
//   try {
//     const projet = await ProjetChantier.findByPk(req.params.id);
//     if (!projet) {
//       return res.status(404).json({ message: 'Projet non trouvé' });
//     }
//     await projet.destroy();
//     res.json({ message: 'Projet supprimé avec succès' });
//   } catch (error) {
//     res.status(500).json({ message: error.message });
//   }
// };

exports.createMaterial = async (req, res) => {
  try {
    const {
      name,
      category,
      unit,
      currentStock,
      minimumThreshold,
      unitPrice,
      supplier,
      status,
    } = req.body;

    if (!name || !category || !unit || !supplier) {
      return res.status(400).json({
        message:
          "Les champs name, category, unit et supplier sont obligatoires",
      });
    }

    // Normalisation des valeurs numériques
    const safeCurrentStock =
      currentStock !== undefined && currentStock !== null && currentStock !== ""
        ? parseInt(currentStock, 10)
        : 0;
    const safeMinimumThreshold =
      minimumThreshold !== undefined &&
      minimumThreshold !== null &&
      minimumThreshold !== ""
        ? parseInt(minimumThreshold, 10)
        : 0;
    const safeUnitPrice =
      unitPrice !== undefined && unitPrice !== null && unitPrice !== ""
        ? parseFloat(unitPrice)
        : 0;

    if (Number.isNaN(safeCurrentStock) || safeCurrentStock < 0) {
      return res
        .status(400)
        .json({ message: "currentStock doit être un entier positif" });
    }
    if (Number.isNaN(safeMinimumThreshold) || safeMinimumThreshold < 0) {
      return res
        .status(400)
        .json({ message: "minimumThreshold doit être un entier positif" });
    }
    if (Number.isNaN(safeUnitPrice) || safeUnitPrice < 0) {
      return res
        .status(400)
        .json({ message: "unitPrice doit être un nombre positif" });
    }

    const material = await Material.create({
      // laisser Sequelize générer l'UUID automatiquement
      name,
      category,
      unit,
      currentStock: safeCurrentStock,
      minimumThreshold: safeMinimumThreshold,
      unitPrice: safeUnitPrice,
      supplier,
      status: status || "available",
    });

    res.status(201).json({
      message: "Matériau créé avec succès",
      data: material,
    });
  } catch (error) {
    console.error("Erreur lors de la création:", error);
    res.status(500).json({
      message: "Erreur lors de la création du matériau",
      error: error.message,
    });
  }
};

// Lister tous les matériaux
exports.findAllMaterials = async (req, res) => {
  try {
    const { page = 1, limit = 10, category, status, search } = req.query;
    const offset = (page - 1) * limit;

    // Construction des conditions de filtre
    const whereConditions = {};

    if (category) {
      whereConditions.category = category;
    }

    if (status) {
      whereConditions.status = status;
    }

    if (search) {
      whereConditions[db.Sequelize.Op.or] = [
        { name: { [db.Sequelize.Op.iLike]: `%${search}%` } },
        { supplier: { [db.Sequelize.Op.iLike]: `%${search}%` } },
      ];
    }

    const materials = await Material.findAndCountAll({
      include: [
        {
          model: db.projectMaterial,
          as: "project_materials",
          attributes: [
            "projectId",
            "quantityAllocated",
            "quantityUsed",
            "unitPrice",
          ],
          required: false,
          include: [
            {
              model: db.projetsChantier,
              as: "projet_chantier",
              attributes: ["id", "name", "status"],
              required: false,
            },
          ],
        },
      ],
      order: [["updatedAt", "DESC"]],
    });

    res.status(200).json({
      message: "Matériaux récupérés avec succès",
      data: materials.rows,
      pagination: {
        totalItems: materials.count,
        totalPages: Math.ceil(materials.count / limit),
        currentPage: parseInt(page),
        itemsPerPage: parseInt(limit),
      },
    });
  } catch (error) {
    console.error("Erreur lors de la récupération:", error);
    res.status(500).json({
      message: "Erreur lors de la récupération des matériaux",
      error: error.message,
    });
  }
};
// Récupérer un matériau par ID
exports.findOneMaterial = async (req, res) => {
  try {
    const { id } = req.params;

    const material = await Material.findByPk(id);

    if (!material) {
      return res.status(404).json({
        message: "Matériau non trouvé",
      });
    }

    res.status(200).json({
      message: "Matériau récupéré avec succès",
      data: material,
    });
  } catch (error) {
    console.error("Erreur lors de la récupération:", error);
    res.status(500).json({
      message: "Erreur lors de la récupération du matériau",
      error: error.message,
    });
  }
};

// Modifier un matériau
exports.updateMaterial = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;
    // Vérifier si le matériau existe
    const material = await Material.findByPk(id);

    if (!material) {
      return res.status(404).json({
        message: "Matériau non trouvé",
      });
    }
    // Mettre à jour le matériau
    await material.update(updateData);

    // Récupérer le matériau mis à jour
    const updatedMaterial = await Material.findByPk(id);

    res.status(200).json({
      message: "Matériau mis à jour avec succès",
      data: updatedMaterial,
    });
  } catch (error) {
    console.error("Erreur lors de la mise à jour:", error);
    res.status(500).json({
      message: "Erreur lors de la mise à jour du matériau",
      error: error.message,
    });
  }
};

// Supprimer un matériau
exports.deleteMaterial = async (req, res) => {
  try {
    const { id } = req.params;

    // Vérifier si le matériau existe
    const material = await Material.findByPk(id);

    if (!material) {
      return res.status(404).json({
        message: "Matériau non trouvé",
      });
    }
    // Supprimer le matériau
    await material.destroy();

    res.status(200).json({
      message: "Matériau supprimé avec succès",
    });
  } catch (error) {
    console.error("Erreur lors de la suppression:", error);
    res.status(500).json({
      message: "Erreur lors de la suppression du matériau",
      error: error.message,
    });
  }
};

// Supprimer plusieurs matériaux
exports.deleteMultipleMaterial = async (req, res) => {
  try {
    const { ids } = req.body;

    if (!ids || !Array.isArray(ids) || ids.length === 0) {
      return res.status(400).json({
        message: "Liste d'IDs requise",
      });
    }

    const deletedCount = await Material.destroy({
      where: {
        id: ids,
      },
    });

    res.status(200).json({
      message: `${deletedCount} matériaux supprimés avec succès`,
      deletedCount,
    });
  } catch (error) {
    console.error("Erreur lors de la suppression multiple:", error);
    res.status(500).json({
      message: "Erreur lors de la suppression des matériaux",
      error: error.message,
    });
  }
};

// Créer un nouveau mouvement de matériau
exports.createMovement = async (req, res) => {
  try {
    const {
      materialId,
      type,
      quantity,
      projectId,
      projectName,
      fromLocation,
      toLocation,
      supplier,
      reason,
      notes,
      unitPrice,
    } = req.body;

    console.log("test", {
      materialId,
      type,
      quantity,
      projectId,
      projectName,
      fromLocation,
      toLocation,
      supplier,
      reason,
      notes,
      unitPrice,
    });

    // Validation des champs requis
    if (!materialId || !type || !quantity || !reason) {
      return res.status(400).json({
        success: false,
        message: "Tous les champs requis doivent être fournis",
      });
    }

    // Vérifier que le matériau existe
    const materiau = await Material.findByPk(materialId);
    if (!materiau) {
      return res.status(404).json({
        success: false,
        message: "Matériau non trouvé",
      });
    }
    // Vérifier le stock disponible pour les sorties
    if (type === "exit" && materiau.currentStock < quantity) {
      return res.status(400).json({
        success: false,
        message: `Stock insuffisant. Stock actuel: ${materiau.currentStock}, Quantité demandée: ${quantity}`,
      });
    }

    // Normaliser projectId: autoriser uniquement un entier valide, sinon null
    let normalizedProjectId = null;
    if (projectId !== undefined && projectId !== null && projectId !== "") {
      const parsed = parseInt(projectId, 10);
      if (!Number.isNaN(parsed)) {
        // Vérifier existence du projet
        const projetExiste = await ProjetChantier.findByPk(parsed);
        if (!projetExiste) {
          return res.status(400).json({
            success: false,
            message: `Projet inexistant pour projectId=${projectId}`,
          });
        }
        normalizedProjectId = parsed;
      } else {
        normalizedProjectId = null; // ex: "Autre"
      }
    }

    // Sécuriser unitPrice et totalValue
    const safeUnitPrice =
      unitPrice !== undefined && unitPrice !== null && unitPrice !== ""
        ? parseFloat(unitPrice)
        : typeof materiau.unitPrice === "number"
        ? materiau.unitPrice
        : parseFloat(materiau.unitPrice) || 0;

    if (Number.isNaN(safeUnitPrice) || safeUnitPrice < 0) {
      return res.status(400).json({
        success: false,
        message: "unitPrice doit être un nombre positif",
      });
    }

    const parsedQuantity = parseInt(quantity, 10);
    if (Number.isNaN(parsedQuantity) || parsedQuantity <= 0) {
      return res.status(400).json({
        success: false,
        message: "quantity doit être un entier positif",
      });
    }

    const safeTotalValue = parsedQuantity * safeUnitPrice;

    // Créer le mouvement
    const movementData = {
      materialId,
      materialName: materiau.name,
      type,
      quantity: parsedQuantity,
      unit: materiau.unit,
      projectId: normalizedProjectId,
      projectName: projectName || null,
      fromLocation: fromLocation || null,
      toLocation: toLocation || null,
      supplier,
      date: new Date(),
      reason,
      notes: notes || "",
      unitPrice: safeUnitPrice,
      totalValue: safeTotalValue,
    };

    const movement = await MaterialMovement.create(movementData);

    const mouvementType = type === "entry" ? "Entrée" : "Sortie";

    const module = await db.module.findOne({ where: { name: "Chantier" } });
    if (!module) {
      return res
        .status(500)
        .json({ error: "Module chantier not found in the database" });
    }
    let description = `Type:${mouvementType}\n\n Description : ${mouvementType} de ${parsedQuantity}${materiau.unit} de ${materiau.name} en raison de ${reason}`;
    const transaction = await db.transaction.create({
      type: type == "entry" ? "entree" : "sortie",
      montant: safeTotalValue,
      description: description || "Aucun",
      module: module,
    });

    // Mettre à jour le stock du matériau
    let newStock;
    switch (type) {
      case "entry":
      case "return":
        newStock = materiau.currentStock + parsedQuantity;
        break;
      case "exit":
        newStock = materiau.currentStock - parsedQuantity;
        break;
      case "transfer":
        newStock = materiau.currentStock - parsedQuantity;
        break;
      default:
        newStock = materiau.currentStock;
    }

    // Déterminer le nouveau statut
    let newStatus;
    if (newStock <= 0) {
      newStatus = "out_of_stock";
    } else if (newStock <= materiau.minimumThreshold) {
      newStatus = "low_stock";
    } else {
      newStatus = "available";
    }

    // Mettre à jour le matériau
    await materiau.update({
      currentStock: newStock,
      status: newStatus,
      lastUpdated: new Date(),
    });

    // Récupérer le mouvement créé avec les associations
    const createdMovement = await MaterialMovement.findByPk(movement.id, {
      include: [
        {
          model: Material,
          as: "material",
          attributes: [
            "id",
            "name",
            "category",
            "unit",
            "currentStock",
            "status",
          ],
        },
      ],
    });

    const io = getIo();
    io.emit("notification", dashboardData.notifications);

    res.status(201).json({
      success: true,
      message: "Mouvement créé avec succès",
      data: {
        movement: createdMovement,
        updatedStock: newStock,
        newStatus: newStatus,
      },
    });
  } catch (error) {
    console.error("Erreur lors de la création du mouvement:", error);

    if (error.name === "SequelizeValidationError") {
      return res.status(400).json({
        success: false,
        message: "Erreur de validation",
        errors: error.errors.map((err) => ({
          field: err.path,
          message: err.message,
        })),
      });
    }

    if (error.name === "SequelizeUniqueConstraintError") {
      return res.status(400).json({
        success: false,
        message: "Cette référence existe déjà",
      });
    }

    res.status(500).json({
      success: false,
      message: "Erreur interne du serveur",
    });
  }
};

// Récupérer l'historique des mouvements d'un matériau
exports.getMaterialHistory = async (req, res) => {
  try {
    const { materialId } = req.params;
    const { page = 1, limit = 10 } = req.query;

    const offset = (parseInt(page) - 1) * parseInt(limit);

    const { count, rows } = await MaterialMovement.findAndCountAll({
      where: { materialId },
      include: [
        {
          model: Material,
          as: "material",
          attributes: ["id", "name", "category", "unit"],
        },
      ],
      order: [["date", "DESC"]],
      limit: parseInt(limit),
      offset: offset,
    });

    res.json({
      success: true,
      data: {
        movements: rows,
        pagination: {
          total: count,
          page: parseInt(page),
          limit: parseInt(limit),
          totalPages: Math.ceil(count / parseInt(limit)),
        },
      },
    });
  } catch (error) {
    console.error("Erreur lors de la récupération de l'historique:", error);
    res.status(500).json({
      success: false,
      message: "Erreur interne du serveur",
    });
  }
};

// Créer un nouveau projet
exports.createProject = async (req, res) => {
  const transaction = await db.sequelize.transaction();

  try {
    const {
      name,
      client,
      location,
      startDate,
      endDate,
      status,
      progress,
      budget,
      spent,
      manager,
      description,
    } = req.body;

    // Validation des champs requis
    if (
      !name ||
      !client ||
      !location ||
      !startDate ||
      !endDate ||
      !manager ||
      !budget
    ) {
      return res.status(400).json({
        message:
          "Les champs name, client, location, startDate, endDate, manager et budget sont obligatoires",
      });
    }

    // Validation des dates
    if (new Date(endDate) <= new Date(startDate)) {
      return res.status(400).json({
        message: "La date de fin doit être après la date de début",
      });
    }

    // Créer le projet SANS spécifier l'ID (laissez Sequelize gérer l'auto-increment)
    const projectData = {
      name,
      client,
      location,
      startDate,
      endDate,
      status: status || "planning",
      progress: progress || 0,
      budget,
      spent: spent || 0,
      manager,
      description,
    };

    // NE PAS inclure l'ID dans les données
    const project = await ProjetChantier.create(projectData, { transaction });

    await transaction.commit();

    // Récupérer le projet complet avec ses matériaux
    const completeProject = await ProjetChantier.findByPk(project.id, {
      include: [
        {
          model: ProjectMaterial,
          as: "materiaux",
        },
      ],
    });

    res.status(201).json({
      message: "Projet créé avec succès",
      data: completeProject,
    });
  } catch (error) {
    await transaction.rollback(); // IMPORTANT: Rollback en cas d'erreur
    console.error("Erreur lors de la création:", error);

    // Gestion spécifique des erreurs de contrainte unique
    if (error.name === "SequelizeUniqueConstraintError") {
      return res.status(409).json({
        message: "Un projet avec ces informations existe déjà",
        error: "Conflit de données uniques",
      });
    }

    res.status(500).json({
      message: "Erreur lors de la création du projet",
      error: error.message,
    });
  }
};

// Lister tous les projets
exports.findAllProject = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      status,
      client,
      manager,
      search,
      startDate,
      endDate,
    } = req.query;

    const offset = (page - 1) * limit;

    // Construction des conditions de filtre
    const whereConditions = {};

    if (status) {
      whereConditions.status = status;
    }

    if (client) {
      whereConditions.client = { [db.Sequelize.Op.iLike]: `%${client}%` };
    }

    if (manager) {
      whereConditions.manager = { [db.Sequelize.Op.iLike]: `%${manager}%` };
    }

    if (search) {
      whereConditions[db.Sequelize.Op.or] = [
        { name: { [db.Sequelize.Op.iLike]: `%${search}%` } },
        { client: { [db.Sequelize.Op.iLike]: `%${search}%` } },
        { location: { [db.Sequelize.Op.iLike]: `%${search}%` } },
        { manager: { [db.Sequelize.Op.iLike]: `%${search}%` } },
      ];
    }

    if (startDate) {
      whereConditions.startDate = {
        [db.Sequelize.Op.gte]: new Date(startDate),
      };
    }

    if (endDate) {
      whereConditions.endDate = { [db.Sequelize.Op.lte]: new Date(endDate) };
    }

    const rawProjects = await ProjetChantier.findAndCountAll({
      where: whereConditions,
      include: [
        {
          model: ProjectMaterial,
          as: "materiaux",
        },
      ],
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [["createdAt", "DESC"]],
    });

    const projects = {
      ...rawProjects,
      rows: rawProjects.rows.map((p) => {
        const plain = p.get({ plain: true });
        plain.materials = plain.materiaux;
        delete plain.materiaux;
        return plain;
      }),
    };

    console.log("projet", projects);

    res.status(200).json({
      message: "Projets récupérés avec succès",
      data: projects.rows,
      pagination: {
        totalItems: projects.count,
        totalPages: Math.ceil(projects.count / limit),
        currentPage: parseInt(page),
        itemsPerPage: parseInt(limit),
      },
    });
  } catch (error) {
    console.error("Erreur lors de la récupération:", error);
    res.status(500).json({
      message: "Erreur lors de la récupération des projets",
      error: error.message,
    });
  }
};

// Récupérer un projet par ID
exports.findOneProject = async (req, res) => {
  try {
    const { id } = req.params;

    const project = await ProjetChantier.findByPk(id, {
      include: [
        {
          model: ProjectMaterial,
          as: "materiaux",
          include: [
            {
              model: Material,
              as: "material",
            },
          ],
        },
      ],
    });

    if (!project) {
      return res.status(404).json({
        message: "Projet non trouvé",
      });
    }

    res.status(200).json({
      message: "Projet récupéré avec succès",
      data: project,
    });
  } catch (error) {
    console.error("Erreur lors de la récupération:", error);
    res.status(500).json({
      message: "Erreur lors de la récupération du projet",
      error: error.message,
    });
  }
};

// Modifier un projet
exports.updateProject = async (req, res) => {
  const transaction = await db.sequelize.transaction();

  try {
    const { id } = req.params;
    const updateData = req.body;

    // Vérifier si le projet existe
    const project = await ProjetChantier.findByPk(id, { transaction });

    if (!project) {
      await transaction.rollback();
      return res.status(404).json({
        message: "Projet non trouvé",
      });
    }

    // Validation des dates si elles sont modifiées
    if (updateData.startDate || updateData.endDate) {
      const startDate = updateData.startDate
        ? new Date(updateData.startDate)
        : project.startDate;
      const endDate = updateData.endDate
        ? new Date(updateData.endDate)
        : project.endDate;

      if (endDate <= startDate) {
        await transaction.rollback();
        return res.status(400).json({
          message: "La date de fin doit être après la date de début",
        });
      }
    }

    // Séparer les matériaux des autres données
    const { materials, ...projectData } = updateData;

    // Mettre à jour le projet
    await project.update(projectData, { transaction });

    await transaction.commit();

    // Récupérer le projet mis à jour
    // const updatedProject = await ProjetChantier.findByPk(id, {
    //   include: [{
    //     model: ProjectMaterial,
    //     as: 'materials'
    //   }]
    // });

    res.status(200).json({
      message: "Projet mis à jour avec succès",
      // data: updatedProject
    });
  } catch (error) {
    console.error("Erreur lors de la mise à jour:", error);
    res.status(500).json({
      message: "Erreur lors de la mise à jour du projet",
      error: error.message,
    });
  }
};

// Supprimer un projet
exports.deleteProject = async (req, res) => {
  try {
    const { id } = req.params;

    // Vérifier si le projet existe
    const project = await ProjetChantier.findByPk(id);

    if (!project) {
      return res.status(404).json({
        message: "Projet non trouvé",
      });
    }

    // Supprimer le projet (les matériaux seront supprimés en cascade)
    await project.destroy();

    res.status(200).json({
      message: "Projet supprimé avec succès",
    });
  } catch (error) {
    console.error("Erreur lors de la suppression:", error);
    res.status(500).json({
      message: "Erreur lors de la suppression du projet",
      error: error.message,
    });
  }
};

// Mettre à jour le statut et la progression d'un projet
exports.updateProgressProject = async (req, res) => {
  try {
    const { id } = req.params;
    const { progress, status } = req.body;

    if (progress === undefined || progress < 0 || progress > 100) {
      return res.status(400).json({
        message: "La progression doit être entre 0 et 100",
      });
    }

    const project = await Project.findByPk(id);

    if (!project) {
      return res.status(404).json({
        message: "Projet non trouvé",
      });
    }

    // Déterminer le statut automatiquement basé sur la progression
    let newStatus = status || project.status;
    if (progress === 100 && newStatus !== "cancelled") {
      newStatus = "completed";
    } else if (progress > 0 && newStatus === "planning") {
      newStatus = "in_progress";
    }

    await project.update({
      progress,
      status: newStatus,
    });

    const updatedProject = await Project.findByPk(id, {
      include: [
        {
          model: ProjectMaterial,
          as: "materials",
        },
      ],
    });

    res.status(200).json({
      message: "Progression mise à jour avec succès",
      data: updatedProject,
    });
  } catch (error) {
    console.error("Erreur lors de la mise à jour de la progression:", error);
    res.status(500).json({
      message: "Erreur lors de la mise à jour de la progression",
      error: error.message,
    });
  }
};

// Ajouter plusieurs matériaux à un projet
exports.addMaterialProject = async (req, res) => {
  try {
    const { id } = req.params;
    const { materials } = req.body;

    // Vérifier que materials est un tableau
    if (!Array.isArray(materials) || materials.length === 0) {
      return res.status(400).json({
        message: "Le champ 'materials' doit être un tableau non vide",
      });
    }

    // Vérifier que le projet existe
    const project = await ProjetChantier.findByPk(id);
    if (!project) {
      return res.status(404).json({
        message: "Projet non trouvé",
      });
    }

    const results = [];
    const errors = [];

    // Traitement en parallèle pour de meilleures performances
    await Promise.all(
      materials.map(async (materialData, index) => {
        try {
          const { materialId, quantityAllocated, quantityUsed, unitPrice } =
            materialData;

          // Validation des données obligatoires
          if (!materialId || !quantityAllocated) {
            errors.push({
              index,
              message: "materialId et quantityAllocated sont obligatoires",
              data: materialData,
            });
            return;
          }

          // Vérifier que le matériau existe
          const material = await Material.findByPk(materialId);
          if (!material) {
            errors.push({
              index,
              message: `Matériau avec l'ID ${materialId} non trouvé`,
              data: materialData,
            });
            return;
          }

          // Vérifier si le matériau n'est pas déjà dans le projet
          const existingProjectMaterial = await ProjectMaterial.findOne({
            where: { projectId: id, materialId },
          });

          if (existingProjectMaterial) {
            errors.push({
              index,
              message: `Le matériau ${material.name} est déjà associé au projet`,
              data: materialData,
            });
            return;
          }

          // Créer l'association projet-matériau
          const projectMaterial = await ProjectMaterial.create({
            projectId: id,
            materialId,
            materialName: material.name,
            quantityAllocated,
            quantityUsed: quantityUsed || 0,
            unit: material.unit,
            unitPrice: unitPrice || material.unitPrice,
          });

          results.push(projectMaterial);
        } catch (error) {
          console.log("test", error);
          errors.push({
            index,
            message: error.message,
            data: materialData,
          });
        }
      })
    );

    // Réponse avec les résultats et les erreurs
    const response = {
      message: `${results.length} matériau(x) ajouté(s) avec succès`,
      successCount: results.length,
      errorCount: errors.length,
      data: results,
    };

    if (errors.length > 0) {
      response.errors = errors;
    }

    const statusCode = results.length > 0 ? 201 : 400;
    res.status(statusCode).json(response);
  } catch (error) {
    console.error("Erreur lors de l'ajout des matériaux:", error);
    res.status(500).json({
      message: "Erreur lors de l'ajout des matériaux au projet",
      error: error.message,
    });
  }
};

// Mettre à jour l'utilisation d'un matériau dans un projet
exports.updateMaterialUsageProject = async (req, res) => {
  try {
    const { id, materialId } = req.params;
    const { quantityUsed } = req.body;

    const projectMaterial = await ProjectMaterial.findOne({
      where: { projectId: id, materialId },
    });

    if (!projectMaterial) {
      return res.status(404).json({
        message: "Matériau non trouvé dans ce projet",
      });
    }

    if (quantityUsed > projectMaterial.quantityAllocated) {
      return res.status(400).json({
        message:
          "La quantité utilisée ne peut pas dépasser la quantité allouée",
      });
    }

    await projectMaterial.update({ quantityUsed });

    res.status(200).json({
      message: "Utilisation du matériau mise à jour avec succès",
      data: projectMaterial,
    });
  } catch (error) {
    console.error("Erreur lors de la mise à jour:", error);
    res.status(500).json({
      message: "Erreur lors de la mise à jour de l'utilisation du matériau",
      error: error.message,
    });
  }
};

// Mettre à jour le stock d'un matériau
exports.updateStockMaterial = async (req, res) => {
  try {
    const { id } = req.params;
    const { currentStock } = req.body;

    if (currentStock === undefined || currentStock < 0) {
      return res.status(400).json({
        message: "Stock actuel requis et doit être positif",
      });
    }

    const material = await Material.findByPk(id);

    if (!material) {
      return res.status(404).json({
        message: "Matériau non trouvé",
      });
    }

    // Déterminer le nouveau statut basé sur le stock
    let newStatus = "available";
    if (currentStock === 0) {
      newStatus = "out_of_stock";
    } else if (currentStock <= material.minimumThreshold) {
      newStatus = "low_stock";
    }

    await material.update({
      currentStock,
      status: newStatus,
    });

    const updatedMaterial = await Material.findByPk(id);

    res.status(200).json({
      message: "Stock mis à jour avec succès",
      data: updatedMaterial,
    });
  } catch (error) {
    console.error("Erreur lors de la mise à jour du stock:", error);
    res.status(500).json({
      message: "Erreur lors de la mise à jour du stock",
      error: error.message,
    });
  }
};

exports.createTool = async (req, res) => {
  try {
    const {
      name,
      category,
      serialNumber,
      status = "available",
      condition = "good",
      currentProject,
      purchaseDate,
      purchasePrice,
      lastMaintenance,
      supplier,
      quantity = 1,
    } = req.body;

    // Vérifier si le numéro de série existe déjà
    const existingTool = await Tool.findOne({ where: { serialNumber } });
    if (existingTool) {
      return res.status(400).json({
        error: "Un outil avec ce numéro de série existe déjà",
      });
    }

    const tool = await Tool.create({
      name,
      category,
      serialNumber,
      status,
      condition,
      currentProject,
      purchaseDate,
      purchasePrice,
      lastMaintenance,
      supplier,
      quantity,
    });

    res.status(201).json({
      message: "Outil créé avec succès",
      data: tool,
    });
  } catch (error) {
    console.error("Erreur lors de la création de l'outil:", error);
    res.status(500).json({
      error: "Erreur lors de la création de l'outil",
      details: error.message,
    });
  }
};

// Obtenir tous les outils avec filtres
exports.getAllTools = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      category,
      status,
      condition,
      search,
    } = req.query;

    const offset = (page - 1) * limit;
    const where = {};

    // Filtres
    if (category) where.category = category;
    if (status) where.status = status;
    if (condition) where.condition = condition;
    if (search) {
      where[Op.or] = [
        { name: { [Op.like]: `%${search}%` } },
        { serialNumber: { [Op.like]: `%${search}%` } },
      ];
    }

    const { count, rows } = await Tool.findAndCountAll({
      where,
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [["createdAt", "DESC"]],
      include: [
        {
          model: MaintenanceRecord,
          as: "maintenanceRecords",
          limit: 3,
          order: [["performedDate", "DESC"]],
        },
      ],
    });

    res.json({
      message: "Outils récupérés avec succès",
      data: {
        tools: rows,
        pagination: {
          totalItems: count,
          currentPage: parseInt(page),
          totalPages: Math.ceil(count / limit),
          itemsPerPage: parseInt(limit),
        },
      },
    });
  } catch (error) {
    console.error("Erreur lors de la récupération des outils:", error);
    res.status(500).json({
      error: "Erreur lors de la récupération des outils",
      details: error.message,
    });
  }
};

// Obtenir un outil par ID
exports.getToolById = async (req, res) => {
  try {
    const { id } = req.params;

    const tool = await Tool.findByPk(id, {
      include: [
        {
          model: MaintenanceRecord,
          as: "maintenanceRecords",
          order: [["performedDate", "DESC"]],
        },
      ],
    });

    if (!tool) {
      return res.status(404).json({
        error: "Outil non trouvé",
      });
    }

    res.json({
      message: "Outil récupéré avec succès",
      data: tool,
    });
  } catch (error) {
    console.error("Erreur lors de la récupération de l'outil:", error);
    res.status(500).json({
      error: "Erreur lors de la récupération de l'outil",
      details: error.message,
    });
  }
};

// Mettre à jour un outil
exports.updateTool = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    const tool = await Tool.findByPk(id);
    if (!tool) {
      return res.status(404).json({
        error: "Outil non trouvé",
      });
    }

    // Vérifier le numéro de série si modifié
    if (
      updateData.serialNumber &&
      updateData.serialNumber !== tool.serialNumber
    ) {
      const existingTool = await Tool.findOne({
        where: {
          serialNumber: updateData.serialNumber,
          id: { [Op.ne]: id },
        },
      });
      if (existingTool) {
        return res.status(400).json({
          error: "Un outil avec ce numéro de série existe déjà",
        });
      }
    }

    await tool.update(updateData);

    res.json({
      message: "Outil mis à jour avec succès",
      data: tool,
    });
  } catch (error) {
    console.error("Erreur lors de la mise à jour de l'outil:", error);
    res.status(500).json({
      error: "Erreur lors de la mise à jour de l'outil",
      details: error.message,
    });
  }
};

// Supprimer un outil
exports.deleteTool = async (req, res) => {
  try {
    const { id } = req.params;

    const tool = await Tool.findByPk(id);
    if (!tool) {
      return res.status(404).json({
        error: "Outil non trouvé",
      });
    }

    await tool.destroy();

    res.json({
      message: "Outil supprimé avec succès",
    });
  } catch (error) {
    console.error("Erreur lors de la suppression de l'outil:", error);
    res.status(500).json({
      error: "Erreur lors de la suppression de l'outil",
      details: error.message,
    });
  }
};

exports.createMaintenance = async (req, res) => {
  try {
    const toolId = req.params.id;
    const {
      type,
      description,
      cost,
      performedBy,
      performedDate,
      partsReplaced = [],
      notes = "",
    } = req.body;

    // Vérifier que l'outil existe
    const tool = await Tool.findByPk(toolId);
    if (!tool) {
      return res.status(404).json({
        error: "Outil non trouvé",
      });
    }

    // Créer l'enregistrement de maintenance
    const maintenance = await MaintenanceRecord.create({
      toolId,
      type,
      description,
      cost,
      performedBy,
      performedDate,
      partsReplaced,
      notes,
    });

    // Mettre à jour la date de dernière maintenance de l'outil
    await tool.update({
      lastMaintenance: performedDate,
      status: type === "emergency" ? "maintenance" : tool.status,
    });

    res.status(201).json({
      message: "Enregistrement de maintenance créé avec succès",
      data: maintenance,
    });
  } catch (error) {
    console.error(
      "Erreur lors de la création de l'enregistrement de maintenance:",
      error
    );
    res.status(500).json({
      error: "Erreur lors de la création de l'enregistrement de maintenance",
      details: error.message,
    });
  }
};

// Obtenir les statistiques des outils
// async getToolsStats(req, res) {
//   try {
//     const [statusStats, categoryStats, conditionStats] = await Promise.all([
//       Tool.findAll({
//         attributes: ['status', [Tool.sequelize.fn('COUNT', '*'), 'count']],
//         group: ['status']
//       }),
//       Tool.findAll({
//         attributes: ['category', [Tool.sequelize.fn('COUNT', '*'), 'count']],
//         group: ['category']
//       }),
//       Tool.findAll({
//         attributes: ['condition', [Tool.sequelize.fn('COUNT', '*'), 'count']],
//         group: ['condition']
//       })
//     ]);

//     const totalTools = await Tool.count();
//     const availableTools = await Tool.count({ where: { status: 'available' } });
//     const inUseTools = await Tool.count({ where: { status: 'in_use' } });
//     const maintenanceTools = await Tool.count({ where: { status: 'maintenance' } });

//     res.json({
//       message: 'Statistiques récupérées avec succès',
//       data: {
//         total: totalTools,
//         available: availableTools,
//         inUse: inUseTools,
//         maintenance: maintenanceTools,
//         byStatus: statusStats.map(stat => ({
//           status: stat.status,
//           count: parseInt(stat.dataValues.count)
//         })),
//         byCategory: categoryStats.map(stat => ({
//           category: stat.category,
//           count: parseInt(stat.dataValues.count)
//         })),
//         byCondition: conditionStats.map(stat => ({
//           condition: stat.condition,
//           count: parseInt(stat.dataValues.count)
//         }))
//       }
//     });
//   } catch (error) {
//     console.error('Erreur lors de la récupération des statistiques:', error);
//     res.status(500).json({
//       error: 'Erreur lors de la récupération des statistiques',
//       details: error.message
//     });
//   }
// }

// Créer un nouvel outillage
exports.createOutillage = async (req, res) => {
  try {
    const outillage = await Outillage.create(req.body);
    res.status(201).json(outillage);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

exports.getAllOutillages = async (req, res) => {
  try {
    const outillages = await Outillage.findAll();
    res.json(outillages);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.updateOutillage = async (req, res) => {
  try {
    const outillage = await Outillage.findByPk(req.params.id);
    if (!outillage) {
      return res.status(404).json({ message: "Outillage non trouvé" });
    }
    await outillage.update(req.body);
    res.json(outillage);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// Historique
exports.getChantierHistory = async (req, res) => {
  try {
    const history = [];

    // 1. Projets terminés
    const projetsTermines = await ProjetChantier.findAll({
      where: { status: "completed" },
    });
    projetsTermines.forEach((p) => {
      history.push({
        id: p.id,
        type: "project_completed",
        title: `Projet ${p.name} Terminé`,
        description: `${p.name} terminé avec succès.`,
        date: p.updatedAt,
        project: p.name,
        client: p.client,
        value: parseFloat(p.budget),
        details: {
          duration: `${Math.ceil(
            (new Date(p.endDate) - new Date(p.startDate)) /
              (1000 * 60 * 60 * 24)
          )} jours`,
          budget: p.budget,
          savings: parseFloat(p.budget) - parseFloat(p.spent),
          team: "Non défini",
        },
      });
    });

    // 2. Projets démarrés
    const projetsDebutes = await ProjetChantier.findAll({
      where: { status: "in_progress" },
    });
    projetsDebutes.forEach((p) => {
      history.push({
        id: p.id,
        type: "project_started",
        title: `Démarrage ${p.name}`,
        description: `Début des travaux : ${p.name}`,
        date: p.startDate,
        project: p.name,
        client: p.client,
        value: parseFloat(p.budget),
        details: {
          duration: "Non défini",
          team: "Non défini",
          type: "Construction",
        },
      });
    });

    // Mouvements de matériaux
    try {
      // Vérifier d'abord si MaterialMovement existe
      if (typeof MaterialMovement !== "undefined") {
        const mouvementsMateriaux = await MaterialMovement.findAll({
          include: [
            {
              model: Material,
              as: "material",
              attributes: ["id", "name", "category", "unit"],
              required: false, // LEFT JOIN au lieu de INNER JOIN
            },
          ],
          order: [["date", "DESC"]],
        });
        console.log(
          `Mouvements de matériaux trouvés: ${mouvementsMateriaux.length}`
        );

        mouvementsMateriaux.forEach((mouvement) => {
          const typeLabels = {
            entry: "Entrée de matériau",
            exit: "Sortie de matériau",
            transfer: "Transfert de matériau",
            return: "Retour de matériau",
          };

          const typeDescriptions = {
            entry: "Réception de matériau",
            exit: "Utilisation de matériau",
            transfer: "Transfert de matériau",
            return: "Retour de matériau",
          };

          history.push({
            id: `material_movement_${mouvement.id}`,
            type: "material_movement",
            subType: mouvement.type,
            title: `${typeLabels[mouvement.type]} - ${mouvement.materialName}`,
            description: `${typeDescriptions[mouvement.type]} : ${
              mouvement.quantity
            } ${mouvement.unit} de ${mouvement.materialName}`,
            date: mouvement.date,
            project: mouvement.projectName || "Aucun projet",
            client: "N/A",
            value: parseFloat(mouvement.totalValue) || 0,
            details: {
              material: mouvement.materialName,
              category: mouvement.material?.category || "Non défini",
              quantity: mouvement.quantity,
              unit: mouvement.unit,
              reason: mouvement.reason,
              supplier: mouvement.supplier || "Non défini",
              unitPrice: parseFloat(mouvement.unitPrice) || 0,
              totalValue: parseFloat(mouvement.totalValue) || 0,
              fromLocation: mouvement.fromLocation || "Non défini",
              toLocation: mouvement.toLocation || "Non défini",
              notes: mouvement.notes || "",
            },
          });
        });
      } else {
        console.log("MaterialMovement n'est pas défini, on passe...");
      }
    } catch (error) {
      console.error(
        "Erreur lors de la récupération des mouvements de matériaux:",
        error
      );
    }

    // 4. Maintenances outils
    try {
      // Vérifier d'abord si MaintenanceRecord existe
      if (typeof MaintenanceRecord !== "undefined") {
        const maintenances = await MaintenanceRecord.findAll({
          include: [
            {
              model: Tool,
              as: "tool",
              attributes: ["id", "name", "category", "status"],
              // required: false // LEFT JOIN au lieu de INNER JOIN
            },
          ],
          order: [["performedDate", "DESC"]],
        });
        console.log(`Maintenances trouvées: ${maintenances.length}`);

        maintenances.forEach((maintenance) => {
          const typeLabels = {
            preventive: "Maintenance préventive",
            corrective: "Maintenance corrective",
            emergency: "Maintenance d'urgence",
          };

          const typeDescriptions = {
            preventive: "Maintenance préventive planifiée",
            corrective: "Réparation suite à un problème",
            emergency: "Intervention d'urgence",
          };

          history.push({
            id: `tool_maintenance_${maintenance.id}`,
            type: "tool_maintenance",
            subType: maintenance.type,
            title: `${typeLabels[maintenance.type]} - ${
              maintenance.tool?.name || "Outil inconnu"
            }`,
            description: `${typeDescriptions[maintenance.type]} : ${
              maintenance.description
            }`,
            date: maintenance.performedDate,
            project: "Maintenance",
            client: "N/A",
            value: parseFloat(maintenance.cost) || 0,
            details: {
              tool: maintenance.tool?.name || "Outil inconnu",
              category: maintenance.tool?.category || "Non défini",
              // brand: maintenance.tool?.brand || 'Non défini',
              // model: maintenance.tool?.model || 'Non défini',
              maintenanceType: maintenance.type,
              description: maintenance.description,
              cost: parseFloat(maintenance.cost) || 0,
              performedBy: maintenance.performedBy,
              partsReplaced: maintenance.partsReplaced || [],
              notes: maintenance.notes || "",
            },
          });
        });
      } else {
        console.log("MaintenanceRecord n'est pas défini, on passe...");
      }
    } catch (error) {
      console.error("Erreur lors de la récupération des maintenances:", error);
    }

    // Trier tout l'historique par date (plus récent en premier)
    history.sort((a, b) => new Date(b.date) - new Date(a.date));

    res.json({ history });
  } catch (error) {
    console.error("Erreur lors de la récupération de l'historique:", error);
    res.status(500).json({
      success: false,
      message:
        "Erreur interne du serveur lors de la récupération de l'historique",
    });
  }
};

// Vue d'ensemble
exports.getProjectStats = async (req, res) => {
  try {
    const [total, inProgress, completed, onHold, cancelled] = await Promise.all(
      [
        ProjetChantier.count(),
        ProjetChantier.count({ where: { status: "in_progress" } }),
        ProjetChantier.count({ where: { status: "completed" } }),
        ProjetChantier.count({ where: { status: "on_hold" } }),
        ProjetChantier.count({ where: { status: "cancelled" } }),
      ]
    );

    res.status(200).json({
      message: "Statistiques récupérées avec succès",
      data: {
        total,
        inProgress,
        completed,
        onHold,
        cancelled,
      },
    });
  } catch (error) {
    console.error("Erreur lors de la récupération des stats:", error);
    res.status(500).json({
      message: "Erreur lors de la récupération des statistiques",
      error: error.message,
    });
  }
};

exports.getMaterialStats = async (req, res) => {
  try {
    const [total, lowStock] = await Promise.all([
      Material.count(),
      Material.count({ where: { status: "low_stock" } }),
    ]);

    res.status(200).json({
      message: "Statistiques des matériaux récupérées avec succès",
      data: {
        totalMaterials: total,
        lowStockItems: lowStock,
      },
    });
  } catch (error) {
    console.error("Erreur lors de la récupération des stats matériaux:", error);
    res.status(500).json({
      message: "Erreur serveur",
      error: error.message,
    });
  }
};

exports.getToolsStats = async (req, res) => {
  try {
    console.log("Début récupération outils");

    const totalTools = await Tool.count();
    console.log("Total tools:", totalTools);

    const toolsInUse = await Tool.count({ where: { status: "in_use" } });
    console.log("Tools in use:", toolsInUse);

    const underMaintenance = await Tool.count({
      where: { status: "maintenance" },
    });
    console.log("Under maintenance:", underMaintenance);

    res.json({
      data: {
        toolsInUse,
        underMaintenance,
        totalTools,
      },
    });
  } catch (error) {
    console.error("Erreur dans getToolsStats :", error);
    res.status(500).json({ error: "Erreur serveur" });
  }
};

exports.findInProgressProjects = async (req, res) => {
  try {
    const projects = await ProjetChantier.findAll({
      where: { status: "in_progress" },
      order: [["endDate", "ASC"]],
    });
    res.json(projects);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getRecentMaterialMovements = async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 5;

    const movements = await MaterialMovement.findAll({
      where: {
        type: ["entry", "exit"],
      },
      order: [["date", "DESC"]],
      limit,
      include: [
        {
          model: Material,
          as: "material",
          attributes: ["name", "unit"],
          required: false,
        },
        {
          model: ProjetChantier, // Utilisez le bon modèle
          as: "projet_chantier", // Utilisez le même alias que dans votre association
          attributes: ["name"],
          required: false,
        },
      ],
    });

    const formattedMovements = movements.map((movement) => ({
      id: movement.id,
      type: movement.type,
      material: movement.material?.name || movement.materialName,
      quantity: movement.quantity,
      unit: movement.material?.unit || movement.unit,
      project: movement.projet_chantier?.name || movement.projectName, // Adaptez aussi ici
      supplier: movement.supplier,
      value: movement.totalValue,
      date: movement.date.toISOString().split("T")[0],
    }));

    res.json(formattedMovements);
  } catch (error) {
    console.error("Erreur:", error);
    res.status(500).json({ error: "Erreur serveur" });
  }
};

// Alerte Vue d'ensemble
exports.getAlerts = async (req, res) => {
  try {
    const { limit } = req.query;

    // Validation du paramètre limit
    const parsedLimit = limit ? parseInt(limit) : undefined;
    if (limit && isNaN(parsedLimit)) {
      return res
        .status(400)
        .json({ message: "Le paramètre limit doit être un nombre" });
    }

    // 1. Alertes de stock bas
    const lowStockMaterials = await Material.findAll({
      where: {
        currentStock: {
          [Op.lte]: Sequelize.col("minimumThreshold"),
        },
      },
      limit: parsedLimit,
    });

    // 2. Alertes de maintenance
    const upcomingMaintenance = await MaintenanceRecord.findAll({
      where: {
        performedDate: {
          [Op.between]: [
            new Date(),
            new Date(new Date().setDate(new Date().getDate() + 7)),
          ],
        },
      },
      include: [
        {
          model: Tool,
          as: "tool",
        },
      ],
      limit: parsedLimit,
    });

    // 3. Alertes de projet
    const overdueProjects = await ProjetChantier.findAll({
      where: {
        endDate: { [Op.lt]: new Date() },
        status: "in_progress",
      },
      limit: parsedLimit,
    });

    const alerts = [
      ...lowStockMaterials.map((material) => ({
        id: `stock-${material.id}`,
        type: "stock",
        message: `Stock faible: ${material.name} (${material.currentStock}/${material.minimumThreshold} ${material.unit})`,
        priority: material.currentStock === 0 ? "high" : "medium",
        materialId: material.id,
        actionRequired: true,
      })),
      ...upcomingMaintenance.map((record) => ({
        id: `maint-${record.id}`,
        type: "maintenance",
        message: `Maintenance prévue pour ${record.tool.name}`,
        priority: "medium",
        toolId: record.toolId,
        date: record.performedDate.toISOString(),
      })),
      ...overdueProjects.map((project) => ({
        id: `proj-${project.id}`,
        type: "project",
        message: `Projet en retard: ${project.name}`,
        priority: "high",
        project: project.name,
        projectId: project.id,
      })),
    ];

    res.json(alerts);
  } catch (error) {
    console.error("Error fetching alerts:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

exports.getCriticalAlerts = async (req, res) => {
  try {
    const alerts = await Material.findAll({
      where: {
        currentStock: 0,
        status: "out_of_stock",
      },
    }).then((materials) =>
      materials.map((material) => ({
        id: `critical-${material.id}`,
        type: "stock",
        message: `RUPTURE DE STOCK: ${material.name}`,
        priority: "high",
        materialId: material.id,
        actionRequired: true,
      }))
    );

    res.json(alerts);
  } catch (error) {
    console.error("Error fetching critical alerts:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

exports.getAllBudget = async (req, res) => {
  try {
    const result = await ProjetChantier.findAll({
      attributes: [
        [
          require("sequelize").fn("SUM", require("sequelize").col("budget")),
          "totalBudget",
        ],
      ],
    });

    const totalBudget = result[0].dataValues.totalBudget || 0;

    res.json({ totalBudget });
  } catch (error) {
    console.error("Erreur lors du calcul du budget total:", error);
    res.status(500).json({ error: "Erreur serveur" });
  }
};
