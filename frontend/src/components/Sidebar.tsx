import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  Package,
  ArrowRightLeft,
  FileText,
  UserCheck,
  Building2,
  LogOut
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const Sidebar: React.FC = () => {
  const { user, logout, hasRole } = useAuth();

  const getRoleBadgeClass = (role?: string) => {
    switch (role) {
      case 'Admin': return 'badge-admin';
      case 'Sales': return 'badge-sales';
      case 'Warehouse': return 'badge-warehouse';
      case 'Accounts': return 'badge-accounts';
      default: return 'badge-sales';
    }
  };

  const currentRole = user?.role || 'Guest';
  const currentName = user?.name || 'Logged Out';
  const currentEmail = user?.email || '';

  return (
    <aside style={{
      width: '260px',
      height: '100vh',
      background: 'var(--bg-sidebar)',
      borderRight: '1px solid var(--border-color)',
      display: 'flex',
      flexDirection: 'column',
      flexShrink: 0,
      position: 'sticky',
      top: 0,
      left: 0,
      zIndex: 100
    }}>
      {/* Brand Header */}
      <div style={{
        padding: '1.5rem',
        borderBottom: '1px solid var(--border-color)',
        display: 'flex',
        alignItems: 'center',
        gap: '0.75rem',
        flexShrink: 0
      }}>
        <div style={{
          width: '38px',
          height: '38px',
          borderRadius: '10px',
          background: 'linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: '#fff',
          boxShadow: 'var(--shadow-glow)'
        }}>
          <Building2 size={22} />
        </div>
        <div>
          <h2 style={{ fontSize: '1.1rem', fontWeight: 800, background: 'linear-gradient(90deg, #fff, #94a3b8)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            FUNDSROOM
          </h2>
          <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: 600, letterSpacing: '0.08em' }}>
            ERP & CRM PORTAL
          </span>
        </div>
      </div>

      {/* Role-Managed Navigation Links */}
      <nav style={{ padding: '1.25rem 0.85rem', flex: 1, display: 'flex', flexDirection: 'column', gap: '0.35rem', overflowY: 'auto' }}>
        <NavLink
          to="/dashboard"
          className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
        >
          <LayoutDashboard size={18} />
          <span>Dashboard</span>
        </NavLink>

        {hasRole('Admin', 'Sales', 'Accounts') && (
          <NavLink
            to="/customers"
            className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
          >
            <Users size={18} />
            <span>Customer CRM</span>
          </NavLink>
        )}

        <NavLink
          to="/products"
          className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
        >
          <Package size={18} />
          <span>Products Catalog</span>
        </NavLink>

        {hasRole('Admin', 'Warehouse') && (
          <NavLink
            to="/inventory"
            className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
          >
            <ArrowRightLeft size={18} />
            <span>Stock Movements</span>
          </NavLink>
        )}

        <NavLink
          to="/challans"
          className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
        >
          <FileText size={18} />
          <span>Sales Challans</span>
        </NavLink>

        {hasRole('Admin') && (
          <NavLink
            to="/users"
            className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
          >
            <UserCheck size={18} />
            <span>User Roles</span>
          </NavLink>
        )}
      </nav>

      {/* Footer / Current User Info with Logout Button */}
      <div style={{
        padding: '1.25rem',
        borderTop: '1px solid var(--border-color)',
        background: 'rgba(0,0,0,0.15)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexShrink: 0
      }}>
        <div style={{ minWidth: 0, flex: 1 }}>
          <div style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.2rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {currentName}
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.5rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {currentEmail}
          </div>
          <span className={`badge ${getRoleBadgeClass(currentRole)}`}>
            {currentRole} Role
          </span>
        </div>

        <button
          onClick={logout}
          className="btn btn-secondary btn-sm"
          style={{ padding: '0.45rem', marginLeft: '0.5rem', flexShrink: 0 }}
          title="Sign Out / Logout"
        >
          <LogOut size={16} />
        </button>
      </div>

      <style>{`
        .sidebar-link {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          padding: 0.75rem 1rem;
          color: var(--text-secondary);
          font-size: 0.9rem;
          font-weight: 600;
          border-radius: var(--radius-sm);
          text-decoration: none;
          transition: all 0.2s ease;
        }
        .sidebar-link:hover {
          color: var(--text-primary);
          background: rgba(255, 255, 255, 0.05);
        }
        .sidebar-link.active {
          color: #fff;
          background: linear-gradient(90deg, rgba(59, 130, 246, 0.2) 0%, rgba(59, 130, 246, 0.05) 100%);
          border-left: 3px solid var(--accent-blue);
        }
      `}</style>
    </aside>
  );
};

export default Sidebar;
