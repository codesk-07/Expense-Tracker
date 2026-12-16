
require('dotenv').config();

const express = require('express');
const cors = require('cors');
const path = require('path');


const sequelize = require('./utils/db-connection');

const expenseRoutes = require('./routes/expenseRoute');
const authRoutes = require('./routes/authRoutes');
const paymentRoutes = require('./routes/paymentRoutes');
const passwordRoutes = require('./routes/passwordRoutes');
const Expense = require('./models/expenses');
const User = require('./models/User');
const Order = require('./models/Order');
const ForgotPasswordRequest = require('./models/ForgotPasswordRequest');

const app = express();

// =====================================
// 1. MIDDLEWARE
// =====================================

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/password', passwordRoutes);
// =====================================
// 2. DATABASE ASSOCIATIONS
// =====================================

// One User can have many Expenses
User.hasMany(Expense, {
    foreignKey: {
        name: 'userId',
        allowNull: true
    },
    onDelete: 'SET NULL'
});

// One Expense belongs to one User
Expense.belongsTo(User, {
    foreignKey: {
        name: 'userId',
        allowNull: true
    }
});

User.hasMany(ForgotPasswordRequest);
ForgotPasswordRequest.belongsTo(User);

User.hasMany(Order, {
    foreignKey: 'userId',
    onDelete: 'CASCADE'
});

Order.belongsTo(User, {
    foreignKey: 'userId'
});

// =====================================
// 3. SERVE FRONTEND FILES
// =====================================

app.use(express.static(path.join(__dirname, 'public')));

// =====================================
// 4. API ROUTES
// =====================================

app.use('/auth', authRoutes);
app.use('/expenses', expenseRoutes);
app.use('/payment', paymentRoutes);


// =====================================
// 5. DATABASE CONNECTION & SERVER
// =====================================

const PORT = process.env.PORT || 3000;

sequelize.authenticate()
    .then(() => {
        console.log('Database connected successfully');

        return sequelize.sync();
    })
    .then(() => {
        console.log('Tables synchronized successfully');

        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });
    })
    .catch((error) => {
        console.error('Unable to connect to database:', error);
    });
