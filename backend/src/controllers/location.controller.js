const db = require("../models");
const Location = db.Location;

exports.createLocation = async (req, res) => {
  try {
    const { name, type, capacity, status = "available" } = req.body;
    
    const location = await Location.create({
      name,
      type,
      capacity,
      status,
      currentGuests: []
    });

    res.status(201).json({
      message: "Emplacement créé avec succès",
      data: location
    });
  } catch (error) {
    console.error("Erreur lors de la création de l'emplacement:", error);
    res.status(500).json({
      error: "Erreur lors de la création de l'emplacement",
      details: error.message
    });
  }
};

exports.getAllLocations = async (req, res) => {
  try {
    const locations = await Location.findAll({
      order: [['name', 'ASC']]
    });
    res.json(locations);
  } catch (error) {
    res.status(500).json({
      error: "Erreur lors de la récupération des emplacements",
      details: error.message
    });
  }
};

exports.updateLocation = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    const location = await Location.findByPk(id);
    if (!location) {
      return res.status(404).json({
        error: "Emplacement non trouvé"
      });
    }

    await location.update(updateData);

    res.json({
      message: "Emplacement mis à jour avec succès",
      data: location
    });
  } catch (error) {
    res.status(500).json({
      error: "Erreur lors de la mise à jour de l'emplacement",
      details: error.message
    });
  }
};

exports.deleteLocation = async (req, res) => {
  try {
    const { id } = req.params;
    
    const location = await Location.findByPk(id);
    if (!location) {
      return res.status(404).json({
        error: "Emplacement non trouvé"
      });
    }

    await location.destroy();

    res.json({
      message: "Emplacement supprimé avec succès"
    });
  } catch (error) {
    res.status(500).json({
      error: "Erreur lors de la suppression de l'emplacement",
      details: error.message
    });
  }
};

exports.assignGuests = async (req, res) => {
  try {
    const { id } = req.params;
    const { guestIds } = req.body;
    
    const location = await Location.findByPk(id);
    if (!location) {
      return res.status(404).json({
        error: "Emplacement non trouvé"
      });
    }

    if (location.type === "bungalow" && guestIds.length > (location.capacity || 0)) {
      return res.status(400).json({
        error: "Le nombre de clients dépasse la capacité du bungalow"
      });
    }

    await location.update({
      currentGuests: guestIds,
      status: guestIds.length > 0 ? "occupied" : "available"
    });

    res.json({
      message: "Clients assignés avec succès",
      data: location
    });
  } catch (error) {
    res.status(500).json({
      error: "Erreur lors de l'assignation des clients",
      details: error.message
    });
  }
};