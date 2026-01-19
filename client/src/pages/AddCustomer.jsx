import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';
import { UserPlus, Save, Phone, MapPin, User, ArrowLeft } from 'lucide-react';

const AddCustomer = () => {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        name: '',
        phone: '',
        address: ''
    });

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            await axios.post('http://localhost:5000/api/customers', formData);
            alert('Pharmacy Saved Successfully!');
            navigate('/customers');
        } catch (error) {
            console.error('Error saving pharmacy:', error);
            alert(error.response?.data?.message || 'Failed to save pharmacy');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-2xl mx-auto space-y-8 animate-fade-in pb-20">
            {/* Header */}
            <div className="flex justify-between items-end animate-slide-up">
                <div>
                    <Link to="/customers" className="text-slate-400 hover:text-indigo-600 text-sm font-bold flex items-center gap-2 mb-2 transition-colors">
                        <ArrowLeft className="h-4 w-4" /> Back to Ledger
                    </Link>
                    <h2 className="text-3xl font-bold tracking-tight text-slate-800">Add Pharmacy</h2>
                </div>
            </div>

            <form onSubmit={handleSubmit} className="glass-card p-8 rounded-2xl shadow-xl shadow-blue-500/5 animate-slide-up delay-100 space-y-6 relative overflow-hidden group">
                {/* Decorative background blob */}
                <div className="absolute top-0 right-0 -mt-10 -mr-10 w-40 h-40 bg-indigo-500/5 rounded-full blur-3xl group-hover:bg-indigo-500/10 transition-colors duration-500"></div>

                <div className="space-y-6 relative z-10">
                    <div className="space-y-2">
                        <label className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2 group/label">
                            <User className="h-4 w-4 text-indigo-500" /> Pharmacy Name
                        </label>
                        <input
                            required
                            type="text"
                            value={formData.name}
                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                            className="input-modern w-full px-4 py-3 text-lg font-bold text-slate-800 placeholder-slate-300"
                            placeholder="e.g. John Doe"
                        />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2">
                                <Phone className="h-4 w-4 text-slate-400" /> Phone Number
                            </label>
                            <input
                                type="tel"
                                value={formData.phone}
                                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                className="input-modern w-full px-4 py-3 font-medium text-slate-800 placeholder-slate-300"
                                placeholder="+91 98765 43210"
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2">
                                <MapPin className="h-4 w-4 text-slate-400" /> Address
                            </label>
                            <input
                                type="text"
                                value={formData.address}
                                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                                className="input-modern w-full px-4 py-3 font-medium text-slate-800 placeholder-slate-300"
                                placeholder="City, State"
                            />
                        </div>
                    </div>
                </div>

                <div className="pt-6 border-t border-gray-100/50 flex justify-end relative z-10">
                    <button
                        type="submit"
                        disabled={loading}
                        className="px-8 py-3 bg-slate-900 text-white rounded-xl font-bold shadow-lg hover:shadow-slate-500/20 hover:bg-black hover:-translate-y-0.5 transition-all flex items-center gap-2 active:scale-95 disabled:opacity-50"
                    >
                        {loading ? (
                            <span className="animate-pulse">Saving...</span>
                        ) : (
                            <>
                                <Save className="h-5 w-5" /> Save Pharmacy
                            </>
                        )}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default AddCustomer;
