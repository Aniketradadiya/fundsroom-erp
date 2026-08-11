import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import Modal from '../components/Modal';
import Pagination, { type PaginationMeta } from '../components/Pagination';
import { exportChallanPDF } from '../utils/pdfExport';
import {
  Plus,
  Search,
  CheckCircle2,
  XCircle,
  Download,
  Eye,
  AlertCircle,
  Filter
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export const Challans: React.FC = () => {
  const [challans, setChallans] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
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

  // View Challan Modal
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [activeChallan, setActiveChallan] = useState<any>(null);
  const [challanItems, setChallanItems] = useState<any[]>([]);

  // Stock Error Banner State
  const [stockError, setStockError] = useState<string | null>(null);

  const { hasRole } = useAuth();

  useEffect(() => {
    fetchChallans();
  }, [search, statusFilter, page, limit]);

  const fetchChallans = async () => {
    try {
      const res = await api.get('/challans', {
        params: { search, status: statusFilter, page, limit }
      });
      if (res.data.success) {
        setChallans(res.data.challans);
        if (res.data.pagination) {
          setPagination(res.data.pagination);
        }
      }
    } catch (err) {
      console.error('Failed to fetch sales challans', err);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenViewModal = async (id: number) => {
    try {
      const res = await api.get(`/challans/${id}`);
      if (res.data.success) {
        setActiveChallan(res.data.challan);
        setChallanItems(res.data.items);
        setIsViewModalOpen(true);
      }
    } catch (err: any) {
      toast.error('Failed to fetch challan details');
    }
  };

  const handleConfirmChallan = (challan: any) => {
    setStockError(null);
    confirm({
      title: `Confirm Sales Challan #${challan.challan_number}`,
      message: 'Confirming this challan will deduct stock for all line items from the warehouse and update stock movement logs. Continue?',
      type: 'warning',
      confirmText: 'Confirm & Reduce Stock',
      onConfirm: async () => {
        try {
          const res = await api.put(`/challans/${challan.id}/confirm`);
          if (res.data.success) {
            toast.success(res.data.message || 'Challan confirmed successfully!');
            fetchChallans();
          }
        } catch (err: any) {
          const errMessage = err.response?.data?.message || 'Failed to confirm challan';
          setStockError(errMessage);
          toast.error(errMessage);
        }
      }
    });
  };

  const handleCancelChallan = (challan: any) => {
    confirm({
      title: `Cancel Sales Challan #${challan.challan_number}`,
      message: 'Are you sure you want to cancel this sales challan? Cancelled challans cannot be edited or confirmed.',
      type: 'danger',
      confirmText: 'Cancel Challan',
      onConfirm: async () => {
        try {
          const res = await api.put(`/challans/${challan.id}/cancel`);
          if (res.data.success) {
            toast.success('Challan cancelled successfully');
            fetchChallans();
          }
        } catch (err: any) {
          toast.error(err.response?.data?.message || 'Failed to cancel challan');
        }
      }
    });
  };

  const handleDownloadPDF = async (challan: any) => {
    try {
      let fullChallan = activeChallan;
      let items = challanItems;

      if (!activeChallan || activeChallan.id !== challan.id) {
        const res = await api.get(`/challans/${challan.id}`);
        if (res.data.success) {
          fullChallan = res.data.challan;
          items = res.data.items;
        }
      }

      if (fullChallan && items) {
        exportChallanPDF(fullChallan, items);
        toast.success(`PDF for ${fullChallan.challan_number} generated!`);
      }
    } catch (err) {
      toast.error('Failed to generate PDF invoice');
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h2 style={{ fontSize: '1.5rem', fontWeight: 800 }}>Sales Challans Operations</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
            Dispatch documents, order fulfillment, and auto stock deduction logs.
          </p>
        </div>

        {hasRole('Admin', 'Sales', 'Accounts') && (
          <Link to="/challans/new" className="btn btn-primary">
            <Plus size={18} />
            <span>Create New Challan</span>
          </Link>
        )}
      </div>

      {/* Insufficient Stock Error Banner */}
      {stockError && (
        <div className="glass-card" style={{ border: '1px solid rgba(244, 63, 94, 0.4)', background: 'rgba(244, 63, 94, 0.12)', color: '#fb7185' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <AlertCircle size={24} />
              <div>
                <strong style={{ fontSize: '1rem', display: 'block' }}>Stock Validation Failed (400 Bad Request)</strong>
                <span style={{ fontSize: '0.875rem' }}>{stockError}</span>
              </div>
            </div>
            <button className="btn btn-secondary btn-sm" onClick={() => setStockError(null)}>Dismiss</button>
          </div>
        </div>
      )}

      {/* Filter & Search Bar */}
      <div className="glass-card" style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', alignItems: 'center' }}>
        <div className="search-box" style={{ flex: 1, minWidth: '240px' }}>
          <Search className="search-icon" size={18} />
          <input
            type="text"
            className="form-control"
            placeholder="Search by challan number, customer name, business..."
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
            <option value="">All Statuses (Draft, Confirmed, Cancelled)</option>
            <option value="Draft">Draft (Pending)</option>
            <option value="Confirmed">Confirmed (Dispatched)</option>
            <option value="Cancelled">Cancelled</option>
          </select>
        </div>
      </div>

      {/* Sales Challans Table */}
      <div className="glass-card">
        <div className="table-responsive">
          <table className="custom-table">
            <thead>
              <tr>
                <th>Challan No.</th>
                <th>Customer & Business</th>
                <th>Total Qty</th>
                <th>Total Value</th>
                <th>Status</th>
                <th>Created Date</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {challans.map((ch) => (
                <tr key={ch.id}>
                  <td>
                    <div style={{ fontWeight: 800, color: 'var(--text-primary)' }}><code>{ch.challan_number}</code></div>
                    <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Created by {ch.created_by_name || 'System'}</div>
                  </td>
                  <td>
                    <div style={{ fontWeight: 700 }}>{ch.customer_name}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{ch.business_name || 'Individual'}</div>
                  </td>
                  <td style={{ fontWeight: 700 }}>{ch.total_quantity} items</td>
                  <td style={{ fontWeight: 800, color: '#34d399' }}>₹{Number(ch.total_amount).toLocaleString('en-IN')}</td>
                  <td>
                    <span className={`badge ${ch.status === 'Confirmed' ? 'badge-confirmed' : ch.status === 'Draft' ? 'badge-draft' : 'badge-cancelled'}`}>
                      {ch.status}
                    </span>
                  </td>
                  <td style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    {new Date(ch.created_at).toLocaleDateString()}
                  </td>
                  <td style={{ textAlign: 'right' }}>
                    <div style={{ display: 'inline-flex', gap: '0.4rem' }}>
                      <button
                        className="btn btn-secondary btn-sm"
                        title="View Challan Details"
                        onClick={() => handleOpenViewModal(ch.id)}
                      >
                        <Eye size={14} />
                      </button>

                      <button
                        className="btn btn-secondary btn-sm"
                        title="Export PDF Invoice"
                        onClick={() => handleDownloadPDF(ch)}
                      >
                        <Download size={14} />
                      </button>

                      {ch.status === 'Draft' && (
                        <>
                          <button
                            className="btn btn-success btn-sm"
                            title="Confirm & Dispatch Stock"
                            onClick={() => handleConfirmChallan(ch)}
                          >
                            <CheckCircle2 size={14} />
                            <span>Confirm</span>
                          </button>

                          <button
                            className="btn btn-danger btn-sm"
                            title="Cancel Challan"
                            onClick={() => handleCancelChallan(ch)}
                          >
                            <XCircle size={14} />
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}

              {challans.length === 0 && !loading && (
                <tr>
                  <td colSpan={7} style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
                    No sales challans recorded.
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

      {/* View Challan Details Modal */}
      <Modal
        isOpen={isViewModalOpen}
        onClose={() => setIsViewModalOpen(false)}
        title={`Sales Challan Details - ${activeChallan?.challan_number || ''}`}
      >
        {activeChallan && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            {/* Summary Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', padding: '1rem', background: 'rgba(0,0,0,0.2)', borderRadius: 'var(--radius-sm)' }}>
              <div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Customer Info</div>
                <div style={{ fontWeight: 700, fontSize: '1rem' }}>{activeChallan.customer_name}</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{activeChallan.business_name}</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Mobile: {activeChallan.customer_mobile}</div>
                {activeChallan.gst_number && <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>GST: {activeChallan.gst_number}</div>}
              </div>

              <div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Challan Overview</div>
                <div style={{ fontSize: '0.85rem' }}>Status: <span className={`badge ${activeChallan.status === 'Confirmed' ? 'badge-confirmed' : activeChallan.status === 'Draft' ? 'badge-draft' : 'badge-cancelled'}`}>{activeChallan.status}</span></div>
                <div style={{ fontSize: '0.85rem', marginTop: '0.25rem' }}>Created: {new Date(activeChallan.created_at).toLocaleString()}</div>
                <div style={{ fontSize: '0.85rem' }}>Prepared By: {activeChallan.created_by_name || 'System'} ({activeChallan.created_by_role || 'Staff'})</div>
              </div>
            </div>

            {/* Line Items Table */}
            <div>
              <h4 style={{ fontSize: '0.9rem', fontWeight: 700, marginBottom: '0.5rem' }}>Dispatched Line Items</h4>
              <table className="custom-table" style={{ fontSize: '0.8rem' }}>
                <thead>
                  <tr>
                    <th>Product & SKU</th>
                    <th>Unit Price</th>
                    <th>Qty</th>
                    <th>Available Stock</th>
                    <th>Subtotal</th>
                  </tr>
                </thead>
                <tbody>
                  {challanItems.map((item) => {
                    const subtotal = Number(item.unit_price) * Number(item.quantity);
                    const stockInsufficient = activeChallan.status === 'Draft' && item.current_product_stock < item.quantity;
                    return (
                      <tr key={item.id} style={{ background: stockInsufficient ? 'rgba(244,63,94,0.1)' : undefined }}>
                        <td>
                          <div style={{ fontWeight: 700 }}>{item.product_name}</div>
                          <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}><code>{item.sku}</code></div>
                        </td>
                        <td>₹{Number(item.unit_price).toLocaleString('en-IN')}</td>
                        <td style={{ fontWeight: 700 }}>{item.quantity}</td>
                        <td>
                          <span style={{ color: stockInsufficient ? '#fb7185' : '#34d399', fontWeight: 700 }}>
                            {item.current_product_stock} units
                            {stockInsufficient && ' ⚠ (Low Stock)'}
                          </span>
                        </td>
                        <td style={{ fontWeight: 700 }}>₹{subtotal.toLocaleString('en-IN')}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Total Footer */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '1rem', borderTop: '1px solid var(--border-color)' }}>
              <button
                className="btn btn-secondary"
                onClick={() => handleDownloadPDF(activeChallan)}
              >
                <Download size={16} />
                <span>Download PDF Invoice</span>
              </button>

              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Total Amount:</div>
                <div style={{ fontSize: '1.35rem', fontWeight: 800, color: '#34d399' }}>
                  ₹{Number(activeChallan.total_amount).toLocaleString('en-IN')}
                </div>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default Challans;
