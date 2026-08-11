import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../services/api';
import {
  Plus,
  Trash2,
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Save
} from 'lucide-react';
import { useToast } from '../context/ToastContext';

export const CreateChallan: React.FC = () => {
  const [customers, setCustomers] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  const [customerId, setCustomerId] = useState('');
  const [notes, setNotes] = useState('');
  const [items, setItems] = useState<any[]>([
    { product_id: '', quantity: 1, unit_price: 0, current_stock: 0, sku: '' }
  ]);

  const [errorMsg, setErrorMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const navigate = useNavigate();

  useEffect(() => {
    fetchFormData();
  }, []);

  const fetchFormData = async () => {
    try {
      const [custRes, prodRes] = await Promise.all([
        api.get('/customers'),
        api.get('/products')
      ]);

      if (custRes.data.success) {
        setCustomers(custRes.data.customers);
        if (custRes.data.customers.length > 0) {
          setCustomerId(String(custRes.data.customers[0].id));
        }
      }

      if (prodRes.data.success) {
        setProducts(prodRes.data.products);
        if (prodRes.data.products.length > 0) {
          const firstP = prodRes.data.products[0];
          setItems([{
            product_id: String(firstP.id),
            quantity: 1,
            unit_price: firstP.unit_price,
            current_stock: firstP.current_stock,
            sku: firstP.sku
          }]);
        }
      }
    } catch (err) {
      console.error('Failed to load form dropdown data', err);
    } finally {
      setLoading(false);
    }
  };

  const handleProductChange = (index: number, pId: string) => {
    const selectedP = products.find(p => String(p.id) === String(pId));
    const newItems = [...items];
    if (selectedP) {
      newItems[index] = {
        ...newItems[index],
        product_id: pId,
        unit_price: selectedP.unit_price,
        current_stock: selectedP.current_stock,
        sku: selectedP.sku
      };
    } else {
      newItems[index].product_id = pId;
    }
    setItems(newItems);
  };

  const handleQuantityChange = (index: number, qtyStr: string) => {
    const qty = Math.max(1, parseInt(qtyStr) || 1);
    const newItems = [...items];
    newItems[index].quantity = qty;
    setItems(newItems);
  };

  const handleAddRow = () => {
    if (products.length === 0) return;
    const defaultP = products[0];
    setItems([
      ...items,
      {
        product_id: String(defaultP.id),
        quantity: 1,
        unit_price: defaultP.unit_price,
        current_stock: defaultP.current_stock,
        sku: defaultP.sku
      }
    ]);
  };

  const handleRemoveRow = (index: number) => {
    if (items.length <= 1) return;
    setItems(items.filter((_, i) => i !== index));
  };

  // Grand Total Calculation
  const totalAmount = items.reduce((sum, item) => sum + (item.quantity * Number(item.unit_price || 0)), 0);
  const totalQuantity = items.reduce((sum, item) => sum + item.quantity, 0);

  const handleSubmit = async (targetStatus: 'Draft' | 'Confirmed') => {
    setErrorMsg('');

    if (!customerId) {
      setErrorMsg('Please select a customer.');
      toast.warning('Please select a customer.');
      return;
    }

    if (items.length === 0) {
      setErrorMsg('Please add at least one line item.');
      toast.warning('Please add at least one line item.');
      return;
    }

    setSubmitting(true);

    try {
      const payload = {
        customer_id: Number(customerId),
        status: targetStatus,
        notes,
        items: items.map(item => ({
          product_id: Number(item.product_id),
          quantity: Number(item.quantity),
          unit_price: Number(item.unit_price)
        }))
      };

      const res = await api.post('/challans', payload);
      if (res.data.success) {
        toast.success(res.data.message || `Sales Challan created as ${targetStatus}`);
        navigate('/challans');
      }
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Failed to create sales challan';
      setErrorMsg(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div style={{ color: 'var(--text-muted)' }}>Loading challan form...</div>;
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', maxWidth: '1000px', margin: '0 auto' }}>
      {/* Header */}
      <div>
        <Link to="/challans" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-secondary)', textDecoration: 'none', fontSize: '0.85rem', marginBottom: '0.5rem' }}>
          <ArrowLeft size={16} />
          <span>Back to Sales Challans</span>
        </Link>
        <h2 style={{ fontSize: '1.75rem', fontWeight: 800 }}>Create New Sales Challan</h2>
      </div>

      {errorMsg && (
        <div className="glass-card" style={{ border: '1px solid rgba(244, 63, 94, 0.4)', background: 'rgba(244, 63, 94, 0.12)', color: '#fb7185' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <AlertTriangle size={20} />
            <span>{errorMsg}</span>
          </div>
        </div>
      )}

      {/* Main Challan Form Card */}
      <div className="glass-card">
        {/* Customer Select & Notes */}
        <div className="form-grid-2" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '1.5rem' }}>
          <div className="form-group">
            <label>Select Customer *</label>
            <select
              className="form-control"
              value={customerId}
              onChange={(e) => setCustomerId(e.target.value)}
            >
              {customers.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} {c.business_name ? `(${c.business_name})` : ''} - {c.customer_type}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label>Challan / Dispatch Notes</label>
            <input
              type="text"
              className="form-control"
              placeholder="e.g. Delivery via FastTrack Logistics. Handle with care."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>
        </div>

        {/* Dynamic Line Items Section */}
        <div style={{ marginBottom: '1.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
            <h3 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-secondary)' }}>
              LINE ITEMS & STOCK VERIFICATION
            </h3>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={handleAddRow}
            >
              <Plus size={14} />
              <span>Add Product Row</span>
            </button>
          </div>

          <div className="table-responsive">
            <table className="custom-table">
              <thead>
                <tr>
                  <th style={{ width: '40%' }}>Product</th>
                  <th>Unit Price</th>
                  <th style={{ width: '15%' }}>Quantity</th>
                  <th>Subtotal</th>
                  <th style={{ textAlign: 'right' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item, index) => {
                  const isStockWarning = item.quantity > item.current_stock;
                  const rowSubtotal = item.quantity * Number(item.unit_price || 0);

                  return (
                    <tr key={index}>
                      <td>
                        <select
                          className="form-control"
                          value={item.product_id}
                          onChange={(e) => handleProductChange(index, e.target.value)}
                        >
                          {products.map((p) => (
                            <option key={p.id} value={p.id}>
                              {p.name} (SKU: {p.sku})
                            </option>
                          ))}
                        </select>
                        <div style={{ fontSize: '0.75rem', marginTop: '0.25rem', color: isStockWarning ? '#fb7185' : '#34d399', fontWeight: 600 }}>
                          {isStockWarning ? `⚠ Insufficient Stock! Available: ${item.current_stock} units` : `In Stock: ${item.current_stock} units available`}
                        </div>
                      </td>

                      <td>
                        <span style={{ fontWeight: 600 }}>₹{Number(item.unit_price || 0).toLocaleString('en-IN')}</span>
                      </td>

                      <td>
                        <input
                          type="number"
                          min="1"
                          className="form-control"
                          value={item.quantity}
                          onChange={(e) => handleQuantityChange(index, e.target.value)}
                        />
                      </td>

                      <td style={{ fontWeight: 800 }}>
                        ₹{rowSubtotal.toLocaleString('en-IN')}
                      </td>

                      <td style={{ textAlign: 'right' }}>
                        <button
                          type="button"
                          className="btn btn-danger btn-sm"
                          disabled={items.length <= 1}
                          onClick={() => handleRemoveRow(index)}
                        >
                          <Trash2 size={14} />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Total Calculation Card & Submit Controls */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          padding: '1.25rem',
          background: 'rgba(15, 22, 38, 0.7)',
          border: '1px solid var(--border-color)',
          borderRadius: 'var(--radius-md)',
          gap: '1rem'
        }}>
          <div>
            <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Total Items Qty: <strong>{totalQuantity} units</strong></div>
            <div style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--text-primary)', marginTop: '0.2rem' }}>
              Grand Total: ₹{totalAmount.toLocaleString('en-IN')}
            </div>
          </div>

          <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
            <button
              type="button"
              className="btn btn-secondary"
              disabled={submitting}
              onClick={() => handleSubmit('Draft')}
            >
              <Save size={16} />
              <span>Save as Draft</span>
            </button>

            <button
              type="button"
              className="btn btn-success"
              disabled={submitting}
              onClick={() => handleSubmit('Confirmed')}
            >
              <CheckCircle2 size={16} />
              <span>Save & Confirm (Reduce Stock)</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CreateChallan;
