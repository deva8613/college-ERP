
const express = require('express');
const router = express.Router();
const { requireAuthentication, requireRole } = require('../middleware/auth.middleware');

const {
    createDepartment,
    getDepartments,
    getDepartmentById,
    updateDepartment,
    deleteDepartment
} = require('../controller/Department.controller');

router.use(requireAuthentication, requireRole('admin'));

router.post('/add', createDepartment);
router.get('/', getDepartments);
router.get('/:id', getDepartmentById);
router.put('/:id', updateDepartment);
router.patch('/:id', updateDepartment);
router.delete('/:id', deleteDepartment);

module.exports = router;
