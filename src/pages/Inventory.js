import React, { useState, useEffect } from 'react';
import { inventoryAPI } from '../api';
import './Inventory.css';

function Inventory() {
  const [items, setItems] = useState([]);
  const [search, setSearch] = useState('');
  const [showLowStock, setShowLowStock] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [restockModal, setRestockModal] = useState(null);
  const [restockQty, setRestockQty] = useState('');
  const [formData, setFormData] = useState({
    item_type: '',
    quantity: '',
    threshold: '',
    unit_price: '',
    description: '',
  });

  useEffect(() => {
    fetchItems();
  }, [search, showLowStock]);

  const fetchItems = async () => {
    try {
      setLoading(true);
      const params = {};
      if (search) params.search = search;
      if (showLowStock) params.low_stock = 'true';
      const response = await inventoryAPI.getAll(params);
      setItems(response.data.results || response.data);
    } catch (err) {
      setError('Failed to load inventory.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // ---- CRUD ----
  const handleCreate = () => {
    setEditingItem(null);
    setFormData({ item_type: '', quantity: '', threshold: '', unit_price: '', description: '' });
    setShowModal(true);
  };

  const handleEdit = (item) => {
    setEditingItem(item);
    setFormData({
      item_type: item.item_type,
      quantity: item.quantity,
      threshold: item.threshold,
      unit_price: item.unit_price,
      description: item.description || '',
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this inventory item?')) return;
    try {
      await inventoryAPI.delete(id);
      fetchItems();
    } catch { alert('Failed to delete.'); }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingItem) {
        await inventoryAPI.update(editingItem.id, formData);
      } else {
        await inventoryAPI.create(formData);
      }
      setShowModal(false);
      fetchItems();
    } catch (err) {
      alert('Failed to save item.');
    }
  };

  // ---- Restock ----
  const handleRestock = async () => {
    if (!restockQty || restockQty <= 0) return alert('Enter a valid quantity.');
    try {
      await inventoryAPI.restock(restockModal.id, restockQty);
      setRestockModal(null);
      setRestockQty('');
      fetchItems();
    } catch { alert('Restock failed.'); }
  };

  // Count low stock items from current list
  const lowStockCount = items.filter((i) => i.quantity <= i.threshold).length;

  return (
    <div className="inventory-page">
      {/* Header */}
      <div className="page-header">
        <div>
          <h1>📦 Inventory Management</h1>
          <p>Track and manage inventory items</p>
        </div>
        <button className="btn-add" onClick={handleCreate}>+ Add New Item</button>
      </div>

      {error && <div className="error-banner">{error}</div>}

      {/* Low stock alert banner */}
      {lowStockCount > 0 && (
        <div className="low-stock-alert">
          ⚠️ <strong>{lowStockCount} item(s)</strong> are below the stock threshold!
        </div>
      )}

      {/* Summary cards */}
      <div className="inventory-summary">
        <div className="summary-card"><span className="summary-num">{items.length}</span><span>Total Items</span></div>
        <div className="summary-card"><span className="summary-num">{items.filter(i => i.quantity > i.threshold).length}</span><span>In Stock</span></div>
        <div className="summary-card summary-low"><span className="summary-num">{lowStockCount}</span><span>Low Stock</span></div>
      </div>

      {/* Search + Filter */}
      <div className="toolbar">
        <input
          type="text"
          className="search-input"
          placeholder="🔍 Search by item name..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <label className="low-stock-toggle">
          <input type="checkbox" checked={showLowStock} onChange={(e) => setShowLowStock(e.target.checked)} />
          Show only low stock items
        </label>
      </div>

      {/* Table */}
      {loading ? (
        <div className="loading-box"><div className="spinner"></div><p>Loading...</p></div>
      ) : (
        <div className="table-wrapper">
          <table className="inventory-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Item Name</th>
                <th>Quantity</th>
                <th>Threshold</th>
                <th>Unit Price</th>
                <th>Total Value</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.length === 0 ? (
                <tr><td colSpan={8} className="no-data">No inventory items found.</td></tr>
              ) : (
                items.map((item) => {
                  const isLow = item.quantity <= item.threshold;
                  return (
                    <tr key={item.id} className={isLow ? 'row-low-stock' : ''}>
                      <td>{item.id}</td>
                      <td><strong>{item.item_type}</strong></td>
                      <td>{item.quantity}</td>
                      <td>{item.threshold}</td>
                      <td>₹{Number(item.unit_price).toLocaleString()}</td>
                      <td>₹{(item.quantity * item.unit_price).toLocaleString()}</td>
                      <td><span className={`badge ${isLow ? 'badge-low' : 'badge-ok'}`}>{isLow ? 'Low Stock' : 'In Stock'}</span></td>
                      <td>
                        <div className="action-btns">
                          <button className="btn-edit" onClick={() => handleEdit(item)}>✏️</button>
                          <button className="btn-restock" onClick={() => setRestockModal(item)}>➕</button>
                          <button className="btn-delete" onClick={() => handleDelete(item.id)}>🗑️</button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Create / Edit Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{editingItem ? '✏️ Edit Item' : '➕ Add New Item'}</h2>
              <button className="modal-close" onClick={() => setShowModal(false)}>✕</button>
            </div>
            <form onSubmit={handleSubmit} className="modal-form">
              <div className="form-group"><label>Item Name</label><input type="text" value={formData.item_type} onChange={(e) => setFormData({ ...formData, item_type: e.target.value })} required /></div>
              <div className="form-row">
                <div className="form-group"><label>Quantity</label><input type="number" value={formData.quantity} onChange={(e) => setFormData({ ...formData, quantity: e.target.value })} required /></div>
                <div className="form-group"><label>Threshold</label><input type="number" value={formData.threshold} onChange={(e) => setFormData({ ...formData, threshold: e.target.value })} required /></div>
              </div>
              <div className="form-group"><label>Unit Price (₹)</label><input type="number" value={formData.unit_price} onChange={(e) => setFormData({ ...formData, unit_price: e.target.value })} required /></div>
              <div className="form-group"><label>Description</label><textarea value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} rows={2} /></div>
              <div className="modal-actions">
                <button type="button" className="btn-cancel" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn-save">{editingItem ? 'Update Item' : 'Create Item'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Restock Modal */}
      {restockModal && (
        <div className="modal-overlay" onClick={() => setRestockModal(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>➕ Restock: {restockModal.item_type}</h2>
              <button className="modal-close" onClick={() => setRestockModal(null)}>✕</button>
            </div>
            <div className="modal-form">
              <p>Current stock: <strong>{restockModal.quantity}</strong> units</p>
              <div className="form-group">
                <label>Add Quantity</label>
                <input type="number" value={restockQty} onChange={(e) => setRestockQty(e.target.value)} placeholder="Enter quantity to add" min="1" />
              </div>
              <div className="modal-actions">
                <button type="button" className="btn-cancel" onClick={() => setRestockModal(null)}>Cancel</button>
                <button type="button" className="btn-save" onClick={handleRestock}>Restock</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Inventory;