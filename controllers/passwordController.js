
const sequelize = require('../utils/db-connection');
const { v4: uuidv4 } = require('uuid');
const ForgotPasswordRequest = require('../models/ForgotPasswordRequest');
const User = require('../models/User');
const { sendEmail } = require('../utils/brevo');
const bcrypt = require('bcrypt');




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
    // Generate a unique reset ID
    const resetId = uuidv4();

    // Save the reset request in database
    await ForgotPasswordRequest.create({
        id: resetId,
        userId: user.id,
        isActive: true
    });

    // Create password reset link
    const resetLink = `http://localhost:3000/password/resetpassword/${resetId}`;

    // Send email
    await sendEmail(
        user.email,
        'Reset Your Password - Expense Tracker',
        `Hello! Click this link to reset your password: ${resetLink}`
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


const resetPasswordPage = async (req, res) => {
    try {
        const { id } = req.params;

        const request = await ForgotPasswordRequest.findOne({
            where: {
                id: id,
                isActive: true
            }
        });

        if (!request) {
            return res.status(400).send('Invalid or expired password reset link.');
        }

        res.send(`
            <h2>Reset Your Password</h2>

            <form action="/password/updatepassword/${id}" method="POST">
                <input
                    type="password"
                    name="newPassword"
                    placeholder="Enter new password"
                    required
                />

                <button type="submit">Update Password</button>
            </form>
        `);

    } catch (error) {
        console.error(error);
        res.status(500).send('Something went wrong.');
    }
};


const updatePassword = async (req, res) => {
    const t = await sequelize.transaction();

    try {
        const { id } = req.params;
        const { newPassword } = req.body;

        if (!newPassword) {
            await t.rollback();
            return res.status(400).send('New password is required.');
        }

        const request = await ForgotPasswordRequest.findOne({
            where: {
                id,
                isActive: true
            },
            transaction: t
        });

        if (!request) {
            await t.rollback();
            return res.status(400).send('Invalid or expired reset link.');
        }

        const hashedPassword = await bcrypt.hash(newPassword, 10);

    await User.update(
    { password: hashedPassword },
    {
        where: { id: request.UserId },
        transaction: t
    }
);

        await request.update(
            { isActive: false },
            { transaction: t }
        );

        await t.commit();

        res.send('Password updated successfully! You can now log in.');

    } catch (error) {
        await t.rollback();

        console.error('Update password error:', error);
        res.status(500).send('Unable to update password.');
    }
};


module.exports = { forgotPassword,
    resetPasswordPage ,
    updatePassword 
};
