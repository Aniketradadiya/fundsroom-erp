import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import Modal from '../components/Modal';
import Pagination, { type PaginationMeta } from '../components/Pagination';
import {
  Search,
  Plus,
  Edit,
  Trash2,
  MessageSquarePlus,
  Eye,
  Phone,
  Mail,
  Calendar,
  Filter
} from 'lucide-react';
import { useToast } from '../context/ToastContext';
import { useAuth } from '../context/AuthContext';

export const Customers: React.FC = () => {
  const [customers, setCustomers] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [pagination, setPagination] = useState<PaginationMeta>({
    totalItems: 0,
    totalPages: 1,
    currentPage: 1,
    limit: 10
  });
  const [loading, setLoading] = useState(true);
  const { toast, confirm } = useToast();
  const { hasRole } = useAuth();

  // Modals
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isFollowUpModalOpen, setIsFollowUpModalOpen] = useState(false);

  const [selectedCustomer, setSelectedCustomer] = useState<any>(null);
  const [followUpNote, setFollowUpNote] = useState('');
  const [followUpDate, setFollowUpDate] = useState('');

  // Form State
  const [formData, setFormData] = useState({
    name: '',
    mobile: '',
    email: '',
    business_name: '',
    gst_number: '',
    customer_type: 'Retail',
    address: '',
    status: 'Lead',
    follow_up_date: '',
    notes: ''
  });

  useEffect(() => {
    fetchCustomers();
  }, [search, statusFilter, typeFilter, page, limit]);

  const fetchCustomers = async () => {
    try {
      const res = await api.get('/customers', {
        params: { search, status: statusFilter, type: typeFilter, page, limit }
      });
      if (res.data.success) {
        setCustomers(res.data.customers);
        if (res.data.pagination) {
          setPagination(res.data.pagination);
        }
      }
    } catch (err) {
      console.error('Failed to fetch customers', err);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenAddModal = () => {
    setFormData({
      name: '',
      mobile: '',
      email: '',
      business_name: '',
      gst_number: '',
      customer_type: 'Retail',
      address: '',
      status: 'Lead',
      follow_up_date: '',
      notes: ''
    });
    setIsAddModalOpen(true);
  };

  const handleOpenEditModal = (customer: any) => {
    setSelectedCustomer(customer);
    setFormData({
      name: customer.name || '',
      mobile: customer.mobile || '',
      email: customer.email || '',
      business_name: customer.business_name || '',
      gst_number: customer.gst_number || '',
      customer_type: customer.customer_type || 'Retail',
      address: customer.address || '',
      status: customer.status || 'Lead',
      follow_up_date: customer.follow_up_date || '',
      notes: customer.notes || ''
    });
    setIsEditModalOpen(true);
  };

  const handleSaveCustomer = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (selectedCustomer) {
        const res = await api.put(`/customers/${selectedCustomer.id}`, formData);
        if (res.data.success) {
          toast.success('Customer profile updated successfully!');
          setIsEditModalOpen(false);
          fetchCustomers();
        }
      } else {
        const res = await api.post('/customers', formData);
        if (res.data.success) {
          toast.success('New customer added to CRM!');
          setIsAddModalOpen(false);
          fetchCustomers();
        }
      }
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to save customer details');
    }
  };

  const handleDeleteCustomer = (id: number) => {
    confirm({
      title: 'Delete Customer Record',
      message: 'Are you sure you want to delete this customer? All CRM lead histories and associations will be permanently removed.',
      type: 'danger',
      confirmText: 'Delete Customer',
      onConfirm: async () => {
        try {
          const res = await api.delete(`/customers/${id}`);
          if (res.data.success) {
            toast.success('Customer deleted successfully!');
            fetchCustomers();
          }
        } catch (err: any) {
          toast.error(err.response?.data?.message || 'Failed to delete customer');
        }
      }
    });
  };

  const handleOpenFollowUpModal = (customer: any) => {
    setSelectedCustomer(customer);
    setFollowUpNote('');
    setFollowUpDate(customer.follow_up_date || '');
    setIsFollowUpModalOpen(true);
  };

  const handleSaveFollowUp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCustomer) return;
    try {
      const res = await api.post(`/customers/${selectedCustomer.id}/follow-ups`, {
        note: followUpNote,
        follow_up_date: followUpDate || null
      });
      if (res.data.success) {
        toast.success('Follow-up note logged successfully!');
        setIsFollowUpModalOpen(false);
        fetchCustomers();
      }
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to record follow-up note');
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      {/* Action Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h2 style={{ fontSize: '1.5rem', fontWeight: 800 }}>Customer CRM Management</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
            Manage lead pipelines, client details, and sales follow-up histories.
          </p>
        </div>

        {hasRole('Admin', 'Sales') && (
          <button className="btn btn-primary" onClick={handleOpenAddModal}>
            <Plus size={18} />
            <span>Add New Customer</span>
          </button>
        )}
      </div>

      {/* Filter & Search Bar */}
      <div className="glass-card" style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', alignItems: 'center' }}>
        <div className="search-box" style={{ flex: 1, minWidth: '240px' }}>
          <Search className="search-icon" size={18} />
          <input
            type="text"
            className="form-control"
            placeholder="Search by customer name, mobile, business name..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
          />
        </div>

        <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
          <Filter size={16} style={{ color: 'var(--text-muted)' }} />
          <select
            className="form-control"
            style={{ width: 'auto' }}
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
          >
            <option value="">All Statuses</option>
            <option value="Lead">Lead</option>
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
          </select>

          <select
            className="form-control"
            style={{ width: 'auto' }}
            value={typeFilter}
            onChange={(e) => {
              setTypeFilter(e.target.value);
              setPage(1);
            }}
          >
            <option value="">All Types</option>
            <option value="Retail">Retail</option>
            <option value="Wholesale">Wholesale</option>
            <option value="Distributor">Distributor</option>
          </select>
        </div>
      </div>

      {/* Customers Table */}
      <div className="glass-card">
        <div className="table-responsive">
          <table className="custom-table">
            <thead>
              <tr>
                <th>Customer & Business</th>
                <th>Contact</th>
                <th>Type</th>
                <th>Status</th>
                <th>Follow-up Date</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {customers.map((c) => (
                <tr key={c.id}>
                  <td>
                    <div style={{ fontWeight: 700, color: 'var(--text-primary)' }}>{c.name}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                      {c.business_name || 'Individual Client'} {c.gst_number ? `| GST: ${c.gst_number}` : ''}
                    </div>
                  </td>
                  <td>
                    <div style={{ fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                      <Phone size={13} style={{ color: 'var(--text-muted)' }} />
                      <span>{c.mobile}</span>
                    </div>
                    {c.email && (
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                        <Mail size={12} />
                        <span>{c.email}</span>
                      </div>
                    )}
                  </td>
                  <td>
                    <span className="badge badge-sales">{c.customer_type}</span>
                  </td>
                  <td>
                    <span className={`badge ${c.status === 'Active' ? 'badge-active' : c.status === 'Lead' ? 'badge-lead' : 'badge-inactive'}`}>
                      {c.status}
                    </span>
                  </td>
                  <td>
                    {c.follow_up_date ? (
                      <div style={{ fontSize: '0.85rem', color: '#fbbf24', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                        <Calendar size={14} />
                        <span>{c.follow_up_date}</span>
                      </div>
                    ) : (
                      <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>None set</span>
                    )}
                  </td>
                  <td style={{ textAlign: 'right' }}>
                    <div style={{ display: 'inline-flex', gap: '0.5rem' }}>
                      <Link
                        to={`/customers/${c.id}`}
                        className="btn btn-secondary btn-sm"
                        title="View Full CRM Details"
                      >
                        <Eye size={14} />
                      </Link>

                      {hasRole('Admin', 'Sales') && (
                        <button
                          className="btn btn-secondary btn-sm"
                          title="Add Follow-up Note"
                          onClick={() => handleOpenFollowUpModal(c)}
                        >
                          <MessageSquarePlus size={14} />
                        </button>
                      )}

                      {hasRole('Admin', 'Sales') && (
                        <button
                          className="btn btn-secondary btn-sm"
                          title="Edit Customer"
                          onClick={() => handleOpenEditModal(c)}
                        >
                          <Edit size={14} />
                        </button>
                      )}

                      {hasRole('Admin') && (
                        <button
                          className="btn btn-danger btn-sm"
                          title="Delete Customer"
                          onClick={() => handleDeleteCustomer(c.id)}
                        >
                          <Trash2 size={14} />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}

              {customers.length === 0 && !loading && (
                <tr>
                  <td colSpan={6} style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
                    No customer records found matching your filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Bar */}
        <Pagination
          pagination={pagination}
          onPageChange={(p) => setPage(p)}
          onLimitChange={(l) => { setLimit(l); setPage(1); }}
        />
      </div>

      {/* Add / Edit Customer Modal */}
      <Modal
        isOpen={isAddModalOpen || isEditModalOpen}
        onClose={() => { setIsAddModalOpen(false); setIsEditModalOpen(false); }}
        title={selectedCustomer ? 'Edit Customer Profile' : 'Add New Customer'}
      >
        <form onSubmit={handleSaveCustomer}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div className="form-group">
              <label>Full Name *</label>
              <input
                type="text"
                className="form-control"
                required
                placeholder="e.g. Rahul Sharma"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label>Mobile Number *</label>
              <input
                type="tel"
                className="form-control"
                required
                placeholder="10-digit mobile number"
                value={formData.mobile}
                onChange={(e) => setFormData({ ...formData, mobile: e.target.value })}
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div className="form-group">
              <label>Email Address</label>
              <input
                type="email"
                className="form-control"
                placeholder="name@company.com"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label>Business / Company Name</label>
              <input
                type="text"
                className="form-control"
                placeholder="e.g. Sharma Enterprise"
                value={formData.business_name}
                onChange={(e) => setFormData({ ...formData, business_name: e.target.value })}
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem' }}>
            <div className="form-group">
              <label>GST Number</label>
              <input
                type="text"
                className="form-control"
                placeholder="27ABCDE1234F1Z5"
                value={formData.gst_number}
                onChange={(e) => setFormData({ ...formData, gst_number: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label>Customer Type *</label>
              <select
                className="form-control"
                value={formData.customer_type}
                onChange={(e) => setFormData({ ...formData, customer_type: e.target.value })}
              >
                <option value="Retail">Retail</option>
                <option value="Wholesale">Wholesale</option>
                <option value="Distributor">Distributor</option>
              </select>
            </div>

            <div className="form-group">
              <label>Lead Status *</label>
              <select
                className="form-control"
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value })}
              >
                <option value="Lead">Lead</option>
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>
          </div>

          <div className="form-group">
            <label>Next Follow-up Date</label>
            <input
              type="date"
              className="form-control"
              value={formData.follow_up_date}
              onChange={(e) => setFormData({ ...formData, follow_up_date: e.target.value })}
            />
          </div>

          <div className="form-group">
            <label>Address</label>
            <textarea
              className="form-control"
              placeholder="Full billing / delivery address"
              value={formData.address}
              onChange={(e) => setFormData({ ...formData, address: e.target.value })}
            />
          </div>

          <div className="form-group">
            <label>Initial Notes / Preferences</label>
            <textarea
              className="form-control"
              placeholder="Customer requirements or special terms..."
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1.5rem' }}>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => { setIsAddModalOpen(false); setIsEditModalOpen(false); }}
            >
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              {selectedCustomer ? 'Save Changes' : 'Add Customer'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Add Follow-Up Modal */}
      <Modal
        isOpen={isFollowUpModalOpen}
        onClose={() => setIsFollowUpModalOpen(false)}
        title={`Add Follow-up Note for ${selectedCustomer?.name || ''}`}
      >
        <form onSubmit={handleSaveFollowUp}>
          <div className="form-group">
            <label>Follow-up Note *</label>
            <textarea
              className="form-control"
              required
              placeholder="Record details of conversation, email interaction, or price quote requested..."
              value={followUpNote}
              onChange={(e) => setFollowUpNote(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label>Next Follow-up Date</label>
            <input
              type="date"
              className="form-control"
              value={followUpDate}
              onChange={(e) => setFollowUpDate(e.target.value)}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1.5rem' }}>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setIsFollowUpModalOpen(false)}
            >
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              Save Follow-up Note
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Customers;
