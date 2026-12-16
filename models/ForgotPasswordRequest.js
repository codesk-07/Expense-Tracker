
const { DataTypes } = require('sequelize');
const sequelize = require('../utils/db-connection');

const ForgotPasswordRequest = sequelize.define('ForgotPasswordRequest', {
    id: {
        type: DataTypes.UUID,
        primaryKey: true,
        allowNull: false
    },
    isActive: {
        type: DataTypes.BOOLEAN,
        defaultValue: true,
        allowNull: false
    }
}, {
    tableName: 'ForgotPasswordRequests'
});

module.exports = ForgotPasswordRequest;
