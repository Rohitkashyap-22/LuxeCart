const express = require("express");
const router = express.Router();
const upload = require("../middleware/uploadMiddleware");

const {
   getProducts,
   getProductById,
   createProduct,
   updateProduct,
   deleteProduct,
} = require("../controllers/productController");

const authMiddleware = require("../middleware/authMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");

// Public routes

router.get("/", getProducts);
router.get("/:id", getProductById);

// Admin-only routes

router.post(
   "/",
   authMiddleware,
   adminMiddleware,
   upload.single("image"),
   createProduct,
);

router.put(
   "/:id",
   authMiddleware,
   adminMiddleware,
   upload.single("image"),
   updateProduct,
);

router.delete("/:id", authMiddleware, adminMiddleware, deleteProduct);

module.exports = router;
