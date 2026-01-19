import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Search, Filter, Eye, Plus, Calendar, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

const Dashboard = () => {
    const [invoices, setInvoices] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [dateRange, setDateRange] = useState({
        start: '',
        end: ''
    });

    useEffect(() => {
        fetchInvoices();
    }, []);

    const fetchInvoices = async () => {
        try {
            const res = await axios.get('http://localhost:5000/api/invoices');
            setInvoices(res.data);
        } catch (error) {
            console.error("Error fetching invoices:", error);
        } finally {
            setLoading(false);
        }
    };

    const filteredInvoices = invoices.filter(inv => {
        const matchesSearch =
            inv.customerName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            inv.invoiceNumber?.toLowerCase().includes(searchTerm.toLowerCase());

        const invoiceDate = new Date(inv.date);
        const start = dateRange.start ? new Date(dateRange.start) : null;
        const end = dateRange.end ? new Date(dateRange.end) : null;

        // Reset hours for accurate date comparison
        if (start) start.setHours(0, 0, 0, 0);
        if (end) end.setHours(23, 59, 59, 999);
        invoiceDate.setHours(0, 0, 0, 0);

        const matchesDate =
            (!start || invoiceDate >= start) &&
            (!end || invoiceDate <= end);

        return matchesSearch && matchesDate;
    });

    // Sort by date descending
    const sortedInvoices = filteredInvoices.sort((a, b) => new Date(b.date) - new Date(a.date));

    return (
        <div className="space-y-8 animate-fade-in pb-20">
            {/* Header */}
            <div className="flex justify-between items-end animate-slide-up">
                <div>
                    <h2 className="text-4xl font-bold tracking-tight text-slate-800">Sales Dashboard</h2>
                    <p className="text-slate-500 mt-2 text-lg">Manage and view all pharmacy invoices.</p>
                </div>
                <Link to="/create" className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-xl font-bold shadow-lg shadow-indigo-500/30 hover:-translate-y-1 transition-all flex items-center gap-2">
                    <Plus className="h-5 w-5" /> New Invoice
                </Link>
            </div>

            {/* Main Content Card */}
            <div className="glass-card p-1 animate-slide-up delay-100">
                <div className="bg-white/60 backdrop-blur-xl rounded-[1.4rem] overflow-hidden">

                    {/* Toolbar */}
                    <div className="p-6 border-b border-gray-200/50 flex flex-col xl:flex-row gap-4 justify-between items-start xl:items-center bg-white/40">

                        {/* Search */}
                        <div className="relative w-full max-w-md group">
                            <Search className="absolute left-4 top-3.5 h-5 w-5 text-slate-400 group-focus-within:text-indigo-500 transition-colors" />
                            <input
                                type="text"
                                placeholder="Search pharmacy or invoice #..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="input-modern w-full pl-12 pr-4 py-3 text-base font-medium text-slate-800 placeholder-slate-400 bg-white/50"
                            />
                        </div>

                        {/* Date Filters */}
                        <div className="flex flex-col sm:flex-row gap-4 w-full xl:w-auto">
                            <div className="flex items-center gap-2 bg-white/50 border border-white/50 rounded-xl px-4 py-2 shadow-sm focus-within:ring-2 focus-within:ring-indigo-500/20 transition-all">
                                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider whitespace-nowrap">From</span>
                                <input
                                    type="date"
                                    value={dateRange.start}
                                    onChange={(e) => setDateRange(prev => ({ ...prev, start: e.target.value }))}
                                    className="bg-transparent border-none text-sm font-bold text-slate-700 focus:ring-0 p-0 outline-none"
                                />
                            </div>
                            <div className="hidden sm:flex items-center text-slate-300">
                                <ArrowRight className="h-4 w-4" />
                            </div>
                            <div className="flex items-center gap-2 bg-white/50 border border-white/50 rounded-xl px-4 py-2 shadow-sm focus-within:ring-2 focus-within:ring-indigo-500/20 transition-all">
                                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider whitespace-nowrap">To</span>
                                <input
                                    type="date"
                                    value={dateRange.end}
                                    onChange={(e) => setDateRange(prev => ({ ...prev, end: e.target.value }))}
                                    className="bg-transparent border-none text-sm font-bold text-slate-700 focus:ring-0 p-0 outline-none"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Table */}
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead className="bg-slate-50/80 text-slate-500 uppercase text-xs font-bold tracking-wider border-b border-gray-200/50">
                                <tr>
                                    <th className="px-8 py-5">Invoice Details</th>
                                    <th className="px-6 py-5">Date</th>
                                    <th className="px-6 py-5">Pharmacy Shop</th>
                                    <th className="px-6 py-5 text-right">Amount</th>
                                    <th className="px-6 py-5 text-center">Status</th>
                                    <th className="w-20"></th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100 bg-white/40">
                                {loading ? (
                                    <tr><td colSpan="6" className="px-6 py-12 text-center text-slate-400 animate-pulse font-medium">Loading invoices...</td></tr>
                                ) : sortedInvoices.length === 0 ? (
                                    <tr><td colSpan="6" className="px-6 py-12 text-center text-slate-400 font-medium">No sales found for the selected criteria.</td></tr>
                                ) : (
                                    sortedInvoices.map((inv) => (
                                        <tr key={inv._id} className="hover:bg-white/80 transition-colors group">
                                            <td className="px-8 py-5">
                                                <span className="bg-slate-100 text-slate-600 px-2.5 py-1 rounded-lg text-xs font-mono font-bold border border-slate-200">
                                                    {inv.invoiceNumber}
                                                </span>
                                            </td>
                                            <td className="px-6 py-5 text-slate-500 font-medium text-sm">
                                                {new Date(inv.date).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}
                                            </td>
                                            <td className="px-6 py-5">
                                                <div className="font-bold text-slate-800">{inv.customerName}</div>
                                            </td>
                                            <td className="px-6 py-5 text-right font-bold text-slate-800 font-mono text-base">
                                                ₹{(inv.totalAmount || 0).toLocaleString()}
                                            </td>
                                            <td className="px-6 py-5 text-center">
                                                <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${inv.paymentStatus === 'Paid'
                                                    ? 'bg-emerald-50 text-emerald-600 border-emerald-100'
                                                    : 'bg-amber-50 text-amber-600 border-amber-100'
                                                    }`}>
                                                    {inv.paymentStatus || 'Sem-Paid'}
                                                </span>
                                            </td>
                                            <td className="px-6 py-5 text-right">
                                                <Link
                                                    to={`/invoice/${inv._id}`}
                                                    className="inline-flex p-2 text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors opacity-0 group-hover:opacity-100"
                                                >
                                                    <Eye className="h-5 w-5" />
                                                </Link>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Summary Footer */}
                    {!loading && sortedInvoices.length > 0 && (
                        <div className="p-4 bg-slate-50/50 border-t border-gray-200/50 flex justify-end gap-6 text-sm">
                            <div className="text-slate-500 font-medium">
                                Count: <span className="text-slate-900 font-bold">{sortedInvoices.length}</span>
                            </div>
                            <div className="text-slate-500 font-medium">
                                Total: <span className="text-slate-900 font-bold">₹{sortedInvoices.reduce((sum, i) => sum + (i.totalAmount || 0), 0).toLocaleString()}</span>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
