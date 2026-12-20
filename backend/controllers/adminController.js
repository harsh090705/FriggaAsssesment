const mongoose = require("mongoose");
const User = require("../models/User");

// Get all pending employee registrations
const getPendingEmployees = async (req, res) => {
    try {
        const employees = await User.find({
            role: "employee",
            accountStatus: "pending"
        })
            .select("-password")
            .populate("department", "departmentName departmentCode")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: employees.length,
            employees
        });

    } catch (error) {
        console.error("Fetch pending employees error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to retrieve pending employees"
        });
    }
};

const updatePendingEmployeeStatus = async (req, res) => {
    try {
        const { accountStatus } = req.body;
        const { employeeId } = req.params;

        // Validate requested status
        if (!["active", "rejected"].includes(accountStatus)) {
            return res.status(400).json({
                success: false,
                message: "Status must be active or rejected"
            });
        }

        // Find employee who is awaiting approval
        const employee = await User.findOne({
            _id: employeeId,
            role: "employee",
            accountStatus: "pending"
        });

        if (!employee) {
            return res.status(404).json({
                success: false,
                message: "Pending employee not found"
            });
        }

        // Update account status
        employee.accountStatus = accountStatus;
        await employee.save();

        return res.status(200).json({
            success: true,
            message: accountStatus === "active"
                ? "Employee approved successfully"
                : "Employee registration rejected successfully",
            employee: {
                id: employee._id,
                fullName: employee.fullName,
                employeeId: employee.employeeId,
                email: employee.email,
                accountStatus: employee.accountStatus
            }
        });

    } catch (error) {
        console.error("Employee status update error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to update employee status"
        });
    }
};


// Get all employees
const getAllEmployees = async (req, res) => {
    try {
        const employees = await User.find({
            role: "employee"
        })
            .select("-password")
            .populate("department", "departmentName departmentCode")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: employees.length,
            employees
        });

    } catch (error) {
        console.error("Fetch all employees error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to retrieve employees"
        });
    }
};


const getEmployeeById = async (req, res) => {
    try {
        const { employeeId } = req.params;

        // Validate MongoDB ObjectId
        if (!mongoose.isValidObjectId(employeeId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid employee ID"
            });
        }

        // Find employee by MongoDB ID
        const employee = await User.findOne({
            _id: employeeId,
            role: "employee"
        })
            .select("-password")
            .populate("department", "departmentName departmentCode");

        if (!employee) {
            return res.status(404).json({
                success: false,
                message: "Employee not found"
            });
        }

        return res.status(200).json({
            success: true,
            employee
        });

    } catch (error) {
        console.error("Fetch employee details error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to retrieve employee details"
        });
    }
};

const updateEmployee = async (req, res) => {
    try {
        const { employeeId } = req.params;

        // Validate MongoDB ID
        if (!mongoose.isValidObjectId(employeeId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid employee ID"
            });
        }

        // Allowed fields for updating employee
        const allowedFields = [
            "fullName",
            "email",
            "phone",
            "department",
            "designation",
            "dateOfJoining",
            "monthlySalary"
        ];

        const updates = {};

        for (const field of allowedFields) {
            if (req.body[field] !== undefined) {
                updates[field] = req.body[field];
            }
        }

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({
                success: false,
                message: "No valid fields provided"
            });
        }

        // Find and update employee
        const employee = await User.findOneAndUpdate(
            {
                _id: employeeId,
                role: "employee"
            },
            { $set: updates },
            {
                new: true,
                runValidators: true
            }
        )
            .select("-password")
            .populate("department", "departmentName departmentCode");

        if (!employee) {
            return res.status(404).json({
                success: false,
                message: "Employee not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Employee details updated successfully",
            employee
        });

    } catch (error) {
        console.error("Update employee error:", error);

        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "Duplicate employee information"
            });
        }

        return res.status(400).json({
            success: false,
            message: "Failed to update employee details"
        });
    }
};

module.exports = {
    getPendingEmployees,
    updatePendingEmployeeStatus,
    getAllEmployees,
    getEmployeeById,
    updateEmployee
};
