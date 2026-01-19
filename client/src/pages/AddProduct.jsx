import React, { useState } from 'react';
import axios from 'axios';
import { Save, Package, Building2, Tag, ArrowLeft, Plus } from 'lucide-react';
import { useNavigate, Link } from 'react-router-dom';

const AddProduct = () => {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        name: '',
        company: '',
        category: '',
        mrp: '',
        price: '', // hidden/default
        gst: ''
    });

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            await axios.post('http://localhost:5000/api/products', {
                ...formData,
                mrp: Number(formData.mrp) || 0,
                gst: Number(formData.gst) || 0,
                price: 0
            });
            // Show simple alert for now, but in a real app would use a toast
            alert('Product Added Successfully!');
            setFormData({ name: '', company: '', category: '', mrp: '', price: '', gst: '' });
        } catch (error) {
            console.error('Error adding product:', error);
            alert('Failed to add product');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-2xl mx-auto space-y-8 animate-fade-in relative pb-20">
            {/* Header */}
            <div className="flex justify-between items-end animate-slide-up">
                <div>
                    <Link to="/products" className="text-slate-400 hover:text-indigo-600 text-sm font-bold flex items-center gap-2 mb-2 transition-colors">
                        <ArrowLeft className="h-4 w-4" /> Back to Inventory
                    </Link>
                    <h2 className="text-3xl font-bold tracking-tight text-slate-800">Add New Product</h2>
                </div>
            </div>

            <form onSubmit={handleSubmit} className="glass-card p-8 space-y-8 animate-slide-up delay-100 relative overflow-hidden group">
                {/* Decorative background blob */}
                <div className="absolute top-0 right-0 -mt-10 -mr-10 w-40 h-40 bg-indigo-500/5 rounded-full blur-3xl group-hover:bg-indigo-500/10 transition-colors duration-500"></div>

                <div className="space-y-6 relative z-10">
                    <div className="space-y-2">
                        <label className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2 group/label">
                            <Package className="h-4 w-4 text-indigo-500" />
                            Product Name
                        </label>
                        <input
                            required
                            type="text"
                            value={formData.name}
                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                            className="input-modern w-full px-4 py-3 text-lg font-bold text-slate-800 placeholder-slate-300"
                            placeholder="e.g. Dolo 650"
                        />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2">
                                <Building2 className="h-4 w-4 text-slate-400" />
                                Company Name
                            </label>
                            <input
                                type="text"
                                value={formData.company}
                                onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                                className="input-modern w-full px-4 py-3 font-medium text-slate-800 placeholder-slate-300"
                                placeholder="e.g. Micro Labs"
                            />
                        </div>

                        <div className="space-y-2">
                            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2">
                                <Tag className="h-4 w-4 text-slate-400" />
                                Category
                            </label>
                            <input
                                required
                                list="categories"
                                type="text"
                                value={formData.category}
                                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                                className="input-modern w-full px-4 py-3 font-medium text-slate-800 placeholder-slate-300"
                                placeholder="e.g. Tablet"
                            />
                            <datalist id="categories">
                                <option value="Tablet" />
                                <option value="Syrup" />
                                <option value="Injection" />
                                <option value="Capsule" />
                                <option value="Cream" />
                            </datalist>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-6 pt-6 border-t border-gray-100/50 relative z-10">
                    <div className="space-y-2">
                        <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Default MRP</label>
                        <div className="relative">
                            <span className="absolute left-4 top-3.5 text-slate-400 font-bold">₹</span>
                            <input
                                type="number"
                                value={formData.mrp}
                                onChange={(e) => setFormData({ ...formData, mrp: e.target.value })}
                                className="input-modern w-full pl-8 pr-4 py-3 font-bold text-slate-800"
                                placeholder="0.00"
                            />
                        </div>
                    </div>
                    <div className="space-y-2">
                        <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">GST %</label>
                        <div className="relative">
                            <input
                                type="number"
                                value={formData.gst}
                                onChange={(e) => setFormData({ ...formData, gst: e.target.value })}
                                className="input-modern w-full pl-4 pr-8 py-3 font-bold text-slate-800"
                                placeholder="0"
                            />
                            <span className="absolute right-4 top-3.5 text-slate-400 font-bold">%</span>
                        </div>
                    </div>
                </div>

                <div className="pt-4 relative z-10">
                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full py-4 bg-slate-900 text-white rounded-xl font-bold text-lg hover:bg-slate-800 hover:shadow-lg hover:shadow-slate-500/20 active:scale-[0.99] transition-all duration-200 flex items-center justify-center gap-2 disabled:opacity-50"
                    >
                        {loading ? (
                            <span className="animate-pulse">Saving...</span>
                        ) : (
                            <>
                                <Save className="h-5 w-5" /> Add to Inventory
                            </>
                        )}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default AddProduct;
