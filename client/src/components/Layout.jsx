import { Outlet, Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, PlusCircle, Pill, FileText, Package, Users, UserPlus } from 'lucide-react';

const Layout = () => {
    const location = useLocation();

    const navItems = [
        { path: '/', label: 'Dashboard', icon: LayoutDashboard },
        { path: '/create', label: 'New Invoice', icon: PlusCircle },
        { path: '/customers', label: 'Pharmacy Ledger', icon: Users },
        { path: '/customers/add', label: 'Add Pharmacy', icon: UserPlus },
        { path: '/purchases', label: 'Purchase History', icon: FileText },
        { path: '/products', label: 'Inventory List', icon: Package },
        { path: '/add-product', label: 'Add Product', icon: PlusCircle },
        { path: '/purchase', label: 'Add Stock', icon: Pill },
    ];

    return (
        <div className="flex h-screen overflow-hidden bg-transparent">
            {/* Glass Sidebar */}
            <div className="w-72 relative z-20 flex flex-col m-4 rounded-3xl glass-card border-none bg-white/70">
                <div className="p-8 flex items-center gap-3">
                    <div className="bg-gradient-to-tr from-indigo-500 to-purple-500 text-white p-2.5 rounded-xl shadow-lg shadow-indigo-500/30">
                        <Pill className="h-6 w-6" />
                    </div>
                    <div>
                        <span className="font-bold text-2xl tracking-tight text-slate-800 block">Sadanand Distributors</span>
                        <span className="text-xs font-medium text-slate-400 tracking-wider uppercase">Distributor Portal</span>
                    </div>
                </div>

                <nav className="flex-1 px-4 space-y-2 overflow-y-auto custom-scrollbar pb-4">
                    {navItems.map((item) => {
                        const Icon = item.icon;
                        const isActive = location.pathname === item.path;

                        return (
                            <Link
                                key={item.path}
                                to={item.path}
                                className={`group flex items-center gap-4 px-4 py-3.5 rounded-2xl text-sm font-semibold transition-all duration-300 ${isActive
                                    ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-lg shadow-indigo-500/30 translate-x-2'
                                    : 'text-slate-500 hover:bg-white/50 hover:text-indigo-600 hover:translate-x-1'
                                    }`}
                            >
                                <Icon className={`h-5 w-5 transition-transform ${isActive ? 'scale-110' : 'group-hover:scale-110'}`} />
                                {item.label}
                            </Link>
                        );
                    })}
                </nav>

                <div className="p-6 mt-auto">
                    <div className="glass-panel p-4 flex items-center gap-3">
                        <div className="h-10 w-10 rounded-full bg-gradient-to-br from-blue-400 to-indigo-500 flex items-center justify-center text-white font-bold shadow-md">
                            A
                        </div>
                        <div className="overflow-hidden">
                            <p className="text-sm font-bold text-slate-800 truncate">Admin User</p>
                            <p className="text-xs text-slate-500 truncate">admin@sadanand.com</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Main Content Area */}
            <div className="flex-1 flex flex-col relative z-10 overflow-hidden">
                {/* Floating Header */}
                <header className="h-24 flex items-center justify-between px-8 py-4">
                    <div className="animate-fade-in">
                        <h1 className="text-3xl font-bold text-slate-800 tracking-tight">
                            {navItems.find(i => i.path === location.pathname)?.label || 'Overview'}
                        </h1>
                        <p className="text-slate-500 text-sm mt-1">Welcome back, let's get to work.</p>
                    </div>
                    <div className="flex items-center gap-4">
                        <div className="glass-panel px-4 py-2 flex items-center gap-2 text-sm font-medium text-slate-600">
                            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                            System Operational
                        </div>
                    </div>
                </header>

                <main className="flex-1 overflow-auto px-8 pb-8 custom-scrollbar">
                    <Outlet />
                </main>
            </div>
        </div>
    );
};

export default Layout;
