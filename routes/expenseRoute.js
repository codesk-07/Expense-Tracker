const express = require('express');
const authMiddleware = require('../middleware/authMiddleware');
const router = express.Router();

const expenseController = require('../controllers/expenseController');


router.post('/', authMiddleware, expenseController.addExpense);

router.get('/', authMiddleware, expenseController.getExpenses);

router.put('/:id', authMiddleware, expenseController.updateExpense);

router.delete('/:id', authMiddleware, expenseController.deleteExpense);


module.exports = router;