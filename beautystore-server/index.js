require('dotenv').config()
const express = require('express')
const cors = require('cors')
const router = require('./routes/routing')
require('./config/db')
const path = require('path')
const fs = require('fs');
const { uploadRoot, productUploadRoot } = require('./config/uploadPaths');

//create server using express
const beautystoreServer = express()

//enable cors in express server
beautystoreServer.use(cors())

//enable json in express server
beautystoreServer.use(express.json())

// Enable URL-encoded data parsing (required for form data)
beautystoreServer.use(express.urlencoded({ extended: true }))

// Import routes
const beauticianRoutes = require('./routes/beauticianRoutes');
const productRoutes = require('./routes/productRoutes'); // ADD THIS LINE

// Serve uploaded files statically (MUST BE BEFORE ROUTES)
beautystoreServer.use('/uploads', express.static(uploadRoot))

// Register routes
beautystoreServer.use(beauticianRoutes);
beautystoreServer.use('/api', productRoutes); // ADD THIS LINE
beautystoreServer.use(router);

// Create uploads directories if they don't exist
const uploadsDir = uploadRoot;
const productsDir = productUploadRoot;

if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
    console.log('✅ Uploads directory created');
}

if (!fs.existsSync(productsDir)) {
    fs.mkdirSync(productsDir, { recursive: true });
    console.log('✅ Products uploads directory created');
}

// Error handling middleware
beautystoreServer.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({
        success: false,
        message: 'Something went wrong!',
        error: err.message
    });
});
beautystoreServer.post('/api/create-payment-intent', async (req, res, next) => {
  try {
    if (!process.env.STRIPE_SECRET_KEY) {
      return res.status(500).json({ message: 'Stripe secret key is not configured' });
    }
    const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
    const { amount } = req.body;
    const paymentIntent = await stripe.paymentIntents.create({
      amount,
      currency: 'usd',
    });
    res.json({ clientSecret: paymentIntent.client_secret });
  } catch (err) {
    next(err);
  }
});

// Resolve http get request to http://localhost:3000/
beautystoreServer.get('/', (req, res) => {
    res.status(200).send(`<h1>BEAUTY SERVER STARTED AND WAITING FOR CLIENT REQUEST SUCCESS</h1>`)
})

// Start server
const PORT = process.env.PORT || 3000;
if (!process.env.VERCEL) {
beautystoreServer.listen(PORT, () => {
    console.log(`✅ Server running on port ${PORT}`);
    console.log(`📁 Uploads directory: ${path.join(__dirname, 'uploads')}`);
    console.log(`📁 Products directory: ${path.join(__dirname, 'uploads/products')}`);
    console.log(`🛍️  Product API available at: http://localhost:${PORT}/api/products`);
});
}

module.exports = beautystoreServer;
