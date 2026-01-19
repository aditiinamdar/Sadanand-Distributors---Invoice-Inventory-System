import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import { Printer, ArrowLeft, Download, Share2, CheckCircle } from 'lucide-react';

const InvoiceView = () => {
    const { id } = useParams();
    const [invoice, setInvoice] = useState(null);

    useEffect(() => {
        const fetchInvoice = async () => {
            try {
                const res = await axios.get(`http://localhost:5000/api/invoices/${id}`);
                setInvoice(res.data);
            } catch (error) {
                console.error('Error:', error);
            }
        };
        fetchInvoice();
    }, [id]);

    const markAsPaid = async () => {
        if (!window.confirm("Mark this invoice as fully paid?")) return;
        try {
            const res = await axios.patch(`http://localhost:5000/api/invoices/${id}`, {
                paymentStatus: 'Paid',
                paidAmount: invoice.totalAmount
            });
            setInvoice(res.data);
        } catch (error) {
            console.error("Error updating invoice:", error);
            alert("Failed to update status");
        }
    };

    if (!invoice) return (
        <div className="flex items-center justify-center min-h-screen">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
        </div>
    );

    return (
        <div className="max-w-5xl mx-auto p-8 animate-fade-in pb-20">
            {/* No-Print Controls */}
            <div className="print:hidden flex justify-between items-center mb-8 animate-slide-up">
                <Link to="/" className="text-slate-500 hover:text-indigo-600 flex items-center gap-2 font-medium transition-colors">
                    <ArrowLeft className="h-4 w-4" /> Back to Dashboard
                </Link>
                <div className="flex gap-4">
                    {invoice.paymentStatus !== 'Paid' && (
                        <button
                            onClick={markAsPaid}
                            className="px-4 py-2 bg-emerald-50 text-emerald-700 rounded-xl font-bold shadow-sm border border-emerald-100 hover:bg-emerald-100 flex items-center gap-2 transition-all"
                        >
                            <CheckCircle className="h-4 w-4" /> Mark as Paid
                        </button>
                    )}
                    <button className="px-4 py-2 bg-white text-slate-700 rounded-xl font-bold shadow-sm border border-gray-200 hover:bg-gray-50 flex items-center gap-2 transition-all">
                        <Download className="h-4 w-4" /> Download PDF
                    </button>
                    <button
                        onClick={() => window.print()}
                        className="px-6 py-2 bg-indigo-600 text-white rounded-xl font-bold shadow-lg shadow-indigo-500/30 hover:bg-indigo-700 hover:-translate-y-1 transition-all flex items-center gap-2"
                    >
                        <Printer className="h-4 w-4" /> Print Invoice
                    </button>
                </div>
            </div>

            {/* Printable Area */}
            <div id="invoice-print" className="glass-card p-12 relative overflow-hidden print:shadow-none print:border-none print:bg-white">
                {/* Decorative Background for Screen Only */}
                <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-indigo-500/10 to-purple-500/10 rounded-bl-full -mr-16 -mt-16 print:hidden"></div>

                {/* Header */}
                <div className="flex justify-between items-start relative z-10 mb-12">
                    <div>
                        <div className="flex items-center gap-3 mb-2">
                            <h1 className="text-3xl font-bold text-slate-800 tracking-tight">INVOICE</h1>
                            <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider flex items-center gap-1 ${invoice.paymentStatus === 'Paid'
                                ? 'bg-emerald-100 text-emerald-700'
                                : 'bg-amber-100 text-amber-700'
                                }`}>
                                <CheckCircle className="h-3 w-3" /> {invoice.paymentStatus || 'Unpaid'}
                            </span>
                        </div>
                        <p className="text-slate-500 font-mono text-sm">#{invoice.invoiceNumber}</p>
                    </div>
                    <div className="text-right">
                        <h2 className="font-bold text-2xl text-indigo-600 tracking-tight mb-1">Sadanand Distributors</h2>
                        <div className="text-slate-500 text-sm space-y-1">
                            <p>123 Medicine Market</p>
                            <p>Mumbai, India 400001</p>
                            <p>contact@sadanand.com</p>
                        </div>
                    </div>
                </div>

                {/* Info Grid */}
                <div className="grid grid-cols-2 gap-12 mb-12">
                    <div className="p-6 bg-slate-50 rounded-2xl border border-slate-100 print:bg-transparent print:border-none print:p-0">
                        <h3 className="text-slate-400 uppercase text-xs font-bold tracking-wider mb-4">Bill To</h3>
                        <p className="font-bold text-slate-800 text-lg mb-1">{invoice.customerName}</p>
                        <p className="text-slate-500 font-medium">{invoice.customerPhone || 'N/A'}</p>
                    </div>
                    <div className="flex flex-col justify-center items-end text-right">
                        <div className="space-y-1">
                            <p className="text-slate-500 text-sm">Invoice Date</p>
                            <p className="font-bold text-slate-800 text-lg">{new Date(invoice.date).toLocaleDateString()}</p>
                        </div>
                    </div>
                </div>

                {/* Items */}
                <div className="mb-12 rounded-xl overflow-hidden border border-slate-200 print:border-gray-300">
                    <table className="w-full text-left">
                        <thead className="bg-slate-50 text-slate-500 uppercase text-xs font-bold tracking-wider print:bg-gray-100">
                            <tr>
                                <th className="px-6 py-4">Item Description</th>
                                <th className="px-6 py-4">Brand</th>
                                <th className="px-6 py-4 text-right">MRP</th>
                                <th className="px-6 py-4 text-right">GST</th>
                                <th className="px-6 py-4 text-center">Qty</th>
                                <th className="px-6 py-4 text-right">Price</th>
                                <th className="px-6 py-4 text-right bg-slate-100 print:bg-gray-200">Total</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 bg-white">
                            {invoice.items.map((item, i) => (
                                <tr key={i} className="print:border-b print:border-gray-200">
                                    <td className="px-6 py-4 font-bold text-slate-800">{item.product}</td>
                                    <td className="px-6 py-4 text-slate-500 text-sm">{item.brand || '-'}</td>
                                    <td className="px-6 py-4 text-right text-slate-500 text-sm font-mono">₹{item.mrp || '-'}</td>
                                    <td className="px-6 py-4 text-right text-slate-500 text-sm">{item.gst ? `${item.gst}%` : '-'}</td>
                                    <td className="px-6 py-4 text-center text-slate-600 font-medium">{item.quantity}</td>
                                    <td className="px-6 py-4 text-right text-slate-600 font-mono">₹{item.unitPrice}</td>
                                    <td className="px-6 py-4 text-right text-slate-800 font-bold font-mono bg-slate-50/50 print:bg-transparent">₹{item.total.toLocaleString()}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {/* Total */}
                <div className="flex justify-end">
                    <div className="w-72 bg-slate-900 text-white rounded-2xl p-6 print:bg-transparent print:text-black print:p-0 print:w-auto">
                        <div className="flex justify-between items-center text-lg font-bold">
                            <span>Grand Total</span>
                            <span className="text-2xl print:text-xl">₹{invoice.totalAmount.toLocaleString()}</span>
                        </div>
                        <div className="mt-2 text-indigo-200 text-xs print:hidden">
                            Inclusive of all taxes
                        </div>
                    </div>
                </div>

                {/* Footer */}
                <div className="mt-16 pt-8 border-t border-slate-100 text-center text-slate-400 text-xs">
                    <p className="font-medium mb-2">Thank you for your business!</p>
                    <p>For any queries, please contact support@sadanand.com</p>
                </div>
            </div>
        </div>
    );
};

export default InvoiceView;
