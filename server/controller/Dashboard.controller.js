const Student = require('../schema/Student');
const Parent = require('../schema/Parent');
const Staff = require('../schema/Staff');
const Department = require('../schema/Department');

const getSummary = async (req, res, next) => {
    try {
        const [students, parents, staff, departments] = await Promise.all([
            Student.countDocuments(),
            Parent.countDocuments(),
            Staff.countDocuments(),
            Department.countDocuments()
        ]);

        return res.status(200).json({ students, parents, staff, departments });
    } catch (error) {
        return next(error);
    }
};

module.exports = { getSummary };
