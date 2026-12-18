
const { DataTypes } = require('sequelize');
const sequelize = require('../utils/db-connection');

const Expense = sequelize.define('Expense', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },

    amount: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false
    },

    description: {
        type: DataTypes.STRING,
        allowNull: false
    },

    category: {
        type: DataTypes.STRING,
        allowNull: false
    },
    note: {
    type: DataTypes.STRING,
    allowNull: true
}
}, {
    tableName: 'expenses'
});

module.exports = Expense;
