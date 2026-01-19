const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const Customer = require('../models/Customer');
const Invoice = require('../models/Invoice');

// Get all customers with Financial Summary
router.get('/', async (req, res) => {
    try {
        const { search } = req.query;
        let matchStage = {};

        if (search) {
            matchStage = { name: { $regex: search, $options: 'i' } };
        }

        const customers = await Customer.aggregate([
            { $match: matchStage },
            {
                $lookup: {
                    from: 'invoices',
                    let: { custName: '$name' },
                    pipeline: [
                        { $match: { $expr: { $eq: ['$customerName', '$$custName'] } } }
                    ],
                    as: 'invoices'
                }
            },
            {
                $addFields: {
                    totalInvoices: { $size: '$invoices' },
                    totalSpent: { $sum: '$invoices.totalAmount' },
                    totalPaid: { $sum: '$invoices.paidAmount' },
                    pendingAmount: {
                        $subtract: [
                            { $sum: '$invoices.totalAmount' },
                            { $sum: '$invoices.paidAmount' }
                        ]
                    },
                    lastInvoiceDate: { $max: '$invoices.date' }
                }
            },
            {
                $project: {
                    invoices: 0 // Keep list view light
                }
            },
            { $sort: { lastInvoiceDate: -1 } }
        ]);

        res.json(customers);
    } catch (err) {
        console.error("Customer Fetch Error:", err);
        res.status(500).json({ message: err.message });
    }
});

// Create or Update Customer (Auto-save)
router.post('/', async (req, res) => {
    const { name, phone, address } = req.body;
    try {
        let customer = await Customer.findOne({ name });
        if (customer) {
            customer.phone = phone || customer.phone;
            customer.address = address || customer.address;
            await customer.save();
        } else {
            customer = new Customer({ name, phone, address });
            await customer.save();
        }
        res.status(201).json(customer);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// Get Single Customer with Full History
router.get('/:id', async (req, res) => {
    try {
        const customer = await Customer.aggregate([
            { $match: { _id: new mongoose.Types.ObjectId(req.params.id) } },
            {
                $lookup: {
                    from: 'invoices',
                    let: { custName: '$name' },
                    pipeline: [
                        { $match: { $expr: { $eq: ['$customerName', '$$custName'] } } }
                    ],
                    as: 'invoices'
                }
            },
            {
                $addFields: {
                    totalSpent: { $sum: '$invoices.totalAmount' },
                    totalPaid: { $sum: '$invoices.paidAmount' },
                    pendingAmount: {
                        $subtract: [
                            { $sum: '$invoices.totalAmount' },
                            { $sum: '$invoices.paidAmount' }
                        ]
                    }
                }
            }
        ]);

        if (!customer || customer.length === 0) {
            return res.status(404).json({ message: 'Customer not found' });
        }

        res.json(customer[0]);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;
