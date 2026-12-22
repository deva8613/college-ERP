
const mongoose = require('mongoose');

const staffSchema = new mongoose.Schema({

    name: {
        type: String,
        required: true
    },

    department: {
        type: String,
        required: true
    },

    qualification: {
        type: String,
        required: true
    },

    experience: {
        type: Number,
        required: true
    }

});

const Staff = mongoose.model('Staff', staffSchema);

module.exports = Staff;
