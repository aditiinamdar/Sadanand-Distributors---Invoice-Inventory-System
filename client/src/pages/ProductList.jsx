import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Package, Search, Filter, Plus, ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';

const ProductList = () => {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        fetchProducts();
    }, []);

    const fetchProducts = async () => {
        try {
            const res = await axios.get('http://localhost:5000/api/products');
            setProducts(res.data);
        } catch (err) {
            console.error("Failed to fetch products", err);
        } finally {
            setLoading(false);
        }
    };

    const filteredProducts = products.filter(p =>
        p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.company?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.category?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="space-y-8 animate-fade-in pb-20">
            <div className="flex justify-between items-end animate-slide-up">
                <div>
                    <h2 className="text-4xl font-bold tracking-tight text-slate-800">Inventory</h2>
                    <p className="text-slate-500 mt-2 text-lg">Manage your pharmacy stock and pricing.</p>
                </div>
                <Link to="/add-product" className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-xl font-bold shadow-lg shadow-indigo-500/30 hover:-translate-y-1 transition-all flex items-center gap-2">
                    <Plus className="h-5 w-5" /> Add New Product
                </Link>
            </div>

            <div className="glass-card p-1 animate-slide-up delay-100">
                <div className="bg-white/60 backdrop-blur-xl rounded-[1.4rem] overflow-hidden">
                    {/* Toolbar */}
                    <div className="p-6 border-b border-gray-200/50 flex flex-col sm:flex-row gap-4 justify-between items-center bg-white/40">
                        <div className="relative w-full max-w-md group">
                            <Search className="absolute left-4 top-3.5 h-5 w-5 text-slate-400 group-focus-within:text-indigo-500 transition-colors" />
                            <input
                                type="text"
                                placeholder="Search by name, company, or category..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="input-modern w-full pl-12 pr-4 py-3 text-base font-medium text-slate-800 placeholder-slate-400 bg-white/50"
                            />
                        </div>
                        <div className="flex items-center gap-3 text-sm font-bold text-slate-500 bg-white/50 px-4 py-2 rounded-xl border border-white/50 shadow-sm">
                            <Package className="h-4 w-4 text-indigo-500" />
                            <span>Total Items: <span className="text-slate-800">{products.length}</span></span>
                        </div>
                    </div>

                    {/* Table */}
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead className="bg-slate-50/80 text-slate-500 uppercase text-xs font-bold tracking-wider border-b border-gray-200/50">
                                <tr>
                                    <th className="px-8 py-5">Product Details</th>
                                    <th className="px-6 py-5">Category</th>
                                    <th className="px-6 py-5 text-center">Stock</th>
                                    <th className="px-6 py-5">Pricing</th>
                                    <th className="px-6 py-5">Tax Info</th>
                                    <th className="px-6 py-5"></th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100 bg-white/40">
                                {loading ? (
                                    <tr><td colSpan="6" className="px-6 py-12 text-center text-slate-400">Loading inventory...</td></tr>
                                ) : filteredProducts.length === 0 ? (
                                    <tr><td colSpan="6" className="px-6 py-12 text-center text-slate-400">No products found.</td></tr>
                                ) : (
                                    filteredProducts.map((p) => (
                                        <tr key={p._id} className="hover:bg-white/80 transition-colors group">
                                            <td className="px-8 py-5">
                                                <div className="font-bold text-slate-800 text-base">{p.name}</div>
                                                <div className="text-sm text-slate-500 font-medium">{p.company || 'Unknown Company'}</div>
                                                {(p.batchNumber || p.expiryDate) && (
                                                    <div className="mt-1 text-xs text-slate-400 flex gap-2">
                                                        {p.batchNumber && <span className="bg-slate-100 px-1.5 py-0.5 rounded">Batch: {p.batchNumber}</span>}
                                                        {p.expiryDate && <span className="bg-rose-50 text-rose-600 px-1.5 py-0.5 rounded">Exp: {new Date(p.expiryDate).toLocaleDateString()}</span>}
                                                    </div>
                                                )}
                                            </td>
                                            <td className="px-6 py-5">
                                                <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-indigo-50 text-indigo-600 border border-indigo-100">
                                                    {p.category}
                                                </span>
                                            </td>
                                            <td className="px-6 py-5 text-center">
                                                <div className={`inline-flex flex-col items-center justify-center min-w-[3rem]`}>
                                                    <span className={`text-lg font-bold ${p.stock > 10 ? 'text-emerald-600' : p.stock > 0 ? 'text-amber-600' : 'text-rose-600'}`}>
                                                        {p.stock}
                                                    </span>
                                                    <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wide">Units</span>
                                                </div>
                                            </td>
                                            <td className="px-6 py-5">
                                                <div className="space-y-1">
                                                    <div className="flex items-center gap-2 text-xs">
                                                        <span className="text-slate-400 w-12">Buy:</span>
                                                        <span className="font-mono font-medium text-slate-700">₹{p.purchaseRate || 0}</span>
                                                    </div>
                                                    <div className="flex items-center gap-2 text-xs">
                                                        <span className="text-slate-400 w-12">MRP:</span>
                                                        <span className="font-mono font-medium text-slate-900 line-through decoration-rose-300">₹{p.mrp || 0}</span>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-5">
                                                <div className="text-sm font-bold text-slate-600 bg-slate-100 inline-block px-2 py-1 rounded-lg">GST {p.gst || 0}%</div>
                                            </td>
                                            <td className="px-6 py-5 text-right opacity-0 group-hover:opacity-100 transition-opacity">
                                                <button className="text-indigo-600 hover:bg-indigo-50 p-2 rounded-lg transition-colors">
                                                    <ArrowUpRight className="h-5 w-5" />
                                                </button>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ProductList;
