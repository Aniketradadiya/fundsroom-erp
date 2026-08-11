import React, { useState, useEffect } from 'react';
import api from '../services/api';
import Modal from '../components/Modal';
import Pagination, { type PaginationMeta } from '../components/Pagination';
import {
  Search,
  Plus,
  Edit,
  Trash2,
  AlertTriangle
} from 'lucide-react';
import { useToast } from '../context/ToastContext';
import { useAuth } from '../context/AuthContext';

export const Products: React.FC = () => {
  const [products, setProducts] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [lowStockOnly, setLowStockOnly] = useState(false);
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
  const [selectedProduct, setSelectedProduct] = useState<any>(null);

  const [formData, setFormData] = useState({
    name: '',
    sku: '',
    category: 'Electronics',
    unit_price: '',
    current_stock: '',
    min_stock_quantity: '',
    warehouse_location: 'Rack A-01'
  });

  useEffect(() => {
    fetchProducts();
  }, [search, categoryFilter, lowStockOnly, page, limit]);

  const fetchProducts = async () => {
    try {
      const res = await api.get('/products', {
        params: { search, category: categoryFilter, low_stock: lowStockOnly ? 'true' : 'false', page, limit }
      });
      if (res.data.success) {
        setProducts(res.data.products);
        if (res.data.pagination) {
          setPagination(res.data.pagination);
        }
      }
    } catch (err) {
      console.error('Failed to fetch products', err);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenAddModal = () => {
    setSelectedProduct(null);
    setFormData({
      name: '',
      sku: '',
      category: 'Electronics',
      unit_price: '',
      current_stock: '0',
      min_stock_quantity: '5',
      warehouse_location: 'Rack A-01'
    });
    setIsAddModalOpen(true);
  };

  const handleOpenEditModal = (product: any) => {
    setSelectedProduct(product);
    setFormData({
      name: product.name || '',
      sku: product.sku || '',
      category: product.category || 'Electronics',
      unit_price: String(product.unit_price || ''),
      current_stock: String(product.current_stock || '0'),
      min_stock_quantity: String(product.min_stock_quantity || '0'),
      warehouse_location: product.warehouse_location || 'Rack A-01'
    });
    setIsEditModalOpen(true);
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (selectedProduct) {
        const res = await api.put(`/products/${selectedProduct.id}`, formData);
        if (res.data.success) {
          toast.success('Product catalog updated successfully!');
          setIsEditModalOpen(false);
          fetchProducts();
        }
      } else {
        const res = await api.post('/products', formData);
        if (res.data.success) {
          toast.success('New product added to inventory catalog!');
          setIsAddModalOpen(false);
          fetchProducts();
        }
      }
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to save product');
    }
  };

  const handleDeleteProduct = (id: number) => {
    confirm({
      title: 'Delete Product Item',
      message: 'Are you sure you want to delete this product? Item catalog records will be removed.',
      type: 'danger',
      confirmText: 'Delete Product',
      onConfirm: async () => {
        try {
          const res = await api.delete(`/products/${id}`);
          if (res.data.success) {
            toast.success('Product deleted successfully!');
            fetchProducts();
          }
        } catch (err: any) {
          toast.error(err.response?.data?.message || 'Failed to delete product');
        }
      }
    });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h2 style={{ fontSize: '1.5rem', fontWeight: 800 }}>Products & Stock Catalog</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
            Manage master item lists, wholesale unit prices, and threshold alerts.
          </p>
        </div>

        {hasRole('Admin', 'Warehouse') && (
          <button className="btn btn-primary" onClick={handleOpenAddModal}>
            <Plus size={18} />
            <span>Add New Product</span>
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
            placeholder="Search by product name, SKU, category..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
          />
        </div>

        <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
          <select
            className="form-control"
            style={{ width: 'auto' }}
            value={categoryFilter}
            onChange={(e) => {
              setCategoryFilter(e.target.value);
              setPage(1);
            }}
          >
            <option value="">All Categories</option>
            <option value="Electronics">Electronics</option>
            <option value="Accessories">Accessories</option>
          </select>

          <button
            type="button"
            className={`btn btn-sm ${lowStockOnly ? 'btn-danger' : 'btn-secondary'}`}
            onClick={() => {
              setLowStockOnly(!lowStockOnly);
              setPage(1);
            }}
          >
            <AlertTriangle size={14} />
            <span>{lowStockOnly ? 'Showing Low Stock Only' : 'Filter Low Stock'}</span>
          </button>
        </div>
      </div>

      {/* Products Table */}
      <div className="glass-card">
        <div className="table-responsive">
          <table className="custom-table">
            <thead>
              <tr>
                <th>Product & SKU</th>
                <th>Category</th>
                <th>Unit Price</th>
                <th>Current Stock</th>
                <th>Min Alert Qty</th>
                <th>Location</th>
                <th>Status</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => {
                const isLow = Number(p.current_stock) <= Number(p.min_stock_quantity);
                return (
                  <tr key={p.id} style={{ background: isLow ? 'rgba(244, 63, 94, 0.04)' : undefined }}>
                    <td>
                      <div style={{ fontWeight: 700, color: 'var(--text-primary)' }}>{p.name}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>SKU: <code>{p.sku}</code></div>
                    </td>
                    <td><span className="badge badge-draft">{p.category}</span></td>
                    <td style={{ fontWeight: 700 }}>₹{Number(p.unit_price).toLocaleString('en-IN')}</td>
                    <td>
                      <span style={{ fontWeight: 800, fontSize: '1rem', color: isLow ? '#fb7185' : '#34d399' }}>
                        {p.current_stock} units
                      </span>
                    </td>
                    <td>{p.min_stock_quantity} units</td>
                    <td><span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{p.warehouse_location || 'Main'}</span></td>
                    <td>
                      {isLow ? (
                        <span className="badge badge-cancelled">⚠ Low Stock</span>
                      ) : (
                        <span className="badge badge-active">In Stock</span>
                      )}
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <div style={{ display: 'inline-flex', gap: '0.5rem' }}>
                        {hasRole('Admin', 'Warehouse') && (
                          <button
                            className="btn btn-secondary btn-sm"
                            title="Edit Product"
                            onClick={() => handleOpenEditModal(p)}
                          >
                            <Edit size={14} />
                          </button>
                        )}

                        {hasRole('Admin') && (
                          <button
                            className="btn btn-danger btn-sm"
                            title="Delete Product"
                            onClick={() => handleDeleteProduct(p.id)}
                          >
                            <Trash2 size={14} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}

              {products.length === 0 && !loading && (
                <tr>
                  <td colSpan={8} style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
                    No products found matching criteria.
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

      {/* Add / Edit Product Modal */}
      <Modal
        isOpen={isAddModalOpen || isEditModalOpen}
        onClose={() => { setIsAddModalOpen(false); setIsEditModalOpen(false); }}
        title={selectedProduct ? 'Edit Product Details' : 'Add New Product Item'}
      >
        <form onSubmit={handleSaveProduct}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div className="form-group">
              <label>Product Name *</label>
              <input
                type="text"
                className="form-control"
                required
                placeholder="e.g. Dell Latitude 5420 Laptop"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label>SKU / Code *</label>
              <input
                type="text"
                className="form-control"
                required
                placeholder="e.g. LAP-DELL-5420"
                value={formData.sku}
                onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div className="form-group">
              <label>Category</label>
              <input
                type="text"
                className="form-control"
                placeholder="e.g. Electronics, Accessories"
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label>Unit Price (₹) *</label>
              <input
                type="number"
                step="0.01"
                min="0"
                className="form-control"
                required
                placeholder="45000.00"
                value={formData.unit_price}
                onChange={(e) => setFormData({ ...formData, unit_price: e.target.value })}
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            {!selectedProduct && (
              <div className="form-group">
                <label>Initial Current Stock</label>
                <input
                  type="number"
                  min="0"
                  className="form-control"
                  placeholder="0"
                  value={formData.current_stock}
                  onChange={(e) => setFormData({ ...formData, current_stock: e.target.value })}
                />
              </div>
            )}

            <div className="form-group">
              <label>Minimum Stock Alert Qty</label>
              <input
                type="number"
                min="0"
                className="form-control"
                placeholder="5"
                value={formData.min_stock_quantity}
                onChange={(e) => setFormData({ ...formData, min_stock_quantity: e.target.value })}
              />
            </div>
          </div>

          <div className="form-group">
            <label>Warehouse Rack Location</label>
            <input
              type="text"
              className="form-control"
              placeholder="e.g. Rack A-12 or Shelf 4B"
              value={formData.warehouse_location}
              onChange={(e) => setFormData({ ...formData, warehouse_location: e.target.value })}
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
              {selectedProduct ? 'Update Product' : 'Save Product'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Products;
