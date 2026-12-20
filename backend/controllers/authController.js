
const mongoose = require("mongoose");
const User = require("../models/User");
const Department = require("../models/Department");
const jwt = require("jsonwebtoken");

// Generate JWT token
const generateToken = (userId) => {
    return jwt.sign(
        { userId },
        process.env.JWT_SECRET,
        { expiresIn: "1d" }
    );
};

// Employee Registration
const registerUser = async (req, res) => {
    try {
        const {
            fullName,
            employeeId,
            email,
            phone,
            password,
            department,
            designation,
            dateOfJoining,
            monthlySalary
        } = req.body;

        // Check required fields
        if (!fullName || !employeeId || !email ||
            !phone || !password || !department) {
            return res.status(400).json({
                success: false,
                message: "Please provide all required fields"
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                success: false,
                message: "Password must contain at least 8 characters"
            });
        }

        if (!mongoose.Types.ObjectId.isValid(department)) {
            return res.status(400).json({
                success: false,
                message: "Invalid department ID"
            });
        }

        // Check department
        const departmentExists = await Department.findOne({
            _id: department,
            isActive: true
        });

        if (!departmentExists) {
            return res.status(400).json({
                success: false,
                message: "Department not found or inactive"
            });
        }

        // Check existing employee
        const existingUser = await User.findOne({
            $or: [
                { email: email.toLowerCase() },
                { employeeId: employeeId.toUpperCase() }
            ]
        });

        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: "Email or employee ID already exists"
            });
        }

        // Create employee account
        const user = await User.create({
            fullName,
            employeeId,
            email,
            phone,
            password,
            department,
            designation,
            dateOfJoining,
            monthlySalary,
            role: "employee",
            accountStatus: "pending"
        });

        res.status(201).json({
            success: true,
            message: "Registration successful. Await admin approval.",
            userId: user._id
        });

    } catch (error) {
        console.error("Registration error:", error);

        res.status(500).json({
            success: false,
            message: error.code === 11000
                ? "Email or employee ID already exists"
                : "Registration failed due to a server error"
        });
    }
};

// User Login
const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "Email and password are required"
            });
        }

        // Explicitly include password hash
        const user = await User.findOne({
            email: email.toLowerCase()
        }).select("+password");

        if (!user || !(await user.comparePassword(password))) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        if (user.accountStatus !== "active") {
            return res.status(403).json({
                success: false,
                message: "Your account is pending approval or inactive"
            });
        }

        const token = generateToken(user._id);

        res.status(200).json({
            success: true,
            message: "Login successful",
            token,
            user: {
                id: user._id,
                fullName: user.fullName,
                employeeId: user.employeeId,
                email: user.email,
                role: user.role,
                department: user.department
            }
        });

    } catch (error) {
        console.error("Login error:", error);

        res.status(500).json({
            success: false,
            message: "Login failed due to a server error"
        });
    }
};

// Get Logged-in User
const getMe = async (req, res) => {
    res.status(200).json({
        success: true,
        user: req.user
    });
};


 // Initial Admin Bootstrap
const bootstrapAdmin = async (req, res) => {
    try {
        const {
            fullName,
            employeeId,
            email,
            phone,
            password,
            bootstrapSecret
        } = req.body;

        // Verify bootstrap secret
        if (
            !process.env.ADMIN_BOOTSTRAP_SECRET ||
            bootstrapSecret !== process.env.ADMIN_BOOTSTRAP_SECRET
        ) {
            return res.status(403).json({
                success: false,
                message: "Invalid bootstrap secret"
            });
        }

        // Check whether an Admin already exists
        const existingAdmin = await User.findOne({
            role: "admin"
        });

        if (existingAdmin) {
            return res.status(409).json({
                success: false,
                message: "An Admin account already exists"
            });
        }

        // Validate required fields
        if (!fullName || !employeeId || !email ||
            !phone || !password) {
            return res.status(400).json({
                success: false,
                message: "All fields are required"
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                success: false,
                message: "Password must contain at least 8 characters"
            });
        }

        // Create initial Admin
        const admin = await User.create({
            fullName,
            employeeId,
            email,
            phone,
            password,
            role: "admin",
            accountStatus: "active"
        });

        return res.status(201).json({
            success: true,
            message: "Initial Admin created successfully",
            admin: {
                id: admin._id,
                fullName: admin.fullName,
                email: admin.email,
                role: admin.role
            }
        });

    } catch (error) {
        console.error("Admin bootstrap error:", error);

        return res.status(500).json({
            success: false,
            message: "Admin creation failed"
        });
    }
};


module.exports = {
    registerUser,
    loginUser,
    getMe,
    bootstrapAdmin
};

