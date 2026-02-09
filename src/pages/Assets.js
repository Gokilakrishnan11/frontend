import React, { useState, useEffect } from 'react';
import { assetsAPI } from '../api';
import './Assets.css';

function Assets() {
  const [assets, setAssets] = useState([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingAsset, setEditingAsset] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    asset_type: '',
    serial_number: '',
    status: 'available',
    purchase_date: '',
    purchase_cost: '',
    description: '',
  });

  // Fetch assets whenever search or filter changes
  useEffect(() => {
    fetchAssets();
  }, [search, statusFilter]);

  const fetchAssets = async () => {
    try {
      setLoading(true);
      const params = {};
      if (search) params.search = search;
      if (statusFilter) params.status = statusFilter;
      const response = await assetsAPI.getAll(params);
      // DRF pagination returns { count, next, previous, results }
      setAssets(response.data.results || response.data);
    } catch (err) {
      setError('Failed to load assets.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // ---- CRUD Handlers ----
  const handleCreate = () => {
    setEditingAsset(null);
    setFormData({ name: '', asset_type: '', serial_number: '', status: 'available', purchase_date: '', purchase_cost: '', description: '' });
    setShowModal(true);
  };

  const handleEdit = (asset) => {
    setEditingAsset(asset);
    setFormData({
      name: asset.name,
      asset_type: asset.asset_type,
      serial_number: asset.serial_number,
      status: asset.status,
      purchase_date: asset.purchase_date,
      purchase_cost: asset.purchase_cost,
      description: asset.description || '',
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this asset?')) return;
    try {
      await assetsAPI.delete(id);
      fetchAssets();
    } catch (err) {
      alert('Failed to delete asset.');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingAsset) {
        await assetsAPI.update(editingAsset.id, formData);
      } else {
        await assetsAPI.create(formData);
      }
      setShowModal(false);
      fetchAssets();
    } catch (err) {
      alert(err.response?.data?.serial_number?.[0] || 'Failed to save asset.');
    }
  };

  // ---- Status badge color ----
  const getStatusClass = (status) => {
    switch (status) {
      case 'assigned': return 'badge-assigned';
      case 'available': return 'badge-available';
      case 'maintenance': return 'badge-maintenance';
      case 'retired': return 'badge-retired';
      default: return '';
    }
  };

  return (
    <div className="assets-page">
      {/* Header */}
      <div className="page-header">
        <div>
          <h1>💻 Assets Management</h1>
          <p>Manage all company assets</p>
        </div>
        <button className="btn-add" onClick={handleCreate}>+ Add New Asset</button>
      </div>

      {error && <div className="error-banner">{error}</div>}

      {/* Search + Filters */}
      <div className="toolbar">
        <input
          type="text"
          className="search-input"
          placeholder="🔍 Search by name or serial number..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <div className="filter-buttons">
          {['', 'assigned', 'available', 'maintenance'].map((s) => (
            <button
              key={s}
              className={`filter-btn ${statusFilter === s ? 'active' : ''}`}
              onClick={() => setStatusFilter(s)}
            >
              {s === '' ? 'All' : s.charAt(0).toUpperCase() + s.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      {loading ? (
        <div className="loading-box"><div className="spinner"></div><p>Loading...</p></div>
      ) : (
        <div className="table-wrapper">
          <table className="assets-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Asset Name</th>
                <th>Type</th>
                <th>Serial Number</th>
                <th>Status</th>
                <th>Purchase Date</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {assets.length === 0 ? (
                <tr><td colSpan={7} className="no-data">No assets found.</td></tr>
              ) : (
                assets.map((asset) => (
                  <tr key={asset.id}>
                    <td>{asset.id}</td>
                    <td><strong>{asset.name}</strong></td>
                    <td>{asset.asset_type}</td>
                    <td><span className="serial">{asset.serial_number}</span></td>
                    <td><span className={`badge ${getStatusClass(asset.status)}`}>{asset.status}</span></td>
                    <td>{asset.purchase_date}</td>
                    <td>
                      <div className="action-btns">
                        <button className="btn-edit" onClick={() => handleEdit(asset)}>✏️</button>
                        <button className="btn-delete" onClick={() => handleDelete(asset.id)}>🗑️</button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal: Create / Edit */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{editingAsset ? '✏️ Edit Asset' : '➕ Add New Asset'}</h2>
              <button className="modal-close" onClick={() => setShowModal(false)}>✕</button>
            </div>
            <form onSubmit={handleSubmit} className="modal-form">
              <div className="form-row">
                <div className="form-group">
                  <label>Asset Name</label>
                  <input type="text" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} required />
                </div>
                <div className="form-group">
                  <label>Type</label>
                  <input type="text" value={formData.asset_type} onChange={(e) => setFormData({ ...formData, asset_type: e.target.value })} required />
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Serial Number</label>
                  <input type="text" value={formData.serial_number} onChange={(e) => setFormData({ ...formData, serial_number: e.target.value })} required disabled={!!editingAsset} />
                </div>
                <div className="form-group">
                  <label>Status</label>
                  <select value={formData.status} onChange={(e) => setFormData({ ...formData, status: e.target.value })}>
                    <option value="available">Available</option>
                    <option value="assigned">Assigned</option>
                    <option value="maintenance">Maintenance</option>
                    <option value="retired">Retired</option>
                  </select>
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Purchase Date</label>
                  <input type="date" value={formData.purchase_date} onChange={(e) => setFormData({ ...formData, purchase_date: e.target.value })} required />
                </div>
                <div className="form-group">
                  <label>Purchase Cost (₹)</label>
                  <input type="number" value={formData.purchase_cost} onChange={(e) => setFormData({ ...formData, purchase_cost: e.target.value })} required />
                </div>
              </div>
              <div className="form-group">
                <label>Description</label>
                <textarea value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} rows={2} />
              </div>
              <div className="modal-actions">
                <button type="button" className="btn-cancel" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn-save">{editingAsset ? 'Update Asset' : 'Create Asset'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Assets;