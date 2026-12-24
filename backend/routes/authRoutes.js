const express = require("express");
const router = express.Router();

const {
  register,
  login,
  getMe,
  logout,
} = require("../controllers/authController");

const authMiddleware = require("../middleware/authMiddleware");

// ===== AUTH ROUTES =====

router.post("/register", register);                    // REGISTER
router.post("/login", login);                          // LOGIN
router.get("/me", authMiddleware, getMe);              // GET LOGGED-IN USER
router.post("/logout", authMiddleware, logout);        // LOGOUT

module.exports = router;
