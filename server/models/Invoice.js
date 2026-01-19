const mongoose = require('mongoose');

const invoiceSchema = new mongoose.Schema({
    invoiceNumber: { type: String, required: true, unique: true },
    customerName: { type: String, required: true },
    customerPhone: { type: String },
    items: [{
        product: { type: String, required: true }, // Store name directly for simplicity or ObjectId if linking
        brand: { type: String },
        mrp: { type: Number },
        gst: { type: Number },
        quantity: { type: Number, required: true },
        unitPrice: { type: Number, required: true },
        total: { type: Number, required: true }
    }],
    totalAmount: { type: Number, required: true },
    date: { type: Date, default: Date.now },
    paymentStatus: { type: String, enum: ['Paid', 'Unpaid', 'Partial'], default: 'Unpaid' },
    paidAmount: { type: Number, default: 0 },
    aiGenerated: { type: Boolean, default: false }
});

module.exports = mongoose.model('Invoice', invoiceSchema);
