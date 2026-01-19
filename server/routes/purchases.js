const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const Purchase = require('../models/Purchase');
const Product = require('../models/Product');

// Get all purchases
router.get('/', async (req, res) => {
    console.log('GET /api/purchases hit');
    try {
        const purchases = await Purchase.find().sort({ date: -1 });
        res.json(purchases);
    } catch (err) {
        console.error('Error fetching purchases:', err);
        res.status(500).json({ message: err.message });
    }
});

// Get single purchase by ID
router.get('/:id', async (req, res) => {
    try {
        const purchase = await Purchase.findById(req.params.id);
        if (!purchase) return res.status(404).json({ message: 'Purchase bill not found' });
        res.json(purchase);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Create Purchase Bill & Update Stock
router.post('/', async (req, res) => {
    const { billNumber, vendorName, date, items, totalAmount } = req.body;

    const session = await mongoose.startSession();
    session.startTransaction();

    try {
        // 1. Create Purchase Record
        const purchase = new Purchase({
            billNumber,
            vendorName,
            date,
            items,
            totalAmount
        });

        // 2. Update Product Stock & Details
        for (const item of items) {
            let product;

            // Try finding by ID first
            if (item.product) {
                product = await Product.findById(item.product).session(session);
            }

            // If not found by ID, try finding by Name
            if (!product && item.productName) {
                product = await Product.findOne({ name: item.productName }).session(session);
            }

            if (!product) {
                // Create new product
                product = new Product({
                    name: item.productName,
                    company: item.company || '',
                    category: 'General',
                    stock: 0,
                    price: item.sellingPrice || 0
                });
            }

            // Update fields
            product.stock += Number(item.quantity);
            product.batchNumber = item.batchNumber;
            product.expiryDate = item.expiryDate;
            product.purchaseRate = item.purchaseRate;
            product.mrp = item.mrp;
            product.gst = item.gst;
            if (item.company) product.company = item.company;
            if (item.sellingPrice) product.price = item.sellingPrice;

            await product.save({ session });
        }

        await purchase.save({ session });
        await session.commitTransaction();
        res.status(201).json(purchase);

    } catch (err) {
        await session.abortTransaction();
        console.error("Purchase Error:", err);
        res.status(400).json({ message: err.message });
    } finally {
        session.endSession();
    }
});

module.exports = router;
