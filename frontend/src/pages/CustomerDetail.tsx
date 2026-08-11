import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../services/api';
import {
  Plus,
  ArrowLeft
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export const CustomerDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  const [note, setNote] = useState('');
  const [nextDate, setNextDate] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { hasRole } = useAuth();

  useEffect(() => {
    fetchCustomerDetails();
  }, [id]);

  const fetchCustomerDetails = async () => {
    try {
      const res = await api.get(`/customers/${id}`);
      if (res.data.success) {
        setData(res.data);
      }
    } catch (err) {
      console.error('Failed to load customer detail', err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!note) return;
    setSubmitting(true);
    try {
      await api.post(`/customers/${id}/follow-ups`, {
        note,
        follow_up_date: nextDate
      });
      toast.success('Follow-up note added successfully!');
      setNote('');
      setNextDate('');
      fetchCustomerDetails();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to add follow-up');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div style={{ color: 'var(--text-muted)' }}>Loading CRM profile...</div>;
  }

  if (!data || !data.customer) {
    return (
      <div>
        <p style={{ color: 'var(--text-muted)' }}>Customer not found.</p>
        <Link to="/customers" className="btn btn-secondary" style={{ marginTop: '1rem' }}>Back to Customers</Link>
      </div>
    );
  }

  const { customer, followUps, challans } = data;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      {/* Back Button & Header */}
      <div>
        <Link to="/customers" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-secondary)', textDecoration: 'none', fontSize: '0.85rem', marginBottom: '0.5rem' }}>
          <ArrowLeft size={16} />
          <span>Back to Customer List</span>
        </Link>
        <h2 style={{ fontSize: '1.75rem', fontWeight: 800 }}>{customer.name}</h2>
      </div>

      {/* Customer Information Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem' }}>
        {/* Profile Card */}
        <div className="glass-card">
          <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '1rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem' }}>
            CRM Customer Details
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', fontSize: '0.9rem' }}>
            <div>
              <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem', textTransform: 'uppercase' }}>Business Name</span>
              <div style={{ fontWeight: 700 }}>{customer.business_name || 'N/A'}</div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
              <div>
                <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem', textTransform: 'uppercase' }}>Mobile</span>
                <div style={{ fontWeight: 600 }}>{customer.mobile}</div>
              </div>
              <div>
                <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem', textTransform: 'uppercase' }}>GST Number</span>
                <div style={{ fontWeight: 600 }}>{customer.gst_number || 'N/A'}</div>
              </div>
            </div>

            <div>
              <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem', textTransform: 'uppercase' }}>Email</span>
              <div>{customer.email || 'N/A'}</div>
            </div>

            <div>
              <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem', textTransform: 'uppercase' }}>Address</span>
              <div>{customer.address || 'No address specified'}</div>
            </div>

            <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem' }}>
              <span className="badge badge-sales">{customer.customer_type}</span>
              <span className={`badge ${customer.status === 'Active' ? 'badge-active' : customer.status === 'Lead' ? 'badge-lead' : 'badge-inactive'}`}>
                {customer.status}
              </span>
            </div>
          </div>
        </div>

        {/* Customer Challans Summary */}
        <div className="glass-card">
          <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '1rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem' }}>
            Associated Sales Challans ({challans.length})
          </h3>

          <div className="table-responsive" style={{ maxHeight: '240px', overflowY: 'auto' }}>
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Challan No</th>
                  <th>Amount</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {challans.map((ch: any) => (
                  <tr key={ch.id}>
                    <td style={{ fontWeight: 700 }}>{ch.challan_number}</td>
                    <td>₹{Number(ch.total_amount).toLocaleString('en-IN')}</td>
                    <td>
                      <span className={`badge ${ch.status === 'Confirmed' ? 'badge-confirmed' : ch.status === 'Draft' ? 'badge-draft' : 'badge-cancelled'}`}>
                        {ch.status}
                      </span>
                    </td>
                  </tr>
                ))}
                {challans.length === 0 && (
                  <tr><td colSpan={3} style={{ textAlign: 'center', color: 'var(--text-muted)' }}>No sales challans recorded yet.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* CRM Follow-Up Notes Timeline & Add Form */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.5rem' }}>
        {/* Follow-Up Timeline */}
        <div className="glass-card">
          <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '1.25rem' }}>
            CRM Follow-Up Timeline ({followUps.length})
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {followUps.map((f: any) => (
              <div key={f.id} style={{
                padding: '1rem',
                background: 'rgba(15, 22, 38, 0.6)',
                border: '1px solid var(--border-color)',
                borderRadius: 'var(--radius-sm)',
                borderLeft: '3px solid var(--accent-blue)'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.4rem', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                  <span>Logged by: <strong style={{ color: '#fff' }}>{f.created_by_name || 'Staff'}</strong></span>
                  <span>{new Date(f.created_at).toLocaleString()}</span>
                </div>
                <p style={{ fontSize: '0.9rem', color: 'var(--text-primary)', whiteSpace: 'pre-wrap' }}>
                  {f.note}
                </p>
                {f.follow_up_date && (
                  <div style={{ marginTop: '0.5rem', fontSize: '0.75rem', color: '#fbbf24', fontWeight: 600 }}>
                    📅 Next Scheduled Follow-up: {f.follow_up_date}
                  </div>
                )}
              </div>
            ))}

            {followUps.length === 0 && (
              <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>No follow-up notes recorded yet.</p>
            )}
          </div>
        </div>

        {/* Add Follow-Up Form */}
        {hasRole('Admin', 'Sales') && (
          <div className="glass-card">
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '1.25rem' }}>
              Add Follow-up Note
            </h3>

            <form onSubmit={handleAddNote}>
              <div className="form-group">
                <label>Discussion / Meeting Note *</label>
                <textarea
                  className="form-control"
                  required
                  placeholder="Record summary of call, client requirement, or pricing quote details..."
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  style={{ minHeight: '120px' }}
                />
              </div>

              <div className="form-group">
                <label>Next Follow-up Date</label>
                <input
                  type="date"
                  className="form-control"
                  value={nextDate}
                  onChange={(e) => setNextDate(e.target.value)}
                />
              </div>

              <button
                type="submit"
                className="btn btn-primary"
                disabled={submitting}
                style={{ width: '100%', marginTop: '0.5rem' }}
              >
                <Plus size={18} />
                <span>{submitting ? 'Saving Note...' : 'Save Follow-up Note'}</span>
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};

export default CustomerDetail;
