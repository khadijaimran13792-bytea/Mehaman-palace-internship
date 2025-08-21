const express = require('express');
const router = express.Router();
const Stripe = require('stripe');
const stripe = Stripe('sk_test_51RyUZ9IoG1pwukA0gUBhhAeO0h8QuCW1TwIQJWCJmQUt3dIy65aPho31gDeea1lca1sJMKFbwIVYMSMlPjy24x7s00BZwqhl2L');

// Create Payment Intent
router.post('/create-payment-intent', async (req, res) => {
  try {
    const { amount, currency } = req.body; // amount in cents (e.g. $10 = 1000)

    const paymentIntent = await stripe.paymentIntents.create({
      amount,
      currency,
      automatic_payment_methods: { enabled: true },
    });

    res.json({ clientSecret: paymentIntent.client_secret });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Payment creation failed' });
  }
});

module.exports = router;
