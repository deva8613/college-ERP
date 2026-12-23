
const express = require('express');
const router = express.Router();

const {
    createStudent,
    getStudents,
    getStudentById,
    updateStudent,
    deleteStudent
} = require('../controller/Student.controller');

// CREATE STUDENT
router.post('/add', createStudent);

// GET ALL STUDENTS
router.get('/', getStudents);

// GET STUDENT BY ID
router.get('/:id', getStudentById);

// UPDATE STUDENT
router.put('/:id', updateStudent);
router.patch('/:id', updateStudent);

// DELETE STUDENT
router.delete('/:id', deleteStudent);

module.exports = router;
