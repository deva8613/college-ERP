
const Department = require('../schema/Department');
// CREATE DEPARTMENT
const createDepartment = async (req, res) => {
    try {
        const department = new Department(req.body);
        await department.save();

        res.status(201).json({
            message: "Department created successfully",
            data: department
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// GET ALL DEPARTMENTS
const getDepartments = async (req, res) => {
    try {
        const departments = await Department.find()
            .populate('student')
            .populate('staff');

        res.status(200).json(departments);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// GET DEPARTMENT BY ID
const getDepartmentById = async (req, res) => {
    try {
        const department = await Department.findById(req.params.id)
            .populate('student')
            .populate('staff');

        if (!department) {
            return res.status(404).json({ message: "Department not found" });
        }

        res.status(200).json(department);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// UPDATE DEPARTMENT
const updateDepartment = async (req, res) => {
    try {
        const department = await Department.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );

        if (!department) {
            return res.status(404).json({ message: "Department not found" });
        }

        res.status(200).json({
            message: "Department updated successfully",
            data: department
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// DELETE DEPARTMENT
const deleteDepartment = async (req, res) => {
    try {
        const department = await Department.findByIdAndDelete(req.params.id);

        if (!department) {
            return res.status(404).json({ message: "Department not found" });
        }

        res.status(200).json({ message: "Department deleted successfully" });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

module.exports = {
    createDepartment,
    getDepartments,
    getDepartmentById,
    updateDepartment,
    deleteDepartment
};
