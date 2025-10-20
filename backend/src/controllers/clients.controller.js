const db = require('../models');
const Client = db.clients;
const Reservation = db.reservations;
const Chambre = db.chambres;
const ChambreTarif = db.ChambreTarif;
const { col } = db.Sequelize;

// Créer un nouveau client
exports.create = async (req, res) => {
  try {
    const newClient = await Client.create(req.body);
    res.status(201).json(newClient);
  } catch (error) {
    res.status(500).json({
      message: error.message || 'Une erreur est survenue lors de la création du client'
    });
  }
};

// Get tous les clients
exports.findAll = async (req, res) => {
  try {
    // Récupérer tous les clients avec leurs réservations et chambres associées
    const clients = await Client.findAll({
      include: [
        {
          model: Reservation,
          as: 'reservations',
          include: [
            {
              model: Chambre,
              as: 'chambre',
              attributes: ['type'],
              include: [
                {
                  model: ChambreTarif,
                  as: 'tarifs',
                  where: { actif: true },
                  required: false,
                  attributes: ['prix']
                }
              ]
            },
            {
              model: db.ReservationActivite,
              as: 'activites',
              attributes: ['id', 'type_activite_id', 'createdAt', 'updatedAt'],
              include: [
                {
                  model: db.TypeActivite,
                  as: 'typeActivite',
                  attributes: ['id', 'type', 'prix'],
                  include: [
                    {
                      model: db.Activite,
                      as: 'activite',
                      attributes: ['id', 'nom']
                    }
                  ]
                }
              ]
            }
          ],
          attributes: ['id', 'date_debut', 'date_fin']
        }
      ]
    });

    // Transformer les données selon l'interface Client
    const formattedClients = clients.map(client => {
      const clientData = client.toJSON();
      
      // Construire l'historique des séjours
      const stayHistory = clientData.reservations?.map(reservation => {
        const checkIn = new Date(reservation.date_debut);
        const checkOut = new Date(reservation.date_fin);
        const timeDiff = checkOut.getTime() - checkIn.getTime();
        const days = Math.ceil(timeDiff / (1000 * 60 * 60 * 24)); // nombre de jours
        const pricePerDay = parseFloat(reservation.chambre?.price || reservation.chambre?.tarifs?.[0]?.prix || '0');
        const roomTotal = pricePerDay * (isFinite(days) && days > 0 ? days : 0);

        const activitiesTotal = (reservation.activites || []).reduce((sum, resAct) => {
          const price = parseFloat(resAct?.typeActivite?.prix || 0);
          return sum + (isNaN(price) ? 0 : price);
        }, 0);

        const total = roomTotal + activitiesTotal;

        // Déterminer un libellé si pas de chambre: utiliser un libellé d'activité ou 'Activités'
        const roomType = reservation.chambre?.type || (reservation.activites?.[0]?.typeActivite?.activite?.nom ? `Activités: ${reservation.activites[0].typeActivite.activite.nom}` : 'Activités');

        return {
          reservationId: reservation.id.toString(),
          checkIn: reservation.date_debut,
          checkOut: reservation.date_fin,
          roomType,
          totalAmount: total,
        };
      }) || [];

      // Calculer les statistiques
      const totalStays = stayHistory.length;
      const totalSpent = stayHistory.reduce((sum, stay) => sum + stay.totalAmount, 0);
      const vipStatus = totalStays >= 5 || totalSpent >= 1000;

      return {
        id: clientData.id.toString(),
        firstName: clientData.prenom,
        lastName: clientData.nom,
        email: clientData.mail,
        phone: clientData.telephone,
        stayHistory: stayHistory,
        totalStays: totalStays,
        totalSpent: totalSpent,
        vipStatus: vipStatus,
        createdAt: clientData.createdAt || new Date().toISOString()
      };
    });

    res.status(200).json(formattedClients);
  } catch (error) {
    console.error('Erreur lors de la récupération des clients:', error);
    res.status(500).json({ message: error.message });
  }
};

// Rechercher des clients par nom, email ou téléphone
exports.search = async (req, res) => {
  const { term } = req.query;
  
  if (!term) {
    return res.status(400).json({ message: 'Terme de recherche requis' });
  }
  
  try {
    const clients = await Client.findAll({
      where: {
        [db.Sequelize.Op.or]: [
          { 
            nom: { 
              [db.Sequelize.Op.like]: `%${term}%` 
            } 
          },
          { 
            prenom: { 
              [db.Sequelize.Op.like]: `%${term}%` 
            } 
          },
          { 
            email: { 
              [db.Sequelize.Op.like]: `%${term}%` 
            } 
          },
          { 
            telephone: { 
              [db.Sequelize.Op.like]: `%${term}%` 
            } 
          }
        ]
      }
    });
    
    res.status(200).json(clients);
  } catch (error) {
    res.status(500).json({
      message: error.message || 'Une erreur est survenue lors de la recherche des clients'
    });
  }
};

// Get un client par son ID
exports.findOne = async (req, res) => {
  const { id } = req.params;
  
  try {
    const client = await Client.findByPk(id);
    
    if (!client) {
      return res.status(404).json({ message: `Client avec ID=${id} non trouvé` });
    }
    
    res.status(200).json(client);
  } catch (error) {
    res.status(500).json({
      message: error.message || `Une erreur est survenue lors de la récupération du client avec ID=${id}`
    });
  }
};

// Update un client
exports.update = async (req, res) => {
  const { id } = req.params;
  
  try {
    const [updated] = await Client.update(req.body, {
      where: { id }
    });
    
    if (updated === 0) {
      return res.status(404).json({ message: `Client avec ID=${id} non trouvé` });
    }
    
    res.status(200).json({ message: 'Client mis à jour avec succès' });
  } catch (error) {
    res.status(500).json({
      message: error.message || `Une erreur est survenue lors de la mise à jour du client avec ID=${id}`
    });
  }
};

// Delete un client
exports.delete = async (req, res) => {
  const { id } = req.params;
  
  try {
    const deleted = await Client.destroy({
      where: { id }
    });
    
    if (deleted === 0) {
      return res.status(404).json({ message: `Client avec ID=${id} non trouvé` });
    }
    
    res.status(200).json({ message: 'Client supprimé avec succès' });
  } catch (error) {
    res.status(500).json({
      message: error.message || `Une erreur est survenue lors de la suppression du client avec ID=${id}`
    });
  }
}; 