const express = require('express');
const cors = require('cors');
const path = require('path');

const sequelize = require('./utils/db-connection');
const expenseRoutes = require('./routes/expenseRoute');
const Expense = require('./models/expenses');

const app = express();

app.use(cors());
app.use(express.json());

app.use(express.static(path.join(__dirname, 'public')));

app.use('/expenses', expenseRoutes);

async function startServer() {
    try {
        await sequelize.authenticate();
        console.log('Database connected successfully');

        await sequelize.sync();
        console.log('Tables synchronized successfully');

        app.listen(3000, () => {
            console.log('Server running on port 3000');
        });

    } catch (error) {
        console.log('Error:', error);
    }
}

startServer();