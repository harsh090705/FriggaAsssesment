const mongoose = require("mongoose");
const Department = require("../models/Department");
const User = require("../models/User");

// Create Department
const createDepartment = async (req, res) => {
    try {
        const {
            departmentName,
            departmentCode,
            description
        } = req.body;

        // Validate required fields
        if (!departmentName || !departmentCode) {
            return res.status(400).json({
                success: false,
                message: "Department name and code are required"
            });
        }

        // Check for existing department
        const existingDepartment = await Department.findOne({
            $or: [
                { departmentName: departmentName.trim() },
                { departmentCode: departmentCode.trim().toUpperCase() }
            ]
        });

        if (existingDepartment) {
            return res.status(409).json({
                success: false,
                message: "Department name or code already exists"
            });
        }

        // Create department
        const department = await Department.create({
            departmentName: departmentName.trim(),
            departmentCode: departmentCode.trim().toUpperCase(),
            description: description || ""
        });

        return res.status(201).json({
            success: true,
            message: "Department created successfully",
            department
        });

    } catch (error) {
        console.error("Department creation error:", error);

        return res.status(500).json({
            success: false,
            message: "Department creation failed"
        });
    }
};


 // Get All Departments
const getAllDepartments = async (req, res) => {
    try {
        const departments = await Department.find()
            .populate("manager", "fullName employeeId email")
            .populate("actingManager", "fullName employeeId email")
            .sort({ departmentName: 1 });

        return res.status(200).json({
            success: true,
            count: departments.length,
            departments
        });

    } catch (error) {
        console.error("Fetch departments error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to retrieve departments"
        });
    }
};

// Assign Department Manager
const assignDepartmentManager = async (req, res) => {
    try {
        const { departmentId, employeeId } = req.body;

        // Validate required fields
        if (!departmentId || !employeeId) {
            return res.status(400).json({
                success: false,
                message: "Department ID and employee ID are required"
            });
        }

        // Validate MongoDB IDs
        if (
            !mongoose.isValidObjectId(departmentId) ||
            !mongoose.isValidObjectId(employeeId)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid department or employee ID"
            });
        }

        // Find active department
        const department = await Department.findOne({
            _id: departmentId,
            isActive: true
        });

        if (!department) {
            return res.status(404).json({
                success: false,
                message: "Department not found or inactive"
            });
        }

        // Check whether department already has a manager
        if (department.manager) {
            return res.status(409).json({
                success: false,
                message: "This department already has a manager"
            });
        }

        // Find active employee belonging to this department
        const employee = await User.findOne({
            _id: employeeId,
            role: "employee",
            accountStatus: "active",
            department: departmentId
        });

        if (!employee) {
            return res.status(404).json({
                success: false,
                message: "Active employee not found in this department"
            });
        }

        // Check whether employee is already managing another department
        const existingAssignment = await Department.findOne({
            manager: employeeId
        });

        if (existingAssignment) {
            return res.status(409).json({
                success: false,
                message: "This employee is already managing another department"
            });
        }

        // Assign manager to department
        department.manager = employee._id;
        await department.save();

        try {
            // Change employee role to manager
            employee.role = "manager";
            await employee.save();

        } catch (error) {
            // Roll back department assignment if role update fails
            department.manager = null;
            await department.save();

            throw error;
        }

        return res.status(200).json({
            success: true,
            message: "Department manager assigned successfully",
            department: {
                id: department._id,
                departmentName: department.departmentName,
                departmentCode: department.departmentCode,
                manager: {
                    id: employee._id,
                    fullName: employee.fullName,
                    employeeId: employee.employeeId,
                    email: employee.email
                }
            }
        });

    } catch (error) {
        console.error("Manager assignment error:", error);

        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "This employee is already assigned as a department manager"
            });
        }

        return res.status(500).json({
            success: false,
            message: "Manager assignment failed"
        });
    }
};


module.exports = {
    createDepartment,
    getAllDepartments,
    assignDepartmentManager
};
