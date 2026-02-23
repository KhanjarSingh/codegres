import React, { useContext } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthContext } from './context/AuthContext';
import Layout from './components/layout/Layout';
import Login from './pages/Auth/Login';
import Register from './pages/Auth/Register';
import Dashboard from './pages/Dashboard/Dashboard';
import Customers from './pages/Customers/Customers';
import Items from './pages/Items/Items';
import Invoices from './pages/Invoices/Invoices';
import InvoiceForm from './pages/Invoices/InvoiceForm';
import Quotes from './pages/Quotes/Quotes';
import QuoteForm from './pages/Quotes/QuoteForm';
import Payments from './pages/Payments/Payments';
import TimeTracking from './pages/TimeTracking/TimeTracking';
import Expenses from './pages/Expenses/Expenses';
import Settings from './pages/Settings/Settings';
import PortalLayout from './pages/Portal/PortalLayout';
import PortalInvoices from './pages/Portal/PortalInvoices';
import PortalStatement from './pages/Portal/PortalStatement';

const ProtectedRoute = ({ children }) => {
  const { user, loading } = useContext(AuthContext);
  if (loading) return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  if (!user) return <Navigate to="/login" replace />;
  return children;
};

const App = () => {
  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Public Customer Portal Routes */}
        <Route path="/portal/:token" element={<PortalLayout />}>
          <Route index element={<PortalInvoices />} />
          <Route path="statement" element={<PortalStatement />} />
        </Route>

        {/* Admin Application Routes */}
        <Route path="/" element={
          <ProtectedRoute>
            <Layout />
          </ProtectedRoute>
        }>
          <Route index element={<Dashboard />} />
          <Route path="customers" element={<Customers />} />
          <Route path="items" element={<Items />} />
          <Route path="invoices" element={<Invoices />} />
          <Route path="invoices/new" element={<InvoiceForm />} />
          <Route path="quotes" element={<Quotes />} />
          <Route path="quotes/new" element={<QuoteForm />} />
          <Route path="payments" element={<Payments />} />
          <Route path="time" element={<TimeTracking />} />
          <Route path="expenses" element={<Expenses />} />
          <Route path="reports" element={<div className="p-6">Reports Component (To be implemented)</div>} />
          <Route path="settings" element={<Settings />} />
        </Route>
      </Routes>
    </Router>
  );
};

export default App;
