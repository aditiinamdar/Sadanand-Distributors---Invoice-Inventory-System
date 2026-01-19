const express = require('express');
const router = express.Router();
const Invoice = require('../models/Invoice');

// Get all invoices
router.get('/', async (req, res) => {
    try {
        const invoices = await Invoice.find().sort({ date: -1 });
        res.json(invoices);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Create new invoice
router.post('/', async (req, res) => {
    const invoice = new Invoice({
        invoiceNumber: req.body.invoiceNumber,
        customerName: req.body.customerName,
        customerPhone: req.body.customerPhone,
        items: req.body.items,
        totalAmount: req.body.totalAmount,
        aiGenerated: req.body.aiGenerated || false
    });

    try {
        const newInvoice = await invoice.save();
        res.status(201).json(newInvoice);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// Get single invoice
router.get('/:id', async (req, res) => {
    try {
        const invoice = await Invoice.findById(req.params.id);
        if (!invoice) return res.status(404).json({ message: 'Invoice not found' });
        res.json(invoice);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Update invoice (e.g., mark as paid)
router.patch('/:id', async (req, res) => {
    try {
        const invoice = await Invoice.findById(req.params.id);
        if (!invoice) return res.status(404).json({ message: 'Invoice not found' });

        if (req.body.paymentStatus) {
            invoice.paymentStatus = req.body.paymentStatus;
        }
        if (req.body.paidAmount !== undefined) {
            invoice.paidAmount = req.body.paidAmount;
        }

        const updatedInvoice = await invoice.save();
        res.json(updatedInvoice);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

module.exports = router;
