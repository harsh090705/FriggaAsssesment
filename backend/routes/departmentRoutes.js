
const express = require("express");

const router = express.Router();

const {
    createDepartment
} = require("../controllers/departmentController");

const {
    protect,
    authorize
} = require("../middleware/authMiddleware");

// Admin-only department creation
router.post("/", protect, authorize("admin"), createDepartment);

module.exports = router;
