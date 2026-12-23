
const express = require('express');
const router = express.Router();
const { requireAuthentication, requireRole } = require('../middleware/auth.middleware');

const {
    createParent,
    getParents,
    getParentById,
    updateParent,
    deleteParent
} = require('../controller/Parent.controller');

router.use(requireAuthentication, requireRole('admin'));

// CREATE PARENT
router.post('/add', createParent);

// GET ALL PARENTS
router.get('/', getParents);

// GET PARENT BY ID
router.get('/:id', getParentById);

// UPDATE PARENT
router.put('/:id', updateParent);
router.patch('/:id', updateParent);

// DELETE PARENT
router.delete('/:id', deleteParent);

module.exports = router;
