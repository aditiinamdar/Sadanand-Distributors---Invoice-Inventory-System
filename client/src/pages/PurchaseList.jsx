import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { ShoppingCart, Search, Filter, Eye, Plus, ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';

const PurchaseList = () => {
    const [purchases, setPurchases] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        fetchPurchases();
    }, []);

    const fetchPurchases = async () => {
        try {
            const res = await axios.get('http://localhost:5000/api/purchases');
            setPurchases(res.data);
        } catch (err) {
            console.error("Failed to fetch purchases", err);
            alert(`Failed to load history: ${err.message}`);
        } finally {
            setLoading(false);
        }
    };

    const filteredPurchases = purchases.filter(p =>
        p.vendorName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.billNumber?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="space-y-8 animate-fade-in pb-20">
            <div className="flex justify-between items-end animate-slide-up">
                <div>
                    <h2 className="text-4xl font-bold tracking-tight text-slate-800">Purchase History</h2>
                    <p className="text-slate-500 mt-2 text-lg">View and manage vendor purchase bills.</p>
                </div>
                <Link to="/purchase" className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-xl font-bold shadow-lg shadow-indigo-500/30 hover:-translate-y-1 transition-all flex items-center gap-2">
                    <Plus className="h-5 w-5" /> New Purchase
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
                                placeholder="Search by vendor or bill number..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="input-modern w-full pl-12 pr-4 py-3 text-base font-medium text-slate-800 placeholder-slate-400 bg-white/50"
                            />
                        </div>
                        <div className="flex items-center gap-3 text-sm font-bold text-slate-500 bg-white/50 px-4 py-2 rounded-xl border border-white/50 shadow-sm">
                            <ShoppingCart className="h-4 w-4 text-indigo-500" />
                            <span>Total Bills: <span className="text-slate-800">{purchases.length}</span></span>
                        </div>
                    </div>

                    {/* Table */}
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead className="bg-slate-50/80 text-slate-500 uppercase text-xs font-bold tracking-wider border-b border-gray-200/50">
                                <tr>
                                    <th className="px-8 py-5">Vendor Details</th>
                                    <th className="px-6 py-5">Bill Number</th>
                                    <th className="px-6 py-5">Date</th>
                                    <th className="px-6 py-5">Items</th>
                                    <th className="px-6 py-5 text-right">Total Amount</th>
                                    <th className="w-20"></th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100 bg-white/40">
                                {loading ? (
                                    <tr><td colSpan="6" className="px-6 py-12 text-center text-slate-400">Loading history...</td></tr>
                                ) : filteredPurchases.length === 0 ? (
                                    <tr><td colSpan="6" className="px-6 py-12 text-center text-slate-400">No purchase bills found.</td></tr>
                                ) : (
                                    filteredPurchases.map((p) => (
                                        <tr key={p._id} className="hover:bg-white/80 transition-colors group">
                                            <td className="px-8 py-5">
                                                <div className="font-bold text-slate-800 text-base">{p.vendorName || <span className="text-slate-400 italic">Unknown Vendor</span>}</div>
                                            </td>
                                            <td className="px-6 py-5">
                                                <span className="bg-slate-100 text-slate-600 px-2.5 py-1 rounded-lg text-xs font-mono font-medium border border-slate-200">
                                                    {p.billNumber}
                                                </span>
                                            </td>
                                            <td className="px-6 py-5 text-slate-500 font-medium text-sm">
                                                {new Date(p.date).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}
                                            </td>
                                            <td className="px-6 py-5 text-slate-600 font-medium">
                                                {p.items?.length || 0} items
                                            </td>
                                            <td className="px-6 py-5 text-right font-bold text-slate-800 font-mono text-base">
                                                ₹{(p.totalAmount || 0).toLocaleString()}
                                            </td>
                                            <td className="px-6 py-5 text-right">
                                                <Link
                                                    to={`/purchases/${p._id}`}
                                                    className="inline-flex p-2 text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors opacity-0 group-hover:opacity-100"
                                                >
                                                    <ArrowUpRight className="h-5 w-5" />
                                                </Link>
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

export default PurchaseList;
