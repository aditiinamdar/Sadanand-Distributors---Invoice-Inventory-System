import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import { ArrowLeft, Phone, MapPin, FileText, CheckCircle, Clock, Wallet, TrendingUp, TrendingDown } from 'lucide-react';

const CustomerView = () => {
    const { id } = useParams();
    const [customer, setCustomer] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchCustomer();
    }, [id]);

    const fetchCustomer = async () => {
        try {
            const res = await axios.get(`http://localhost:5000/api/customers/${id}`);
            setCustomer(res.data);
        } catch (error) {
            console.error("Error fetching customer:", error);
        } finally {
            setLoading(false);
        }
    };

    const markAsPaid = async (invoiceId, amount) => {
        if (!window.confirm("Are you sure you want to mark this invoice as Paid?")) return;
        try {
            await axios.patch(`http://localhost:5000/api/invoices/${invoiceId}`, {
                paymentStatus: 'Paid',
                paidAmount: amount
            });
            fetchCustomer(); // Refresh data
        } catch (error) {
            console.error("Error updating invoice:", error);
            alert("Failed to update status");
        }
    };

    if (loading) return (
        <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4 animate-fade-in">
            <div className="w-12 h-12 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin"></div>
            <p className="text-slate-500 font-medium animate-pulse">Loading Pharmacy Profile...</p>
        </div>
    );

    if (!customer) return (
        <div className="p-8 text-center text-rose-500 bg-rose-50 rounded-2xl border border-rose-100 animate-fade-in">
            Pharmacy not found
        </div>
    );

    return (
        <div className="max-w-6xl mx-auto space-y-8 animate-fade-in pb-20">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 animate-slide-up">
                <div>
                    <Link to="/customers" className="text-slate-400 hover:text-indigo-600 text-sm font-bold flex items-center gap-2 mb-2 transition-colors w-fit">
                        <ArrowLeft className="h-4 w-4" /> Back to Ledger
                    </Link>
                    <h1 className="text-4xl font-bold text-slate-800 tracking-tight">{customer.name}</h1>
                    <div className="flex flex-wrap gap-4 mt-3 text-sm font-medium text-slate-500">
                        {customer.phone && <span className="flex items-center gap-1.5 px-3 py-1 bg-white rounded-full shadow-sm border border-slate-100 text-slate-600"><Phone className="h-3.5 w-3.5 text-indigo-500" /> {customer.phone}</span>}
                        {customer.address && <span className="flex items-center gap-1.5 px-3 py-1 bg-white rounded-full shadow-sm border border-slate-100 text-slate-600"><MapPin className="h-3.5 w-3.5 text-rose-500" /> {customer.address}</span>}
                    </div>
                </div>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-slide-up delay-100">
                <div className="glass-card p-6 rounded-[1.4rem] relative overflow-hidden group">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/5 rounded-full blur-2xl -mr-8 -mt-8"></div>
                    <div className="relative z-10">
                        <div className="flex items-center gap-3 mb-2">
                            <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg">
                                <Wallet className="h-5 w-5" />
                            </div>
                            <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">Total Purchases</div>
                        </div>
                        <div className="text-3xl font-bold text-slate-800 tracking-tight mt-2">₹{(customer.totalSpent || 0).toLocaleString()}</div>
                    </div>
                </div>

                <div className="glass-card p-6 rounded-[1.4rem] relative overflow-hidden group">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/5 rounded-full blur-2xl -mr-8 -mt-8"></div>
                    <div className="relative z-10">
                        <div className="flex items-center gap-3 mb-2">
                            <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg">
                                <TrendingUp className="h-5 w-5" />
                            </div>
                            <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">Total Paid</div>
                        </div>
                        <div className="text-3xl font-bold text-emerald-600 tracking-tight mt-2">₹{(customer.totalPaid || 0).toLocaleString()}</div>
                    </div>
                </div>

                <div className="glass-card p-6 rounded-[1.4rem] relative overflow-hidden group">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-rose-500/5 rounded-full blur-2xl -mr-8 -mt-8"></div>
                    <div className="relative z-10">
                        <div className="flex items-center gap-3 mb-2">
                            <div className="p-2 bg-rose-50 text-rose-600 rounded-lg">
                                <TrendingDown className="h-5 w-5" />
                            </div>
                            <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">Pending Amount</div>
                        </div>
                        <div className="text-3xl font-bold text-rose-600 tracking-tight mt-2">₹{(customer.pendingAmount || 0).toLocaleString()}</div>
                    </div>
                </div>
            </div>

            {/* Invoice History */}
            <div className="space-y-4 animate-slide-up delay-200">
                <div className="flex items-center gap-3 px-1">
                    <div className="p-2 bg-white shadow-sm rounded-lg border border-slate-100">
                        <FileText className="h-5 w-5 text-indigo-500" />
                    </div>
                    <h2 className="text-xl font-bold text-slate-800">Invoice History</h2>
                </div>

                <div className="glass-card rounded-[1.4rem] overflow-hidden shadow-xl shadow-indigo-500/5 p-1">
                    <div className="bg-white/60 backdrop-blur-xl rounded-2xl overflow-hidden">
                        <table className="w-full text-left">
                            <thead className="bg-slate-50/80 border-b border-gray-200/50 text-xs font-bold text-slate-500 uppercase tracking-wider">
                                <tr>
                                    <th className="px-6 py-5">Invoice #</th>
                                    <th className="px-6 py-5">Date</th>
                                    <th className="px-6 py-5 text-center">Items</th>
                                    <th className="px-6 py-5 text-right">Amount</th>
                                    <th className="px-6 py-5 text-center">Status</th>
                                    <th className="px-6 py-5 text-right w-48">Action</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100 bg-white/40">
                                {customer.invoices && customer.invoices.length > 0 ? (
                                    customer.invoices.sort((a, b) => new Date(b.date) - new Date(a.date)).map((inv) => (
                                        <tr key={inv._id} className="hover:bg-white/80 transition-colors group">
                                            <td className="px-6 py-5 font-mono font-medium text-slate-600 group-hover:text-indigo-600 transition-colors">
                                                {inv.invoiceNumber}
                                            </td>
                                            <td className="px-6 py-5 text-slate-500 font-medium text-sm">
                                                {new Date(inv.date).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}
                                            </td>
                                            <td className="px-6 py-5 text-center">
                                                <span className="bg-slate-100 text-slate-600 px-2.5 py-1 rounded-full text-xs font-bold">
                                                    {inv.items.length}
                                                </span>
                                            </td>
                                            <td className="px-6 py-5 text-right font-bold text-slate-800">₹{inv.totalAmount.toLocaleString()}</td>
                                            <td className="px-6 py-5 text-center">
                                                <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${inv.paymentStatus === 'Paid' ? 'bg-emerald-50 text-emerald-700 border-emerald-100' :
                                                    'bg-amber-50 text-amber-700 border-amber-100'
                                                    }`}>
                                                    {inv.paymentStatus === 'Paid' ? <CheckCircle className="h-3 w-3" /> : <Clock className="h-3 w-3" />}
                                                    {inv.paymentStatus || 'Unpaid'}
                                                </span>
                                            </td>
                                            <td className="px-6 py-5 text-right space-x-2">
                                                {inv.paymentStatus !== 'Paid' && (
                                                    <button
                                                        onClick={() => markAsPaid(inv._id, inv.totalAmount)}
                                                        className="text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50 px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all"
                                                    >
                                                        Mark Paid
                                                    </button>
                                                )}
                                                <Link to={`/invoice/${inv._id}`} className="text-indigo-600 hover:text-indigo-700 hover:bg-indigo-50 px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all">
                                                    View
                                                </Link>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan="6" className="px-6 py-12 text-center text-slate-400 font-medium">No invoices found for this pharmacy.</td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CustomerView;
