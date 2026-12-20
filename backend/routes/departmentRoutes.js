
const express = require("express");

const router = express.Router();

const {
    createDepartment,
    getAllDepartments,
    assignDepartmentManager
} = require("../controllers/departmentController");

const {
    protect,
    authorize
} = require("../middleware/authMiddleware");

// Admin-only department creation
router.post("/", protect, authorize("admin"), createDepartment);

// Get all departments (Admin only)
router.get("/", protect, authorize("admin"), getAllDepartments);

// Admin-only manager assignment
router.patch(
    "/assign-manager",
    protect,
    authorize("admin"),
    assignDepartmentManager
);

module.exports = router;
