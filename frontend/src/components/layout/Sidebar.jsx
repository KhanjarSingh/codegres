import React, { useContext } from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Users, Grid, FileText, FileSignature, CreditCard, Clock, FileBarChart, LogOut, Settings } from 'lucide-react';
import { AuthContext } from '../../context/AuthContext';

const navItems = [
    { name: 'Dashboard', path: '/', icon: LayoutDashboard },
    { name: 'Customers', path: '/customers', icon: Users },
    { name: 'Items', path: '/items', icon: Grid },
    { name: 'Invoices', path: '/invoices', icon: FileText },
    { name: 'Quotes', path: '/quotes', icon: FileSignature },
    { name: 'Payments', path: '/payments', icon: CreditCard },
    { name: 'Time Tracking', path: '/time', icon: Clock },
    { name: 'Reports', path: '/reports', icon: FileBarChart },
    { name: 'Settings', path: '/settings', icon: Settings },
];

const Sidebar = () => {
    const { logout } = useContext(AuthContext);

    return (
        <div className="w-64 bg-gray-900 text-white min-h-screen flex flex-col">
            <div className="p-6 text-2xl font-bold tracking-widest text-blue-400">Codegres Invoice</div>
            <nav className="flex-1 px-4 space-y-2 mt-4">
                {navItems.map((item) => (
                    <NavLink
                        key={item.name}
                        to={item.path}
                        className={({ isActive }) =>
                            `flex items-center space-x-3 px-4 py-3 rounded-xl transition-colors ${isActive ? 'bg-blue-600 text-white shadow-lg' : 'text-gray-300 hover:bg-gray-800'
                            }`
                        }
                    >
                        <item.icon size={20} />
                        <span className="font-medium">{item.name}</span>
                    </NavLink>
                ))}
            </nav>
            <div className="p-4 border-t border-gray-800">
                <button
                    onClick={logout}
                    className="flex items-center space-x-3 px-4 py-3 w-full text-red-400 hover:bg-red-500 hover:text-white rounded-xl transition-colors"
                >
                    <LogOut size={20} />
                    <span className="font-medium">Logout</span>
                </button>
            </div>
        </div>
    );
};

export default Sidebar;
