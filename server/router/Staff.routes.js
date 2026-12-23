
const express = require('express');
const router = express.Router();

const {
    createStaff,
    getStaff,
    getStaffById,
    updateStaff,
    deleteStaff
} = require('../controller/Staff.controller');

router.post('/add', createStaff);

router.get('/', getStaff);

router.get('/:id', getStaffById);

router.put('/:id', updateStaff);
router.patch('/:id', updateStaff);

router.delete('/:id', deleteStaff);

module.exports = router;
