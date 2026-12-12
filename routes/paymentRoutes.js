
const express = require('express');
const router = express.Router();

const paymentController = require('../controllers/paymentController');
const authMiddleware = require('../middleware/authMiddleware');

// Create payment order
router.post('/create-order', authMiddleware, paymentController.createOrder);
router.get(
    '/verify/:orderId',
    authMiddleware,
    paymentController.verifyPayment
);

module.exports = router;
