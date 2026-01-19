import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Users, Search, Phone, MapPin, ArrowRight, UserPlus } from 'lucide-react';
import { Link } from 'react-router-dom';

const CustomerList = () => {
    const [customers, setCustomers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        fetchCustomers();
    }, []);

    const fetchCustomers = async () => {
        try {
            const res = await axios.get('http://localhost:5000/api/customers');
            setCustomers(res.data);
        } catch (err) {
            console.error("Failed to fetch customers", err);
        } finally {
            setLoading(false);
        }
    };

    const filteredCustomers = customers.filter(c =>
        c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.phone?.includes(searchTerm)
    );

    return (
        <div className="space-y-8 animate-fade-in pb-20">
            <div className="flex justify-between items-end animate-slide-up">
                <div>
                    <h2 className="text-4xl font-bold tracking-tight text-slate-800">Pharmacy Ledger</h2>
                    <p className="text-slate-500 mt-2 text-lg">Track pharmacy payments and balances.</p>
                </div>
                <Link to="/add-customer" className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-xl font-bold shadow-lg shadow-indigo-500/30 hover:-translate-y-1 transition-all flex items-center gap-2">
                    <UserPlus className="h-5 w-5" /> Add Pharmacy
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
                                placeholder="Search pharmacy or phone..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="input-modern w-full pl-12 pr-4 py-3 text-base font-medium text-slate-800 placeholder-slate-400 bg-white/50"
                            />
                        </div>
                        <div className="flex items-center gap-3 text-sm font-bold text-slate-500 bg-white/50 px-4 py-2 rounded-xl border border-white/50 shadow-sm">
                            <Users className="h-4 w-4 text-indigo-500" />
                            <span>Total Pharmacies: <span className="text-slate-800">{customers.length}</span></span>
                        </div>
                    </div>

                    {/* Table */}
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead className="bg-slate-50/80 text-slate-500 uppercase text-xs font-bold tracking-wider border-b border-gray-200/50">
                                <tr>
                                    <th className="px-8 py-5">Pharmacy Details</th>
                                    <th className="px-6 py-5 text-center">Invoices</th>
                                    <th className="px-6 py-5 text-right">Total Purchase</th>
                                    <th className="px-6 py-5 text-right">Paid</th>
                                    <th className="px-6 py-5 text-right">Pending</th>
                                    <th className="w-20"></th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100 bg-white/40">
                                {loading ? (
                                    <tr><td colSpan="6" className="px-6 py-12 text-center text-slate-400">Loading customers...</td></tr>
                                ) : filteredCustomers.length === 0 ? (
                                    <tr><td colSpan="6" className="px-6 py-12 text-center text-slate-400">No pharmacies found.</td></tr>
                                ) : (
                                    filteredCustomers.map((c) => (
                                        <tr key={c._id} className="hover:bg-white/80 transition-colors group">
                                            <td className="px-8 py-5">
                                                <div className="font-bold text-slate-800 text-base">{c.name}</div>
                                                <div className="flex flex-col gap-1 mt-1 text-xs text-slate-500 font-medium">
                                                    {c.phone && <div className="flex items-center gap-1.5"><Phone className="h-3 w-3 text-indigo-400" /> {c.phone}</div>}
                                                    {c.address && <div className="flex items-center gap-1.5"><MapPin className="h-3 w-3 text-indigo-400" /> {c.address}</div>}
                                                </div>
                                            </td>
                                            <td className="px-6 py-5 text-center">
                                                <span className="bg-slate-100 text-slate-600 px-3 py-1 rounded-full text-xs font-bold border border-slate-200">
                                                    {c.totalInvoices}
                                                </span>
                                            </td>
                                            <td className="px-6 py-5 text-right font-medium text-slate-600 font-mono">
                                                ₹{(c.totalSpent || 0).toLocaleString()}
                                            </td>
                                            <td className="px-6 py-5 text-right font-medium text-emerald-600 font-mono">
                                                ₹{(c.totalPaid || 0).toLocaleString()}
                                            </td>
                                            <td className="px-6 py-5 text-right">
                                                <span className={`font-bold font-mono ${(c.pendingAmount || 0) > 0 ? 'text-rose-600' : 'text-slate-400'}`}>
                                                    ₹{(c.pendingAmount || 0).toLocaleString()}
                                                </span>
                                            </td>
                                            <td className="px-6 py-5 text-right">
                                                <Link
                                                    to={`/customers/${c._id}`}
                                                    className="inline-flex p-2 text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors opacity-0 group-hover:opacity-100"
                                                >
                                                    <ArrowRight className="h-5 w-5" />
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

export default CustomerList;
