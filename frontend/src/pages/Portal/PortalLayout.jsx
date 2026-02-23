import React from 'react';
import { Outlet, useParams, Link, useLocation } from 'react-router-dom';
import { FileText, PieChart } from 'lucide-react';

const PortalLayout = () => {
    const { token } = useParams();
    const location = useLocation();

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col">
            {/* Simple Top Nav for Portal */}
            <header className="bg-white shadow border-b border-gray-200">
                <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
                    <h1 className="text-xl font-bold text-gray-800">Customer Portal</h1>
                </div>
            </header>

            <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col md:flex-row gap-8 w-full">

                {/* Sidebar Navigation */}
                <aside className="w-full md:w-64 flex-shrink-0">
                    <nav className="space-y-2">
                        <Link
                            to={`/portal/${token}`}
                            className={`flex items-center space-x-3 px-4 py-3 rounded-lg font-medium transition-colors ${location.pathname === `/portal/${token}` ? 'bg-blue-50 text-blue-700' : 'text-gray-600 hover:bg-gray-100'
                                }`}
                        >
                            <FileText size={20} />
                            <span>My Invoices</span>
                        </Link>
                        <Link
                            to={`/portal/${token}/statement`}
                            className={`flex items-center space-x-3 px-4 py-3 rounded-lg font-medium transition-colors ${location.pathname.includes('/statement') ? 'bg-blue-50 text-blue-700' : 'text-gray-600 hover:bg-gray-100'
                                }`}
                        >
                            <PieChart size={20} />
                            <span>Account Statement</span>
                        </Link>
                    </nav>
                </aside>

                {/* Main Content Area */}
                <main className="flex-1">
                    <Outlet context={{ token }} />
                </main>
            </div>
        </div>
    );
};

export default PortalLayout;
