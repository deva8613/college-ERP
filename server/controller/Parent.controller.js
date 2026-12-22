
const Parent = require('../schema/Parent');
// CREATE PARENT
const createParent = async (req, res) => {
    try {
        const parent = new Parent(req.body);
        await parent.save();

        res.status(201).json({
            message: "Parent created successfully",
            data: parent
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// GET ALL PARENTS
const getParents = async (req, res) => {
    try {
        const parents = await Parent.find().populate('student');

        res.status(200).json(parents);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// GET PARENT BY ID
const getParentById = async (req, res) => {
    try {
        const parent = await Parent.findById(req.params.id).populate('student');

        if (!parent) {
            return res.status(404).json({ message: "Parent not found" });
        }

        res.status(200).json(parent);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// UPDATE PARENT
const updateParent = async (req, res) => {
    try {
        const parent = await Parent.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );

        if (!parent) {
            return res.status(404).json({ message: "Parent not found" });
        }

        res.status(200).json({
            message: "Parent updated successfully",
            data: parent
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// DELETE PARENT
const deleteParent = async (req, res) => {
    try {
        const parent = await Parent.findByIdAndDelete(req.params.id);

        if (!parent) {
            return res.status(404).json({ message: "Parent not found" });
        }

        res.status(200).json({ message: "Parent deleted successfully" });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

module.exports = {
    createParent,
    getParents,
    getParentById,
    updateParent,
    deleteParent
};
