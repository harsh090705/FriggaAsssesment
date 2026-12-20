
const express = require("express");

const router = express.Router();

const {
    createDepartment,
    getAllDepartments
} = require("../controllers/departmentController");

const {
    protect,
    authorize
} = require("../middleware/authMiddleware");

// Admin-only department creation
router.post("/", protect, authorize("admin"), createDepartment);

// Get all departments (Admin only)
router.get("/", protect, authorize("admin"), getAllDepartments);

module.exports = router;
