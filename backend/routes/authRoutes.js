
const express = require("express");

const router = express.Router();

// Import controller functions
const {
    registerUser,
    loginUser,
    getMe,
    bootstrapAdmin
} = require("../controllers/authController");

// Import authentication middleware
const { protect } = require("../middleware/authMiddleware");

// Public routes
router.post("/register", registerUser);
router.post("/login", loginUser);
router.post("/bootstrap-admin", bootstrapAdmin);

// Protected route
router.get("/me", protect, getMe);

module.exports = router;
