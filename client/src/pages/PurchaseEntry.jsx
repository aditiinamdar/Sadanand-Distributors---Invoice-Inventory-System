import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Save, Plus, Trash2, Calendar, Search, ArrowLeft, Building2, Hash, Box } from 'lucide-react';
import { useNavigate, Link } from 'react-router-dom';

const PurchaseEntry = () => {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [products, setProducts] = useState([]);

    const [formData, setFormData] = useState({
        billNumber: '',
        vendorName: '',
        date: new Date().toISOString().split('T')[0],
        items: [{
            product: '', // ID
            productName: '',
            company: '',
            batchNumber: '',
            expiryDate: '',
            quantity: 1,
            mrp: 0,
            purchaseRate: 0,
            gst: 0,
            sellingPrice: 0, // New
            amount: 0
        }],
        totalAmount: 0
    });

    // Fetch Products for Autocomplete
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

    const handleProductSelect = (index, productName) => {
        const newItems = [...formData.items];
        const item = newItems[index];
        item.productName = productName;

        // Check if existing product
        const existing = products.find(p => p.name.toLowerCase() === productName.toLowerCase());
        if (existing) {
            item.product = existing._id;
            item.company = existing.company || '';
            item.mrp = existing.mrp || 0;
            item.sellingPrice = existing.price || 0;
            item.gst = existing.gst || 0;
            // Keep purchaseRate empty or use last known? Better to let user enter new rate.
            item.purchaseRate = existing.purchaseRate || 0;
        } else {
            item.product = ''; // New product
            item.company = '';
        }

        // Recalc amount just in case
        item.amount = item.quantity * item.purchaseRate;
        setFormData({ ...formData, items: newItems });
    };

    const handleItemChange = (index, field, value) => {
        const newItems = [...formData.items];
        newItems[index][field] = value;

        // Auto calculate amount
        if (field === 'quantity' || field === 'purchaseRate') {
            newItems[index].amount = newItems[index].quantity * newItems[index].purchaseRate;
        }
        setFormData({ ...formData, items: newItems });
    };

    const addItem = () => {
        setFormData({
            ...formData,
            items: [...formData.items, {
                product: '',
                productName: '',
                company: '',
                batchNumber: '',
                expiryDate: '',
                quantity: 1,
                mrp: 0,
                purchaseRate: 0,
                gst: 0,
                sellingPrice: 0,
                amount: 0
            }]
        });
    };

    const removeItem = (index) => {
        setFormData({
            ...formData,
            items: formData.items.filter((_, i) => i !== index)
        });
    };

    const calculateTotal = () => {
        return formData.items.reduce((sum, item) => sum + (item.amount || 0), 0);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            await axios.post('http://localhost:5000/api/purchases', {
                ...formData,
                totalAmount: calculateTotal()
            });
            alert('Stock Updated Successfully!');
            navigate('/purchases');
        } catch (error) {
            console.error('Error adding stock:', error);
            alert('Failed to add stock');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-[1400px] mx-auto space-y-8 animate-fade-in pb-20">
            <div className="flex justify-between items-end animate-slide-up">
                <div>
                    <Link to="/purchases" className="text-slate-400 hover:text-indigo-600 text-sm font-bold flex items-center gap-2 mb-2 transition-colors w-fit">
                        <ArrowLeft className="h-4 w-4" /> Back to History
                    </Link>
                    <h2 className="text-3xl font-bold tracking-tight text-slate-800">New Purchase Entry</h2>
                </div>
            </div>

            <form onSubmit={handleSubmit} className="glass-card rounded-[1.4rem] p-1 space-y-8 animate-slide-up delay-100 shadow-xl shadow-indigo-500/5 overflow-hidden">
                <div className="bg-white/60 backdrop-blur-xl p-8 rounded-[1.4rem]">

                    {/* Bill Details */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8 p-6 bg-white/50 rounded-2xl border border-white/60 shadow-sm mb-8">
                        <div className="space-y-2 group">
                            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2 group-focus-within:text-indigo-500 transition-colors">
                                <Building2 className="h-4 w-4" /> Vendor Name
                            </label>
                            <input
                                required
                                type="text"
                                value={formData.vendorName}
                                onChange={(e) => setFormData({ ...formData, vendorName: e.target.value })}
                                className="input-modern w-full font-bold text-slate-800"
                                placeholder="e.g. Pharma Distributor Ltd"
                            />
                        </div>
                        <div className="space-y-2 group">
                            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2 group-focus-within:text-indigo-500 transition-colors">
                                <Hash className="h-4 w-4" /> Bill Number
                            </label>
                            <input
                                required
                                type="text"
                                value={formData.billNumber}
                                onChange={(e) => setFormData({ ...formData, billNumber: e.target.value })}
                                className="input-modern w-full font-mono font-medium text-slate-800"
                                placeholder="e.g. BILL-9283"
                            />
                        </div>
                        <div className="space-y-2 group">
                            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2 group-focus-within:text-indigo-500 transition-colors">
                                <Calendar className="h-4 w-4" /> Bill Date
                            </label>
                            <input
                                required
                                type="date"
                                value={formData.date}
                                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                                className="input-modern w-full font-medium text-slate-800"
                            />
                        </div>
                    </div>

                    {/* Items Table */}
                    <div className="border border-gray-200/60 rounded-xl overflow-hidden shadow-sm bg-white/40">
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm min-w-[1200px]">
                                <thead className="bg-slate-50/80 border-b border-gray-200 text-xs uppercase text-slate-500 font-bold tracking-wider">
                                    <tr>
                                        <th className="px-4 py-4 text-left w-64">Product Name</th>
                                        <th className="px-4 py-4 text-left w-32">Company</th>
                                        <th className="px-4 py-4 text-left w-24">Batch</th>
                                        <th className="px-4 py-4 text-left w-32">Expiry</th>
                                        <th className="px-4 py-4 text-left w-24">Qty</th>
                                        <th className="px-4 py-4 text-left w-28">P.Rate (₹)</th>
                                        <th className="px-4 py-4 text-left w-28">MRP (₹)</th>
                                        <th className="px-4 py-4 text-left w-28">S.Price (₹)</th>
                                        <th className="px-4 py-4 text-left w-20">GST%</th>
                                        <th className="px-4 py-4 text-right w-32">Amount</th>
                                        <th className="w-12"></th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100 bg-white/40">
                                    {formData.items.map((item, index) => (
                                        <tr key={index} className="group hover:bg-white/80 transition-colors">
                                            <td className="p-3">
                                                <div className="relative">
                                                    <input
                                                        required
                                                        list={`products-${index}`}
                                                        type="text"
                                                        value={item.productName}
                                                        onChange={(e) => handleProductSelect(index, e.target.value)}
                                                        className="w-full bg-transparent border border-transparent hover:border-indigo-200 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 rounded-lg px-3 py-2 font-bold text-slate-800 placeholder-slate-400 transition-all outline-none"
                                                        placeholder="Search Product..."
                                                    />
                                                    <datalist id={`products-${index}`}>
                                                        {products.map(p => <option key={p._id} value={p.name}>{p.company ? `(${p.company})` : ''}</option>)}
                                                    </datalist>
                                                </div>
                                            </td>
                                            <td className="p-3">
                                                <input
                                                    type="text"
                                                    value={item.company}
                                                    onChange={(e) => handleItemChange(index, 'company', e.target.value)}
                                                    className="w-full bg-transparent border-b border-dashed border-slate-300 focus:border-indigo-500 outline-none px-1 py-1 text-slate-600 text-xs font-medium"
                                                    placeholder="Company"
                                                />
                                            </td>
                                            <td className="p-3">
                                                <input
                                                    type="text"
                                                    value={item.batchNumber}
                                                    onChange={(e) => handleItemChange(index, 'batchNumber', e.target.value)}
                                                    className="w-full bg-transparent border-b border-dashed border-slate-300 focus:border-indigo-500 outline-none px-1 py-1 text-slate-600 text-xs font-medium"
                                                    placeholder="Batch"
                                                />
                                            </td>
                                            <td className="p-3">
                                                <input
                                                    type="date"
                                                    value={item.expiryDate}
                                                    onChange={(e) => handleItemChange(index, 'expiryDate', e.target.value)}
                                                    className="w-full bg-transparent border-b border-dashed border-slate-300 focus:border-indigo-500 outline-none px-1 py-1 text-slate-500 text-xs font-medium"
                                                />
                                            </td>
                                            <td className="p-3">
                                                <input
                                                    required
                                                    type="number"
                                                    value={item.quantity}
                                                    onChange={(e) => handleItemChange(index, 'quantity', Number(e.target.value))}
                                                    className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-slate-900 font-bold focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/10 outline-none"
                                                />
                                            </td>
                                            <td className="p-3">
                                                <input
                                                    required
                                                    type="number"
                                                    value={item.purchaseRate}
                                                    onChange={(e) => handleItemChange(index, 'purchaseRate', Number(e.target.value))}
                                                    className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-slate-900 font-medium focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/10 outline-none"
                                                />
                                            </td>
                                            <td className="p-3">
                                                <input
                                                    type="number"
                                                    value={item.mrp}
                                                    onChange={(e) => handleItemChange(index, 'mrp', Number(e.target.value))}
                                                    className="w-full bg-transparent border-b border-dashed border-slate-300 focus:border-indigo-500 outline-none px-1 py-1 text-slate-600 font-medium"
                                                />
                                            </td>
                                            <td className="p-3">
                                                <input
                                                    type="number"
                                                    value={item.sellingPrice}
                                                    onChange={(e) => handleItemChange(index, 'sellingPrice', Number(e.target.value))}
                                                    className="w-full bg-transparent border-b border-dashed border-slate-300 focus:border-indigo-500 outline-none px-1 py-1 text-emerald-600 font-bold"
                                                />
                                            </td>
                                            <td className="p-3">
                                                <input
                                                    type="number"
                                                    value={item.gst}
                                                    onChange={(e) => handleItemChange(index, 'gst', Number(e.target.value))}
                                                    className="w-full bg-transparent border-b border-dashed border-slate-300 focus:border-indigo-500 outline-none px-1 py-1 text-slate-600"
                                                />
                                            </td>
                                            <td className="p-3 text-right font-bold text-slate-800 font-mono text-base">
                                                ₹{(item.amount).toLocaleString()}
                                            </td>
                                            <td className="p-3 text-center">
                                                <button type="button" onClick={() => removeItem(index)} className="p-2 text-slate-400 hover:text-rose-500 hover:bg-rose-50 rounded-lg transition-all opacity-0 group-hover:opacity-100">
                                                    <Trash2 className="h-4 w-4" />
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                                <tfoot className="bg-slate-50/50 border-t border-gray-200">
                                    <tr>
                                        <td colSpan="11" className="p-3">
                                            <button type="button" onClick={addItem} className="text-sm text-indigo-600 font-bold flex items-center gap-2 hover:bg-indigo-50 px-4 py-2 rounded-lg transition-colors ml-1">
                                                <Plus className="h-4 w-4" /> Add Item Line
                                            </button>
                                        </td>
                                    </tr>
                                </tfoot>
                            </table>
                        </div>
                    </div>

                    {/* Footer */}
                    <div className="flex justify-end items-center gap-8 pt-8 mt-4 border-t border-gray-100">
                        <div className="text-right">
                            <span className="text-sm text-slate-500 font-bold uppercase tracking-wider block mb-1">Total Bill Amount</span>
                            <span className="text-5xl font-bold text-slate-800 tracking-tight">₹{calculateTotal().toLocaleString()}</span>
                        </div>
                        <button
                            type="submit"
                            disabled={loading}
                            className="px-10 py-4 bg-slate-900 text-white rounded-xl font-bold text-lg shadow-xl shadow-slate-900/10 hover:shadow-2xl hover:bg-black hover:-translate-y-0.5 transition-all flex items-center gap-3 active:scale-95 disabled:opacity-50"
                        >
                            {loading ? (
                                <span className="animate-pulse">Saving...</span>
                            ) : (
                                <>
                                    <Save className="h-5 w-5" /> Save Purchase
                                </>
                            )}
                        </button>
                    </div>
                </div>
            </form>
        </div>
    );
};

export default PurchaseEntry;
