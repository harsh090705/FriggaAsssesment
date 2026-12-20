
const Department = require("../models/Department");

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


module.exports = {
    createDepartment,
    getAllDepartments
};
