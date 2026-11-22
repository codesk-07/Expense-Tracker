
const { Model } = require('sequelize');
const Expense = require('../models/expenses');

// POST: Add Expense
const addExpense = async (req, res) => {
    try {
        const { amount, description, category } = req.body;

        const expense = await Expense.create({
            amount,
            description,
            category
        });

        res.status(201).json({
            message: "Expense added successfully",
            expense
        });

    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};


// GET: Fetch All Expenses
    const getExpenses = async (req, res) => {
    try {
        const expenses = await Expense.findAll();

        res.status(200).json(expenses);

    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

const updateExpense = async (req, res) => {
    try {
        const { id } = req.params;
        const { amount, description, category } = req.body;

        const expense = await Expense.findByPk(id);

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

const deleteExpense = async (req, res) => {
    try {
        const { id } = req.params;

        const expense = await Expense.findByPk(id);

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

module.exports ={
    addExpense,
    getExpenses,
    updateExpense,
    deleteExpense 
}