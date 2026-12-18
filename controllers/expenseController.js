

const Expense = require('../models/expenses');
const sequelize = require('../utils/db-connection');
const { suggestCategory } = require('../utils/gemini');
// POST: Add Expense


const addExpense = async (req, res) => {
    try {
        const { amount, description, note } = req.body;

        if (!amount || !description) {
            return res.status(400).json({
                message: 'Amount and description are required'
            });
        }

        // AI suggests category
        let category = await suggestCategory(description);

        console.log("AI Generated Category:", category);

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

        // Save expense using transaction
        const expense = await sequelize.transaction(async (t) => {
            return await Expense.create({
                amount,
                description,
                category,
                note,
                userId: req.userId
            }, { transaction: t });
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

        const expense = await sequelize.transaction(async (t) => {

            const expense = await Expense.findOne({
                where: {
                    id,
                    userId: req.userId
                },
                transaction: t
            });

            if (!expense) {
                return null;
            }

            await expense.update({
                amount,
                description,
                category
            }, { transaction: t });

            return expense;
        });

        if (!expense) {
            return res.status(404).json({
                message: 'Expense not found'
            });
        }

        res.status(200).json({
            message: 'Expense updated successfully',
            expense
        });

    } catch (error) {
        console.error('Update expense error:', error);

        res.status(500).json({
            message: 'Unable to update expense'
        });
    }
};



// DELETE: Delete Expense

const deleteExpense = async (req, res) => {
    try {
        const { id } = req.params;

        const deleted = await sequelize.transaction(async (t) => {

            const expense = await Expense.findOne({
                where: {
                    id,
                    userId: req.userId
                },
                transaction: t
            });

            if (!expense) {
                return false;
            }

            await expense.destroy({
                transaction: t
            });

            return true;
        });

        if (!deleted) {
            return res.status(404).json({
                message: 'Expense not found'
            });
        }

        res.status(200).json({
            message: 'Expense deleted successfully'
        });

    } catch (error) {
        console.error('Delete expense error:', error);

        res.status(500).json({
            message: 'Unable to delete expense'
        });
    }
};



module.exports = {
    addExpense,
    getExpenses,
    updateExpense,
    deleteExpense
};
