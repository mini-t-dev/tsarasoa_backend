const cloudinary = require("cloudinary").v2;
const { CloudinaryStorage } = require("multer-storage-cloudinary");

// API environment variable : CLOUDINARY_URL=cloudinary://289224641497463:bFwDU2byA1ANXoA6ZTPRBU56cN4@dhypzhbu5

// Configuration de Cloudinary
cloudinary.config({
  cloud_name: "dhypzhbu5",
  api_key: "289224641497463",
  api_secret: "bFwDU2byA1ANXoA6ZTPRBU56cN4",
});

// Configuration du stockage Cloudinary pour Multer
const storage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: {
    folder: "chambres",
    allowed_formats: ["jpg", "jpeg", "png", "gif"],
    public_id: (req, file) =>
      "chambre_" + Date.now() + "_" + Math.round(Math.random() * 1e9),
  },
});

module.exports = { cloudinary, storage };
