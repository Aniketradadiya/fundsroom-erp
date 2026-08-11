import React, { useState, useEffect } from 'react';
import api from '../services/api';
import Modal from '../components/Modal';
import Pagination, { type PaginationMeta } from '../components/Pagination';
import {
  ArrowUpRight,
  ArrowDownRight,
  Plus,
  Filter
} from 'lucide-react';
import { useToast } from '../context/ToastContext';

export const Inventory: React.FC = () => {
  const [movements, setMovements] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [typeFilter, setTypeFilter] = useState('');
  const [productFilter, setProductFilter] = useState('');
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [pagination, setPagination] = useState<PaginationMeta>({
    totalItems: 0,
    totalPages: 1,
    currentPage: 1,
    limit: 10
  });
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  // Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    product_id: '',
    quantity: '1',
    movement_type: 'IN',
    reason: 'Manual Restock'
  });

  useEffect(() => {
    fetchData();
  }, [typeFilter, productFilter, page, limit]);

  const fetchData = async () => {
    try {
      const [movRes, prodRes] = await Promise.all([
        api.get('/stock/movements', { params: { type: typeFilter, product_id: productFilter, page, limit } }),
        api.get('/products')
      ]);

      if (movRes.data.success) {
        setMovements(movRes.data.movements);
        if (movRes.data.pagination) {
          setPagination(movRes.data.pagination);
        }
      }
      if (prodRes.data.success) {
        setProducts(prodRes.data.products);
        if (prodRes.data.products.length > 0 && (!formData.product_id || formData.product_id === '')) {
          setFormData(prev => ({ ...prev, product_id: String(prodRes.data.products[0].id) }));
        }
      }
    } catch (err) {
      console.error('Failed to fetch stock movements', err);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenModal = () => {
    const defaultPId = products.length > 0 ? String(products[0].id) : '';
    setFormData({
      product_id: defaultPId,
      quantity: '1',
      movement_type: 'IN',
      reason: 'Manual Restock Intake'
    });
    setIsModalOpen(true);
  };

  const handleSaveMovement = async (e: React.FormEvent) => {
    e.preventDefault();

    let targetProductId = Number(formData.product_id);
    if ((isNaN(targetProductId) || targetProductId <= 0) && products.length > 0) {
      targetProductId = Number(products[0].id);
    }

    const qty = Number(formData.quantity);

    if (isNaN(targetProductId) || targetProductId <= 0) {
      toast.warning('Please select a valid target product.');
      return;
    }

    if (isNaN(qty) || qty <= 0) {
      toast.warning('Quantity must be greater than zero.');
      return;
    }

    try {
      const payload = {
        product_id: targetProductId,
        quantity: qty,
        movement_type: formData.movement_type,
        reason: formData.reason
      };

      const res = await api.post('/stock/movements', payload);
      if (res.data.success) {
        toast.success(res.data.message || 'Stock movement recorded successfully!');
        setIsModalOpen(false);
        fetchData();
      }
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to record stock movement');
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h2 style={{ fontSize: '1.5rem', fontWeight: 800 }}>Stock Movement Logs</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
            Audit trail of all warehouse stock intakes (IN) and dispatches (OUT).
          </p>
        </div>

        <button className="btn btn-primary" onClick={handleOpenModal}>
          <Plus size={18} />
          <span>Record Stock Adjustment</span>
        </button>
      </div>

      {/* Filter Bar */}
      <div className="glass-card" style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'center' }}>
        <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
          <Filter size={16} style={{ color: 'var(--text-muted)' }} />
          <select
            className="form-control"
            style={{ width: 'auto' }}
            value={typeFilter}
            onChange={(e) => {
              setTypeFilter(e.target.value);
              setPage(1);
            }}
          >
            <option value="">All Movement Types (IN & OUT)</option>
            <option value="IN">IN (Stock Added)</option>
            <option value="OUT">OUT (Stock Reduced)</option>
          </select>

          <select
            className="form-control"
            style={{ width: 'auto' }}
            value={productFilter}
            onChange={(e) => {
              setProductFilter(e.target.value);
              setPage(1);
            }}
          >
            <option value="">All Products</option>
            {products.map((p) => (
              <option key={p.id} value={p.id}>{p.name} ({p.sku})</option>
            ))}
          </select>
        </div>
      </div>

      {/* Stock Movements Table */}
      <div className="glass-card">
        <div className="table-responsive">
          <table className="custom-table">
            <thead>
              <tr>
                <th>Timestamp</th>
                <th>Product & SKU</th>
                <th>Movement Type</th>
                <th>Quantity</th>
                <th>Reason / Reference</th>
                <th>Logged By</th>
              </tr>
            </thead>
            <tbody>
              {movements.map((sm) => (
                <tr key={sm.id}>
                  <td style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    {new Date(sm.created_at).toLocaleString()}
                  </td>
                  <td>
                    <div style={{ fontWeight: 700 }}>{sm.product_name}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}><code>{sm.sku}</code></div>
                  </td>
                  <td>
                    <span className={`badge ${sm.movement_type === 'IN' ? 'badge-in' : 'badge-out'}`}>
                      {sm.movement_type === 'IN' ? <ArrowDownRight size={12} /> : <ArrowUpRight size={12} />}
                      {sm.movement_type}
                    </span>
                  </td>
                  <td style={{ fontWeight: 800, fontSize: '1rem', color: sm.movement_type === 'IN' ? '#34d399' : '#fb7185' }}>
                    {sm.movement_type === 'IN' ? `+${sm.quantity}` : `-${sm.quantity}`}
                  </td>
                  <td style={{ fontSize: '0.85rem' }}>{sm.reason}</td>
                  <td>
                    <div style={{ fontSize: '0.85rem', fontWeight: 600 }}>{sm.created_by_name || 'System'}</div>
                    <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{sm.created_by_role || ''}</div>
                  </td>
                </tr>
              ))}

              {movements.length === 0 && !loading && (
                <tr>
                  <td colSpan={6} style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
                    No stock movements recorded.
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

      {/* Record Stock Movement Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Record Stock Adjustment (IN / OUT)"
      >
        <form onSubmit={handleSaveMovement}>
          <div className="form-group">
            <label>Select Target Product *</label>
            <select
              className="form-control"
              required
              value={formData.product_id}
              onChange={(e) => setFormData({ ...formData, product_id: e.target.value })}
            >
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} (SKU: {p.sku} | Available Stock: {p.current_stock})
                </option>
              ))}
            </select>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div className="form-group">
              <label>Movement Type *</label>
              <select
                className="form-control"
                value={formData.movement_type}
                onChange={(e) => setFormData({ ...formData, movement_type: e.target.value })}
              >
                <option value="IN">IN (Receive Stock)</option>
                <option value="OUT">OUT (Dispatch / Adjustment)</option>
              </select>
            </div>

            <div className="form-group">
              <label>Quantity *</label>
              <input
                type="number"
                min="1"
                className="form-control"
                required
                value={formData.quantity}
                onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
              />
            </div>
          </div>

          <div className="form-group">
            <label>Reason / Reference Note *</label>
            <input
              type="text"
              className="form-control"
              required
              placeholder="e.g. Warehouse intake batch #482 or Damaged goods write-off"
              value={formData.reason}
              onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1.5rem' }}>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setIsModalOpen(false)}
            >
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              Record Adjustment
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Inventory;
