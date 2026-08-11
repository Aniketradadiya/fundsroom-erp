import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import StatCard from '../components/StatCard';
import {
  Users,
  Package,
  FileText,
  AlertTriangle,
  Plus,
  ArrowRight,
  Boxes,
  ArrowUpRight,
  ArrowDownRight
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const Dashboard: React.FC = () => {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const { user, hasRole } = useAuth();

  useEffect(() => {
    fetchDashboardStats();
  }, []);

  const fetchDashboardStats = async () => {
    try {
      const res = await api.get('/dashboard/stats');
      if (res.data.success) {
        setData(res.data);
      }
    } catch (err) {
      console.error('Failed to load dashboard stats', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div style={{ color: 'var(--text-muted)' }}>Loading operational statistics...</div>;
  }

  const { stats, recentChallans, recentStockMovements, lowStockProducts } = data || {};
  const roleName = user?.role || 'User';
  const userName = user?.name || 'User';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      {/* Welcome Banner */}
      <div className="glass-card" style={{
        background: 'linear-gradient(135deg, rgba(59, 130, 246, 0.15) 0%, rgba(139, 92, 246, 0.1) 100%)',
        border: '1px solid rgba(59, 130, 246, 0.25)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '1rem'
      }}>
        <div>
          <h2 style={{ fontSize: '1.5rem', fontWeight: 800 }}>
            Welcome back, {userName} 👋
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginTop: '0.25rem' }}>
            Logged in as <strong style={{ color: '#fff' }}>{roleName} Role</strong>. Real-time overview of Fundsroom ERP & CRM.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
          {hasRole('Admin', 'Sales', 'Accounts') && (
            <Link to="/challans/new" className="btn btn-primary">
              <Plus size={18} />
              <span>Create Sales Challan</span>
            </Link>
          )}

          {hasRole('Admin', 'Warehouse') && (
            <Link to="/inventory" className="btn btn-secondary">
              <Boxes size={18} />
              <span>Adjust Stock</span>
            </Link>
          )}
        </div>
      </div>

      {/* KPI Stat Cards Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.25rem' }}>
        <StatCard
          title="Total Customers"
          value={stats?.totalCustomers || 0}
          subtitle="Active CRM Leads & Clients"
          icon={<Users size={24} />}
          colorGradient="linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)"
        />

        <StatCard
          title="Product Inventory"
          value={stats?.totalProducts || 0}
          subtitle={`Total Value: ₹${Number(stats?.totalStockValue || 0).toLocaleString('en-IN')}`}
          icon={<Package size={24} />}
          colorGradient="linear-gradient(135deg, #8b5cf6 0%, #6d28d9 100%)"
        />

        <StatCard
          title="Sales Challans"
          value={stats?.totalChallans || 0}
          subtitle={`${stats?.confirmedChallans || 0} Confirmed | ${stats?.draftChallans || 0} Draft`}
          icon={<FileText size={24} />}
          colorGradient="linear-gradient(135deg, #10b981 0%, #047857 100%)"
        />

        <StatCard
          title="Low Stock Alert"
          value={stats?.lowStockCount || 0}
          subtitle="Products below min threshold"
          icon={<AlertTriangle size={24} />}
          colorGradient="linear-gradient(135deg, #f43f5e 0%, #be123c 100%)"
          alert={stats?.lowStockCount > 0}
        />
      </div>

      {/* Low Stock Warning Section */}
      {lowStockProducts && lowStockProducts.length > 0 && (
        <div className="glass-card" style={{ border: '1px solid rgba(244, 63, 94, 0.35)', background: 'rgba(244, 63, 94, 0.05)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem', color: '#fb7185' }}>
            <AlertTriangle size={20} />
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700 }}>
              Critical Inventory Warnings ({lowStockProducts.length} Items Low)
            </h3>
          </div>

          <div className="table-responsive">
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Product Name</th>
                  <th>SKU</th>
                  <th>Current Stock</th>
                  <th>Min Alert Threshold</th>
                  <th>Warehouse Location</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {lowStockProducts.map((p: any) => (
                  <tr key={p.id}>
                    <td style={{ fontWeight: 700 }}>{p.name}</td>
                    <td><code style={{ color: '#94a3b8' }}>{p.sku}</code></td>
                    <td style={{ color: '#fb7185', fontWeight: 800 }}>{p.current_stock} units</td>
                    <td>{p.min_stock_quantity} units</td>
                    <td>{p.warehouse_location || 'Main'}</td>
                    <td>
                      <span className="badge badge-cancelled">⚠ Low Stock</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Main Dual Grid: Recent Challans & Stock Activity */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.5rem' }}>
        {/* Recent Sales Challans */}
        <div className="glass-card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700 }}>Recent Sales Challans</h3>
            <Link to="/challans" style={{ color: 'var(--accent-blue)', fontSize: '0.85rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.25rem', textDecoration: 'none' }}>
              <span>View All</span>
              <ArrowRight size={16} />
            </Link>
          </div>

          <div className="table-responsive">
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Challan No</th>
                  <th>Customer</th>
                  <th>Amount</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {recentChallans && recentChallans.map((c: any) => (
                  <tr key={c.id}>
                    <td style={{ fontWeight: 700 }}>{c.challan_number}</td>
                    <td>{c.customer_name}</td>
                    <td style={{ fontWeight: 700 }}>₹{Number(c.total_amount).toLocaleString('en-IN')}</td>
                    <td>
                      <span className={`badge ${c.status === 'Confirmed' ? 'badge-confirmed' : c.status === 'Draft' ? 'badge-draft' : 'badge-cancelled'}`}>
                        {c.status}
                      </span>
                    </td>
                  </tr>
                ))}
                {(!recentChallans || recentChallans.length === 0) && (
                  <tr><td colSpan={4} style={{ textAlign: 'center', color: 'var(--text-muted)' }}>No recent challans found.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Recent Stock Movements */}
        <div className="glass-card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700 }}>Stock Movement Logs</h3>
            <Link to="/inventory" style={{ color: 'var(--accent-purple)', fontSize: '0.85rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.25rem', textDecoration: 'none' }}>
              <span>View History</span>
              <ArrowRight size={16} />
            </Link>
          </div>

          <div className="table-responsive">
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Type</th>
                  <th>Quantity</th>
                  <th>Reason</th>
                </tr>
              </thead>
              <tbody>
                {recentStockMovements && recentStockMovements.map((sm: any) => (
                  <tr key={sm.id}>
                    <td style={{ fontWeight: 600 }}>{sm.product_name}</td>
                    <td>
                      <span className={`badge ${sm.movement_type === 'IN' ? 'badge-in' : 'badge-out'}`}>
                        {sm.movement_type === 'IN' ? <ArrowDownRight size={12} /> : <ArrowUpRight size={12} />}
                        {sm.movement_type}
                      </span>
                    </td>
                    <td style={{ fontWeight: 800, color: sm.movement_type === 'IN' ? '#34d399' : '#fb7185' }}>
                      {sm.movement_type === 'IN' ? `+${sm.quantity}` : `-${sm.quantity}`}
                    </td>
                    <td style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{sm.reason}</td>
                  </tr>
                ))}
                {(!recentStockMovements || recentStockMovements.length === 0) && (
                  <tr><td colSpan={4} style={{ textAlign: 'center', color: 'var(--text-muted)' }}>No stock movement records.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
