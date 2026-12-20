
const express = require("express");

const router = express.Router();

// Import controller
const {
    getPendingEmployees,
    updatePendingEmployeeStatus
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

module.exports = router;
