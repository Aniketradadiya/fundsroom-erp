import React from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import Navbar from './Navbar';

export const Layout: React.FC = () => {
  const location = useLocation();

  const getPageTitle = (path: string) => {
    if (path.startsWith('/dashboard')) return 'Operational Dashboard';
    if (path.startsWith('/customers/')) return 'Customer CRM Profile';
    if (path.startsWith('/customers')) return 'Customer Management';
    if (path.startsWith('/products')) return 'Product Inventory Catalog';
    if (path.startsWith('/inventory')) return 'Stock Movement Logs';
    if (path.startsWith('/challans/new')) return 'Create Sales Challan';
    if (path.startsWith('/challans')) return 'Sales Challan Operations';
    if (path.startsWith('/users')) return 'User Roles & Access Control';
    return 'Fundsroom Operations Portal';
  };

  return (
    <div className="app-container">
      <Sidebar />
      <div className="main-content">
        <Navbar title={getPageTitle(location.pathname)} />
        <main className="page-body">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default Layout;
