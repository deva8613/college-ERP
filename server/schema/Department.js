
const mongoose = require('mongoose');

const departmentSchema = new mongoose.Schema({

    name: {
        type: String,
        required: true
    },

    student: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Student',
        required: true
    },

    staff: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Staff',
        required: true
    },

    code: {
        type: String,
        required: true
    }

});

const Department = mongoose.model('Department', departmentSchema);

module.exports = Department;
