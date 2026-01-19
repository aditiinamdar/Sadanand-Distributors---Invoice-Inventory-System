const mongoose = require('mongoose');

const purchaseSchema = new mongoose.Schema({
    billNumber: { type: String, required: true },
    vendorName: { type: String },
    date: { type: Date, default: Date.now },
    items: [{
        product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
        productName: { type: String }, // Snapshot
        company: { type: String },
        batchNumber: { type: String },
        expiryDate: { type: Date },
        quantity: { type: Number, required: true },
        purchaseRate: { type: Number, required: true },
        mrp: { type: Number },
        gst: { type: Number },
        amount: { type: Number } // quantity * purchaseRate
    }],
    totalAmount: { type: Number, required: true },
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Purchase', purchaseSchema);
