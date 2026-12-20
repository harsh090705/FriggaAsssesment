
const mongoose = require("mongoose");

const departmentSchema = new mongoose.Schema(
    {
        departmentName: {
            type: String,
            required: true,
            unique: true,
            trim: true
        },

        departmentCode: {
            type: String,
            required: true,
            unique: true,
            uppercase: true,
            trim: true
        },

        description: {
            type: String,
            default: "",
            trim: true
        },

        manager: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            default: null
        },

        actingManager: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            default: null
        },

        isActive: {
            type: Boolean,
            default: true
        }
    },
    {
        timestamps: true
    }
);

// A manager can be the permanent manager of only one department.
departmentSchema.index(
    { manager: 1 },
    {
        unique: true,
        partialFilterExpression: {
            manager: { $type: "objectId" }
        }
    }
);

module.exports = mongoose.model("Department", departmentSchema);
