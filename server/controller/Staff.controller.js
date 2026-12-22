
const Staff = require('../schema/Staff');
// CREATE STAFF
const createStaff = async (req, res) => {
    try {
        const staff = new Staff(req.body);
        await staff.save();

        res.status(201).json({
            message: "Staff created successfully",
            data: staff
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// GET ALL STAFF
const getStaff = async (req, res) => {
    try {
        const staff = await Staff.find();

        res.status(200).json(staff);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// GET STAFF BY ID
const getStaffById = async (req, res) => {
    try {
        const staff = await Staff.findById(req.params.id);

        if (!staff) {
            return res.status(404).json({ message: "Staff not found" });
        }

        res.status(200).json(staff);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// UPDATE STAFF
const updateStaff = async (req, res) => {
    try {
        const staff = await Staff.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );

        if (!staff) {
            return res.status(404).json({ message: "Staff not found" });
        }

        res.status(200).json({
            message: "Staff updated successfully",
            data: staff
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// DELETE STAFF
const deleteStaff = async (req, res) => {
    try {
        const staff = await Staff.findByIdAndDelete(req.params.id);

        if (!staff) {
            return res.status(404).json({ message: "Staff not found" });
        }

        res.status(200).json({ message: "Staff deleted successfully" });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

module.exports = {
    createStaff,
    getStaff,
    getStaffById,
    updateStaff,
    deleteStaff
};
