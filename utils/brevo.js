
const sendEmail = async (to, subject, textContent) => {
    // Load Brevo SDK (supports your CommonJS project)
    const { BrevoClient } = await import('@getbrevo/brevo');

    const brevo = new BrevoClient({
        apiKey: process.env.BREVO_API_KEY
    });

    const response = await brevo.transactionalEmails.sendTransacEmail({
        sender: {
            name: 'Expense Tracker',
            email: process.env.BREVO_SENDER_EMAIL
        },
        to: [{ email: to }],
        subject,
        textContent
    });

    return response;
};

module.exports = { sendEmail };
