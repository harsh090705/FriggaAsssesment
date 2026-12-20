
const express = require("express");

const router = express.Router();

// Import controller
const {
    getPendingEmployees,
    updatePendingEmployeeStatus,
    getAllEmployees,
    getEmployeeById,
    updateEmployee
} = require("../controllers/adminController");

// Import authentication middleware
const {
    protect,
    authorize
} = require("../middleware/authMiddleware");

// Admin-only: Get pending employee registrations
router.get(
    "/pending-employees",
    protect,
    authorize("admin"),
    getPendingEmployees
);

// Admin-only: Approve or reject employee registration
router.patch(
    "/employees/:employeeId/status",
    protect,
    authorize("admin"),
    updatePendingEmployeeStatus
);
// Admin-only: Get all employees
router.get(
    "/employees",
    protect,
    authorize("admin"),
    getAllEmployees
);

// Admin-only: Get individual employee details
router.get(
    "/employees/:employeeId",
    protect,
    authorize("admin"),
    getEmployeeById
);
// Admin-only: Update employee details
router.put(
    "/employees/:employeeId",
    protect,
    authorize("admin"),
    updateEmployee
);
module.exports = router;
