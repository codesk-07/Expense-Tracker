
const Expense = require('../models/expenses');

// POST: Add Expense
const addExpense = async (req, res) => {
    try {
        const { amount, description, category } = req.body;

        console.log("Received expense:", req.body);
        console.log("Logged-in user ID:", req.userId);

        const expense = await Expense.create({
            amount,
            description,
            category,
            userId: req.userId
        });

        console.log("Expense created:", expense.toJSON());

        res.status(201).json({
            message: 'Expense added successfully',
            expense
        });

    } catch (error) {
        console.error("ADD EXPENSE ERROR:", error);

        res.status(500).json({
            message: 'Failed to add expense',
            error: error.message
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
