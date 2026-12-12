
const cashfree = require('../utils/cashfree');
const Order = require('../models/Order');
const User = require('../models/User');

const createOrder = async (req, res) => {
    let orderId;

    try {
        const user = await User.findByPk(req.userId);

        if (!user) {
            return res.status(404).json({
                message: 'User not found'
            });
        }

        if (user.isPremium) {
            return res.status(400).json({
                message: 'You are already a Premium member'
            });
        }

        const amount = 499;

        orderId = `order_${Date.now()}_${user.id}`;

        // 1. Save order in our database
        await Order.create({
            orderId,
            userId: user.id,
            amount,
            status: 'PENDING'
        });

        // 2. Create order with Cashfree
        const request = {
            order_id: orderId,
            order_amount: amount,
            order_currency: 'INR',

            customer_details: {
                customer_id: String(user.id),
                customer_name: user.name,
                customer_email: user.email,
                customer_phone: '9999999999'
            },

            order_meta: {
                return_url: `http://localhost:3000/?order_id=${orderId}`
            }
        };

        const response = await cashfree.PGCreateOrder(request);

        // 3. Send payment session to frontend
        res.status(200).json({
            message: 'Order created successfully',
            orderId,
            paymentSessionId: response.data.payment_session_id
        });

    } catch (error) {
        console.error(
            'CREATE ORDER ERROR:',
            error.response?.data || error.message
        );

        if (orderId) {
            await Order.update(
                { status: 'FAILED' },
                { where: { orderId, status: 'PENDING' } }
            );
        }

        res.status(500).json({
            message: 'Unable to create payment order'
        });
    }
};




const verifyPayment = async (req, res) => {
    try {
        const { orderId } = req.params;

        // Find order belonging to the logged-in user
        const order = await Order.findOne({
            where: {
                orderId,
                userId: req.userId
            }
        });

        if (!order) {
            return res.status(404).json({
                message: 'Order not found'
            });
        }

        // Avoid processing an already completed order
        if (order.status === 'SUCCESSFUL') {
            return res.status(200).json({
                message: 'Transaction successful',
                status: 'SUCCESSFUL'
            });
        }

        // Fetch payment details from Cashfree
        const response = await cashfree.PGOrderFetchPayments(orderId);
        const payments = response.data;

        // Check whether any payment was successful
        const successfulPayment = payments.find(
            payment =>
                payment.payment_status === 'SUCCESS' &&
                payment.order_id === orderId &&
                Number(payment.order_amount) === Number(order.amount)
        );

        if (successfulPayment) {
            await order.update({
                status: 'SUCCESSFUL'
            });

            await User.update(
                { isPremium: true },
                { where: { id: req.userId } }
            );

            return res.status(200).json({
                message: 'Transaction successful! You are now a Premium member.',
                status: 'SUCCESSFUL'
            });
        }

        // Check whether any payment is still pending
        const pendingPayment = payments.some(
            payment => payment.payment_status === 'PENDING'
        );

        if (pendingPayment) {
            return res.status(200).json({
                message: 'Payment is still processing. Please check again.',
                status: 'PENDING'
            });
        }

        // Mark failed only when Cashfree reports payment attempts
        // and all of them have failed.
        if (
            payments.length > 0 &&
            payments.every(payment => payment.payment_status === 'FAILED')
        ) {
            await order.update({
                status: 'FAILED'
            });

            return res.status(200).json({
                message: 'TRANSACTION FAILED',
                status: 'FAILED'
            });
        }

        return res.status(200).json({
            message: 'Payment status is not final yet. Please check again.',
            status: 'PENDING'
        });

    } catch (error) {
        console.error(
            'VERIFY PAYMENT ERROR:',
            error.response?.data || error.message
        );

        res.status(500).json({
            message: 'Payment verification failed'
        });
    }
};

module.exports = { createOrder ,
    verifyPayment
};
