import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import { ArrowLeft, Printer, FileText, Calendar, Building2, Hash } from 'lucide-react';

const PurchaseView = () => {
    const { id } = useParams();
    const [bill, setBill] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchBill = async () => {
            try {
                const res = await axios.get(`http://localhost:5000/api/purchases/${id}`);
                setBill(res.data);
            } catch (error) {
                console.error("Error fetching bill:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchBill();
    }, [id]);

    if (loading) return (
        <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4 animate-fade-in">
            <div className="w-12 h-12 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin"></div>
            <p className="text-slate-500 font-medium animate-pulse">Loading Bill...</p>
        </div>
    );

    if (!bill) return (
        <div className="p-8 text-center text-rose-500 bg-rose-50 rounded-2xl border border-rose-100 animate-fade-in">
            Purchase Bill not found
        </div>
    );

    return (
        <div className="max-w-4xl mx-auto space-y-6 animate-fade-in pb-20">
            {/* Header Actions */}
            <div className="flex justify-between items-center print:hidden animate-slide-up">
                <Link to="/purchases" className="flex items-center gap-2 text-slate-500 hover:text-indigo-600 transition-colors font-bold text-sm">
                    <ArrowLeft className="h-4 w-4" /> Back to History
                </Link>
                <button
                    onClick={() => window.print()}
                    className="flex items-center gap-2 bg-slate-900 text-white px-5 py-2.5 rounded-xl hover:bg-black transition-all shadow-lg hover:shadow-slate-900/20 font-bold active:scale-95"
                >
                    <Printer className="h-4 w-4" /> Print Bill
                </button>
            </div>

            {/* Bill Preview */}
            <div className="bg-white p-8 md:p-12 shadow-2xl shadow-indigo-500/10 rounded-none md:rounded-3xl print:shadow-none print:p-0 animate-slide-up delay-100 relative overflow-hidden">
                {/* Decorative Element */}
                <div className="absolute top-0 right-0 w-64 h-64 bg-slate-50 rounded-bl-full -mr-16 -mt-16 print:hidden"></div>

                {/* Bill Header */}
                <div className="flex justify-between items-start border-b border-gray-100 pb-8 mb-8 relative z-10">
                    <div>
                        <div className="flex items-center gap-3 mb-2">
                            <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg print:hidden">
                                <FileText className="h-6 w-6" />
                            </div>
                            <h1 className="text-3xl font-bold text-slate-800 tracking-tight">Purchase Bill</h1>
                        </div>
                        <p className="text-slate-500 mt-1 flex items-center gap-2 font-medium">
                            <span className="bg-slate-100 px-2 py-0.5 rounded text-slate-600 border border-slate-200 text-sm font-mono">{bill.billNumber}</span>
                        </p>
                    </div>
                    <div className="text-right">
                        <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Bill Date</div>
                        <div className="font-bold text-slate-900 text-xl">{new Date(bill.date).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })}</div>
                    </div>
                </div>

                {/* Vendor Details */}
                <div className="mb-8 p-6 bg-slate-50 rounded-2xl border border-slate-100 print:bg-transparent print:p-0 print:border print:border-gray-200">
                    <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3 flex items-center gap-2">
                        <Building2 className="h-4 w-4" /> Vendor Details
                    </h3>
                    <div className="text-2xl font-bold text-slate-800">{bill.vendorName}</div>
                </div>

                {/* Bill Items */}
                <div className="mb-8">
                    <table className="w-full text-sm">
                        <thead>
                            <tr className="border-b-2 border-slate-100 text-left">
                                <th className="py-4 font-bold text-slate-400 uppercase text-xs tracking-wider w-1/2 bg-white sticky top-0">Item Description</th>
                                <th className="py-4 font-bold text-slate-400 uppercase text-xs tracking-wider text-center bg-white sticky top-0">Batch</th>
                                <th className="py-4 font-bold text-slate-400 uppercase text-xs tracking-wider text-center bg-white sticky top-0">Qty</th>
                                <th className="py-4 font-bold text-slate-400 uppercase text-xs tracking-wider text-right bg-white sticky top-0">Rate</th>
                                <th className="py-4 font-bold text-slate-400 uppercase text-xs tracking-wider text-right bg-white sticky top-0">Amount</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                            {bill.items.map((item, index) => (
                                <tr key={index}>
                                    <td className="py-4">
                                        <div className="font-bold text-slate-800 text-base">{item.productName}</div>
                                        {item.company && <div className="text-xs font-medium text-slate-400 mt-0.5">{item.company}</div>}
                                    </td>
                                    <td className="py-4 text-center text-slate-600 font-mono">{item.batchNumber || '-'}</td>
                                    <td className="py-4 text-center text-slate-600 font-medium">{item.quantity}</td>
                                    <td className="py-4 text-right text-slate-600">₹{item.purchaseRate}</td>
                                    <td className="py-4 text-right font-bold text-slate-800">₹{(item.amount || 0).toLocaleString()}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {/* Totals */}
                <div className="border-t border-gray-100 pt-8 flex justify-end">
                    <div className="w-72 space-y-3">
                        <div className="flex justify-between items-end pt-4 border-t-2 border-slate-900 border-dashed">
                            <span className="font-bold text-xl text-slate-800">Total Amount</span>
                            <span className="font-bold text-3xl text-slate-900 tracking-tight">₹{bill.totalAmount.toLocaleString()}</span>
                        </div>
                    </div>
                </div>

                {/* Print Footer */}
                <div className="mt-12 text-center hidden print:block text-xs text-gray-400">
                    Generated on {new Date().toLocaleString()}
                </div>
            </div>
        </div>
    );
};

export default PurchaseView;
