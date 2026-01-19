import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { Sparkles, Save, Plus, Trash2, User, Box, Calculator, X, ChevronDown, Check } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const CreateInvoice = () => {
    const navigate = useNavigate();
    const [aiPrompt, setAiPrompt] = useState('');
    const [aiLoading, setAiLoading] = useState(false);

    // Autocomplete States
    const [customers, setCustomers] = useState([]);
    const [products, setProducts] = useState([]);
    const [showCustomerSuggestions, setShowCustomerSuggestions] = useState(false);

    // Add Item Modal State
    const [isAddItemOpen, setIsAddItemOpen] = useState(false);
    const [currentItem, setCurrentItem] = useState({
        product: '',
        productId: '',
        brand: '',
        mrp: 0,
        gst: 0,
        stock: 0,
        purchaseRate: 0,
        margin: 15, // Default 15%
        sellingPrice: 0,
        quantity: 1
    });

    const [formData, setFormData] = useState({
        invoiceNumber: `INV-${Date.now()}`,
        customerName: '',
        customerPhone: '',
        items: [],
        aiGenerated: false
    });

    // Fetch Products on Mount
    useEffect(() => {
        fetchProducts();
    }, []);

    const fetchProducts = async () => {
        try {
            const res = await axios.get('http://localhost:5000/api/products');
            setProducts(res.data);
        } catch (err) {
            console.error("Failed to fetch products", err);
        }
    };

    // Customer Autocomplete Search
    const searchCustomers = async (query) => {
        if (query.length < 2) {
            setCustomers([]);
            return;
        }
        try {
            const res = await axios.get(`http://localhost:5000/api/customers?search=${query}`);
            setCustomers(res.data);
            setShowCustomerSuggestions(true);
        } catch (err) {
            console.error(err);
        }
    };

    const handleCustomerSelect = (customer) => {
        setFormData(prev => ({
            ...prev,
            customerName: customer.name,
            customerPhone: customer.phone || ''
        }));
        setShowCustomerSuggestions(false);
    };

    const handleCustomerChange = (e) => {
        const val = e.target.value;
        setFormData(prev => ({ ...prev, customerName: val }));
        searchCustomers(val);
    };

    // --- New Add Item Logic ---

    const openAddItem = () => {
        setCurrentItem({
            product: '',
            productId: '',
            brand: '',
            mrp: 0,
            gst: 0,
            stock: 0,
            purchaseRate: 0,
            margin: 15,
            sellingPrice: 0,
            quantity: 1
        });
        setIsAddItemOpen(true);
    };

    const handleProductSearchSelect = (productName) => {
        const product = products.find(p => p.name === productName);
        if (product) {
            const pRate = product.purchaseRate || product.price || 0; // Fallback to selling price as base if no purchase rate
            // Calculate default 15% margin
            const sPrice = Math.round(pRate * (1 + 0.15));

            setCurrentItem(prev => ({
                ...prev,
                product: product.name,
                productId: product._id,
                brand: product.company || '',
                mrp: product.mrp || 0,
                gst: product.gst || 0,
                stock: product.stock || 0,
                purchaseRate: pRate,
                sellingPrice: sPrice,
                margin: 15 // Reset to default
            }));
        } else {
            setCurrentItem(prev => ({ ...prev, product: productName, stock: 0, purchaseRate: 0, sellingPrice: 0 }));
        }
    };

    const handleMarginChange = (margin) => {
        const newPrice = Math.round(currentItem.purchaseRate * (1 + margin / 100));
        setCurrentItem(prev => ({
            ...prev,
            margin: margin,
            sellingPrice: newPrice
        }));
    };

    const confirmAddItem = () => {
        if (!currentItem.product) return;

        const newItem = {
            product: currentItem.product,
            brand: currentItem.brand,
            mrp: currentItem.mrp,
            gst: currentItem.gst,
            quantity: currentItem.quantity,
            unitPrice: currentItem.sellingPrice,
            // Calculate total with GST percentage logic
            total: (currentItem.quantity * currentItem.sellingPrice) * (1 + (currentItem.gst || 0) / 100)
        };

        setFormData(prev => ({
            ...prev,
            items: [...prev.items, newItem]
        }));
        setIsAddItemOpen(false);
    };

    const removeItem = (index) => {
        setFormData({
            ...formData,
            items: formData.items.filter((_, i) => i !== index)
        });
    };

    const calculateTotal = () => {
        return formData.items.reduce((sum, item) => sum + (item.total || 0), 0);
    };

    // Save Customer (Auto-save logic)
    const saveCustomer = async () => {
        if (!formData.customerName) return;
        try {
            await axios.post('http://localhost:5000/api/customers', {
                name: formData.customerName,
                phone: formData.customerPhone
            });
        } catch (err) {
            console.error("Failed to auto-save customer", err);
        }
    };

    const handleAiGenerate = async () => {
        if (!aiPrompt) return;
        setAiLoading(true);
        try {
            const res = await axios.post('http://localhost:5000/api/ai/parse', { text: aiPrompt });
            const data = res.data;

            setFormData(prev => ({
                ...prev,
                customerName: data.customerName || prev.customerName,
                customerPhone: data.customerPhone || prev.customerPhone,
                items: data.items || prev.items,
                aiGenerated: true
            }));
        } catch (error) {
            console.error('AI Error:', error);
            alert('Failed to generate invoice from AI.');
        } finally {
            setAiLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            // 1. Auto-save current customer
            await saveCustomer();

            // 2. Save Invoice
            await axios.post('http://localhost:5000/api/invoices', {
                ...formData,
                totalAmount: calculateTotal()
            });
            navigate('/');
        } catch (error) {
            console.error('Error creating invoice:', error);
        }
    };

    return (
        <div className="max-w-6xl mx-auto space-y-8 animate-fade-in relative pb-20">
            {/* Header */}
            <div className="flex justify-between items-end animate-slide-up">
                <div>
                    <h2 className="text-4xl font-bold tracking-tight text-slate-800">
                        New Invoice
                    </h2>
                    <p className="text-slate-500 mt-2 text-lg">Create and manage patient bills seamlessly.</p>
                </div>
                <div className="text-right">
                    <p className="text-sm font-semibold text-slate-400 uppercase tracking-widest">Invoice Date</p>
                    <p className="text-xl font-bold text-slate-800">{new Date().toLocaleDateString()}</p>
                </div>
            </div>

            {/* AI Assistant */}
            <div className="glass-card p-1 bg-gradient-to-r from-indigo-500/10 to-purple-500/10 border-indigo-100/50 animate-slide-up delay-100">
                <div className="bg-white/60 backdrop-blur-md rounded-[1.4rem] p-6 flex flex-col md:flex-row gap-6 items-start">
                    <div className="p-3 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl shadow-lg shadow-indigo-500/30 text-white shrink-0">
                        <Sparkles className="h-6 w-6" />
                    </div>
                    <div className="flex-1 w-full space-y-3">
                        <h3 className="font-bold text-lg text-slate-800">AI Quick Fill</h3>
                        <p className="text-slate-500 text-sm">Paste a prescription or type loose notes. Our AI will structure it instantly.</p>
                        <div className="relative">
                            <textarea
                                value={aiPrompt}
                                onChange={(e) => setAiPrompt(e.target.value)}
                                placeholder="e.g., 'invoice for City Pharmacy: 12 strips of Dolo, 5 boxes of Bandages...'"
                                className="w-full rounded-xl border-none bg-white p-4 pr-32 shadow-inner text-slate-700 placeholder-slate-400 focus:ring-2 focus:ring-indigo-500/20 resize-none h-24 transition-all"
                            />
                            <button
                                onClick={handleAiGenerate}
                                disabled={aiLoading || !aiPrompt}
                                className="absolute bottom-3 right-3 px-4 py-2 bg-slate-900 text-white rounded-lg text-sm font-semibold hover:bg-slate-800 disabled:opacity-50 transition-all flex items-center gap-2"
                            >
                                {aiLoading ? <span className="animate-pulse">Processing...</span> : "Generate"}
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6 animate-slide-up delay-200">

                {/* Customer Section */}
                <div className="glass-card p-8">
                    <h3 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-2">
                        <User className="h-5 w-5 text-indigo-500" /> Pharmacy Details
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div className="space-y-4 relative group">
                            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Pharmacy Name</label>
                            <input
                                required
                                type="text"
                                value={formData.customerName}
                                onChange={handleCustomerChange}
                                onBlur={() => setTimeout(() => setShowCustomerSuggestions(false), 200)}
                                className="input-modern w-full px-4 py-3 text-lg font-medium text-slate-800 placeholder-slate-300"
                                placeholder="Search or type name..."
                            />
                            {/* Suggestions Dropdown */}
                            {showCustomerSuggestions && customers.length > 0 && (
                                <div className="absolute z-20 w-full bg-white/90 backdrop-blur-xl border border-white/50 rounded-2xl shadow-2xl mt-2 max-h-60 overflow-auto custom-scrollbar animate-fade-in">
                                    {customers.map((c) => (
                                        <div
                                            key={c._id}
                                            className="px-5 py-4 hover:bg-indigo-50/50 cursor-pointer border-b border-gray-100 last:border-none transition-colors"
                                            onClick={() => handleCustomerSelect(c)}
                                        >
                                            <div className="font-bold text-slate-800">{c.name}</div>
                                            <div className="text-xs text-indigo-500 font-medium mt-0.5">{c.phone}</div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                        <div className="space-y-4">
                            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Phone Number</label>
                            <input
                                type="text"
                                value={formData.customerPhone}
                                onChange={(e) => setFormData({ ...formData, customerPhone: e.target.value })}
                                className="input-modern w-full px-4 py-3 text-lg font-medium text-slate-800 placeholder-slate-300"
                                placeholder="+91..."
                            />
                        </div>
                    </div>
                </div>

                {/* Items Section */}
                <div className="glass-card p-1 overflow-hidden">
                    <div className="bg-white/50 p-6 border-b border-white/50 flex justify-between items-center">
                        <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                            <Box className="h-5 w-5 text-indigo-500" /> Items
                        </h3>
                        <button
                            type="button"
                            onClick={openAddItem}
                            className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-xl text-sm font-bold shadow-lg shadow-indigo-500/20 hover:scale-105 transition-all flex items-center gap-2"
                        >
                            <Plus className="h-4 w-4" /> Add Item
                        </button>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead className="bg-indigo-50/50 text-indigo-900/50 text-xs uppercase tracking-wider font-semibold">
                                <tr>
                                    <th className="px-8 py-5 rounded-tl-xl">Product</th>
                                    <th className="px-6 py-5">Brand</th>
                                    <th className="px-6 py-5 text-right">MRP</th>
                                    <th className="px-6 py-5 text-right">GST</th>
                                    <th className="px-6 py-5 text-center">Qty</th>
                                    <th className="px-6 py-5 text-right">Price</th>
                                    <th className="px-8 py-5 text-right rounded-tr-xl">Total</th>
                                    <th className="px-4 py-5 w-10"></th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-indigo-50/50">
                                {formData.items.map((item, index) => (
                                    <tr key={index} className="group hover:bg-white/40 transition-colors">
                                        <td className="px-8 py-5 font-bold text-slate-800">{item.product}</td>
                                        <td className="px-6 py-5 text-slate-500 text-sm">{item.brand || '-'}</td>
                                        <td className="px-6 py-5 text-right text-slate-500 text-sm font-mono">₹{item.mrp || '-'}</td>
                                        <td className="px-6 py-5 text-right text-slate-500 text-sm">{item.gst ? `${item.gst}%` : '-'}</td>
                                        <td className="px-6 py-5 text-center">
                                            <span className="bg-white border border-slate-200 px-3 py-1 rounded-lg text-sm font-bold text-slate-700 shadow-sm">
                                                {item.quantity}
                                            </span>
                                        </td>
                                        <td className="px-6 py-5 text-right text-slate-600 font-mono">₹{item.unitPrice}</td>
                                        <td className="px-8 py-5 text-right font-bold text-indigo-600 font-mono text-lg">
                                            ₹{(item.total).toLocaleString(undefined, { maximumFractionDigits: 2 })}
                                        </td>
                                        <td className="px-4 py-5 text-right">
                                            <button type="button" onClick={() => removeItem(index)} className="text-slate-300 hover:text-rose-500 transition-colors p-2 hover:bg-rose-50 rounded-lg">
                                                <Trash2 className="h-4 w-4" />
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                                {formData.items.length === 0 && (
                                    <tr>
                                        <td colSpan="8" className="p-16 text-center">
                                            <div className="flex flex-col items-center justify-center text-slate-300">
                                                <Box className="h-12 w-12 mb-3 opacity-50" />
                                                <p className="text-lg font-medium">Cart is empty</p>
                                                <p className="text-sm">Click "Add Item" to start billing</p>
                                            </div>
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Footer Total */}
                <div className="glass-card p-8 flex flex-col md:flex-row justify-between items-center gap-8 bg-slate-900 border-none text-white shadow-2xl shadow-indigo-900/20">
                    <div className="text-slate-400 text-sm">
                        <p>Verify all details before saving.</p>
                        <p>Invoice generated will be final.</p>
                    </div>
                    <div className="flex items-center gap-10">
                        <div className="text-right">
                            <span className="text-indigo-300 text-xs font-bold uppercase tracking-widest block mb-1">Grand Total</span>
                            <span className="text-5xl font-bold tracking-tight font-mono">₹{Math.round(calculateTotal()).toLocaleString()}</span>
                        </div>
                        <button
                            type="submit"
                            disabled={formData.items.length === 0}
                            className="bg-white text-slate-900 px-8 py-4 rounded-xl font-bold hover:bg-indigo-50 hover:scale-105 active:scale-95 transition-all flex items-center gap-3 disabled:opacity-50 disabled:scale-100 disabled:cursor-not-allowed"
                        >
                            <Save className="h-5 w-5" />
                            Create Invoice
                        </button>
                    </div>
                </div>
            </form>

            {/* Add Item Modal */}
            {isAddItemOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-md animate-fade-in" onClick={() => setIsAddItemOpen(false)}></div>
                    <div className="relative glass-card w-full max-w-xl overflow-hidden animate-slide-up shadow-2xl scale-100">
                        <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-white/50">
                            <div>
                                <h3 className="text-xl font-bold text-slate-800">Add Product</h3>
                                <p className="text-xs text-slate-500 mt-0.5">Search inventory and set pricing</p>
                            </div>
                            <button onClick={() => setIsAddItemOpen(false)} className="p-2 hover:bg-slate-100 rounded-full transition-colors text-slate-400 hover:text-slate-600">
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        <div className="p-8 space-y-8">
                            {/* Product Select */}
                            <div className="space-y-3">
                                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Product Name</label>
                                <div className="relative">
                                    <input
                                        list="modal-product-list"
                                        type="text"
                                        value={currentItem.product}
                                        onChange={(e) => handleProductSearchSelect(e.target.value)}
                                        className="input-modern w-full px-4 py-3 text-lg font-bold text-slate-800"
                                        placeholder="Type to search..."
                                        autoFocus
                                    />
                                    <datalist id="modal-product-list">
                                        {products.map(p => (
                                            <option key={p._id} value={p.name} />
                                        ))}
                                    </datalist>
                                    <ChevronDown className="absolute right-4 top-3.5 h-5 w-5 text-slate-400 pointer-events-none" />
                                </div>

                                {currentItem.productId && (
                                    <div className="flex flex-wrap gap-2 animate-fade-in">
                                        <span className={`px-2.5 py-1 rounded-lg text-xs font-bold ring-1 ring-inset ${currentItem.stock > 0 ? 'bg-emerald-50 text-emerald-700 ring-emerald-600/20' : 'bg-rose-50 text-rose-700 ring-rose-600/20'}`}>
                                            {currentItem.stock > 0 ? `In Stock: ${currentItem.stock}` : 'Out of Stock'}
                                        </span>
                                        <span className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-600 text-xs font-bold">
                                            Brand: {currentItem.brand || 'N/A'}
                                        </span>
                                        <span className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-600 text-xs font-bold">
                                            MRP: ₹{currentItem.mrp || 'N/A'}
                                        </span>
                                        <span className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-600 text-xs font-bold">
                                            GST: {currentItem.gst ? `${currentItem.gst}%` : 'N/A'}
                                        </span>
                                        <span className="px-2.5 py-1 rounded-lg bg-blue-50 text-blue-700 ring-1 ring-inset ring-blue-700/10 text-xs font-bold">
                                            Buy: ₹{currentItem.purchaseRate}
                                        </span>
                                    </div>
                                )}
                            </div>

                            {/* Two Col Grid */}
                            <div className="grid grid-cols-2 gap-8">
                                {/* Quantity */}
                                <div className="space-y-3">
                                    <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Quantity</label>
                                    <input
                                        type="number"
                                        min="1"
                                        value={currentItem.quantity}
                                        onChange={(e) => setCurrentItem({ ...currentItem, quantity: Number(e.target.value) })}
                                        className="input-modern w-full px-4 py-3 text-2xl font-bold text-slate-800"
                                    />
                                </div>

                                {/* Final Price */}
                                <div className="space-y-3">
                                    <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Selling Price / Unit</label>
                                    <div className="relative">
                                        <span className="absolute left-4 top-3.5 text-lg font-bold text-slate-400">₹</span>
                                        <input
                                            type="number"
                                            value={currentItem.sellingPrice}
                                            onChange={(e) => setCurrentItem({ ...currentItem, sellingPrice: Number(e.target.value) })}
                                            className="input-modern w-full pl-8 pr-4 py-3 text-2xl font-bold text-indigo-600"
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* Margin Selector */}
                            <div className="p-4 rounded-xl bg-indigo-50/50 border border-indigo-100">
                                <div className="flex justify-between items-center mb-4">
                                    <label className="text-xs font-bold text-indigo-900 flex items-center gap-1">
                                        <Calculator className="h-3 w-3" /> Quick Margin
                                    </label>
                                    <span className="text-xs font-bold text-indigo-400">
                                        Suggest: ₹{Math.round(currentItem.purchaseRate * (1 + currentItem.margin / 100))}
                                    </span>
                                </div>
                                <div className="flex gap-2">
                                    {[15, 30, 45, 60].map((m) => (
                                        <button
                                            key={m}
                                            type="button"
                                            onClick={() => handleMarginChange(m)}
                                            className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${currentItem.margin === m
                                                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/30'
                                                : 'bg-white text-indigo-600 border border-indigo-100 hover:bg-indigo-50'}`}
                                        >
                                            {m}%
                                        </button>
                                    ))}
                                </div>
                            </div>

                        </div>

                        <div className="p-6 border-t border-gray-100 bg-gray-50 flex gap-4">
                            <button
                                onClick={() => setIsAddItemOpen(false)}
                                className="flex-1 px-4 py-3 bg-white text-slate-700 border border-gray-200 rounded-xl font-bold hover:bg-gray-50 transition-colors"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={confirmAddItem}
                                disabled={!currentItem.product || currentItem.quantity <= 0}
                                className="flex-1 px-4 py-3 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 shadow-lg shadow-indigo-500/20 transition-all disabled:opacity-50 disabled:shadow-none flex items-center justify-center gap-2"
                            >
                                <Check className="h-4 w-4" /> Add to Invoice
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default CreateInvoice;
