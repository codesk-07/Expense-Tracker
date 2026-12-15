
const Expense = require('../models/expenses');
const { suggestCategory } = require('../utils/gemini');
// POST: Add Expense

const addExpense = async (req, res) => {
    try {
        const { amount, description } = req.body;

        if (!amount || !description) {
            return res.status(400).json({
                message: 'Amount and description are required'
            });
        }

        // Ask Gemini to suggest a category
        let category = await suggestCategory(description);
        console.log("AI Generated Category:", category);
        
        // Validate AI response
        const allowedCategories = [
            'Food',
            'Travel',
            'Shopping',
            'Bills',
            'Entertainment',
            'Healthcare',
            'Education',
            'Other'
        ];

        if (!allowedCategories.includes(category)) {
            category = 'Other';
        }

        // Save expense with AI-generated category
        const expense = await Expense.create({
            amount,
            description,
            category,
            userId: req.userId
        });

        res.status(201).json({
            message: 'Expense added successfully',
            expense
        });

    } catch (error) {
        console.error('AI expense error:', error);

        res.status(500).json({
            message: 'Unable to add expense'
        });
    }
};


// GET: Fetch Logged-in User's Expenses
const getExpenses = async (req, res) => {
    try {
        const expenses = await Expense.findAll({
            where: {
                userId: req.userId
            }
        });

        res.status(200).json(expenses);

    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};


// PUT: Update Expense
const updateExpense = async (req, res) => {
    try {
        const { id } = req.params;
        const { amount, description, category } = req.body;

        const expense = await Expense.findOne({
            where: {
                id,
                userId: req.userId
            }
        });

        if (!expense) {
            return res.status(404).json({
                message: 'Expense not found'
            });
        }

        await expense.update({
            amount,
            description,
            category
        });

        res.status(200).json({
            message: 'Expense updated successfully',
            expense
        });

    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};


// DELETE: Delete Expense
const deleteExpense = async (req, res) => {
    try {
        const { id } = req.params;

        const expense = await Expense.findOne({
            where: {
                id,
                userId: req.userId
            }
        });

        if (!expense) {
            return res.status(404).json({
                message: 'Expense not found'
            });
        }

        await expense.destroy();

        res.status(200).json({
            message: 'Expense deleted successfully'
        });

    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};


module.exports = {
    addExpense,
    getExpenses,
    updateExpense,
    deleteExpense
};
