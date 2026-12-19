const express = require("express");
const router = express.Router();


const { getProducts, getProductById, createProduct } = require("../controllers/productController");


router.get("/", getProducts);                                    // GET all products
router.get("/:id", getProductById);                              // GET single product by ID
router.post("/", createProduct);                                 // POST create product

module.exports = router;      
     