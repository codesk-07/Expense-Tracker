
const User = require('../models/User');
const { sendEmail } = require('../utils/brevo');

const forgotPassword = async (req, res) => {
    try {
        const { email } = req.body;

        if (!email) {
            return res.status(400).json({
                message: 'Email is required'
            });
        }

        const user = await User.findOne({
            where: { email }
        });

        if (user) {
            await sendEmail(
                user.email,
                'Forgot Password - Expense Tracker',
                'Hello! This is a test email from your Expense Tracker application.'
            );
        }

        res.status(200).json({
            message: 'If an account exists with this email, an email has been sent.'
        });

    } catch (error) {
        console.error('Forgot password error:', error);

        res.status(500).json({
            message: 'Unable to send email. Please try again.'
        });
    }
};

module.exports = { forgotPassword };
