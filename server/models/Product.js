const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
    name: { type: String, required: true },
    company: { type: String }, // New
    category: { type: String, required: true }, // New
    batchNumber: { type: String }, // Optional, specific to batch
    expiryDate: { type: Date }, // Optional, specific to batch
    price: { type: Number, required: true }, // Selling Price
    purchaseRate: { type: Number }, // New
    mrp: { type: Number }, // New
    gst: { type: Number }, // New
    stock: { type: Number, required: true, default: 0 }
});

module.exports = mongoose.model('Product', productSchema);
