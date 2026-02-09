import React, { useState, useEffect } from 'react';
import { ticketsAPI, assetsAPI } from '../api';
import './Tickets.css';

function Tickets() {
  const [tickets, setTickets] = useState([]);
  const [assets, setAssets] = useState([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingTicket, setEditingTicket] = useState(null);
  const [resolveModal, setResolveModal] = useState(null);
  const [resolveNotes, setResolveNotes] = useState('');
  const [formData, setFormData] = useState({
    asset: '',
    issue: '',
    status: 'open',
    priority: 'medium',
    technician: '',
  });

  useEffect(() => {
    fetchTickets();
    fetchAssets();
  }, [search, statusFilter]);

  const fetchTickets = async () => {
    try {
      setLoading(true);
      const params = {};
      if (statusFilter) params.status = statusFilter;
      if (search) params.search = search;
      const response = await ticketsAPI.getAll(params);
      setTickets(response.data.results || response.data);
    } catch (err) {
      setError('Failed to load tickets.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchAssets = async () => {
    try {
      const response = await assetsAPI.getAll();
      setAssets(response.data.results || response.data);
    } catch (err) {
      console.error(err);
    }
  };

  // ---- CRUD ----
  const handleCreate = () => {
    setEditingTicket(null);
    setFormData({ asset: '', issue: '', status: 'open', priority: 'medium', technician: '' });
    setShowModal(true);
  };

  const handleEdit = (ticket) => {
    setEditingTicket(ticket);
    setFormData({
      asset: ticket.asset,
      issue: ticket.issue,
      status: ticket.status,
      priority: ticket.priority,
      technician: ticket.technician || '',
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this ticket?')) return;
    try {
      await ticketsAPI.delete(id);
      fetchTickets();
    } catch { alert('Failed to delete.'); }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingTicket) {
        await ticketsAPI.update(editingTicket.id, formData);
      } else {
        await ticketsAPI.create(formData);
      }
      setShowModal(false);
      fetchTickets();
    } catch (err) {
      alert('Failed to save ticket.');
    }
  };

  // ---- Resolve ----
  const handleResolve = async () => {
    try {
      await ticketsAPI.resolve(resolveModal.id, resolveNotes);
      setResolveModal(null);
      setResolveNotes('');
      fetchTickets();
    } catch { alert('Failed to resolve ticket.'); }
  };

  // ---- Badge helpers ----
  const getStatusClass = (status) => {
    switch (status) {
      case 'open': return 'badge-open';
      case 'in_progress': return 'badge-progress';
      case 'resolved': return 'badge-resolved';
      case 'closed': return 'badge-closed';
      default: return '';
    }
  };

  const getPriorityClass = (priority) => {
    switch (priority) {
      case 'urgent': return 'badge-urgent';
      case 'high': return 'badge-high';
      case 'medium': return 'badge-medium';
      case 'low': return 'badge-low-pri';
      default: return '';
    }
  };

  const formatStatus = (s) => s.replace('_', ' ').replace(/\b\w/g, (c) => c.toUpperCase());

  // ---- Ticket stat counts ----
  const openCount = tickets.filter((t) => t.status === 'open').length;
  const progressCount = tickets.filter((t) => t.status === 'in_progress').length;
  const resolvedCount = tickets.filter((t) => t.status === 'resolved').length;

  return (
    <div className="tickets-page">
      {/* Header */}
      <div className="page-header">
        <div>
          <h1>🔧 Repair Tickets</h1>
          <p>Manage repair and maintenance tickets</p>
        </div>
        <button className="btn-add" onClick={handleCreate}>+ New Ticket</button>
      </div>

      {error && <div className="error-banner">{error}</div>}

      {/* Stats */}
      <div className="ticket-stats">
        <div className="stat-card stat-open"><span className="stat-num">{openCount}</span><span>Open</span></div>
        <div className="stat-card stat-progress"><span className="stat-num">{progressCount}</span><span>In Progress</span></div>
        <div className="stat-card stat-resolved"><span className="stat-num">{resolvedCount}</span><span>Resolved</span></div>
      </div>

      {/* Search + Filters */}
      <div className="toolbar">
        <input
          type="text"
          className="search-input"
          placeholder="🔍 Search tickets..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <div className="filter-buttons">
          {['', 'open', 'in_progress', 'resolved'].map((s) => (
            <button key={s} className={`filter-btn ${statusFilter === s ? 'active' : ''}`} onClick={() => setStatusFilter(s)}>
              {s === '' ? 'All' : formatStatus(s)}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      {loading ? (
        <div className="loading-box"><div className="spinner"></div><p>Loading...</p></div>
      ) : (
        <div className="table-wrapper">
          <table className="tickets-table">
            <thead>
              <tr>
                <th>Ticket ID</th>
                <th>Asset</th>
                <th>Issue</th>
                <th>Priority</th>
                <th>Status</th>
                <th>Technician</th>
                <th>Date</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {tickets.length === 0 ? (
                <tr><td colSpan={8} className="no-data">No tickets found.</td></tr>
              ) : (
                tickets.map((ticket) => (
                  <tr key={ticket.id}>
                    <td><strong>#{ticket.id}</strong></td>
                    <td>{ticket.asset_name || ticket.asset}</td>
                    <td>{ticket.issue}</td>
                    <td><span className={`badge ${getPriorityClass(ticket.priority)}`}>{formatStatus(ticket.priority)}</span></td>
                    <td><span className={`badge ${getStatusClass(ticket.status)}`}>{formatStatus(ticket.status)}</span></td>
                    <td>{ticket.technician || '—'}</td>
                    <td>{ticket.created_at ? ticket.created_at.slice(0, 10) : '—'}</td>
                    <td>
                      <div className="action-btns">
                        <button className="btn-edit" onClick={() => handleEdit(ticket)}>✏️</button>
                        {ticket.status !== 'resolved' && ticket.status !== 'closed' && (
                          <button className="btn-resolve" onClick={() => setResolveModal(ticket)}>✔️</button>
                        )}
                        <button className="btn-delete" onClick={() => handleDelete(ticket.id)}>🗑️</button>
                      </div>
                    </td>
                  </tr>
                ))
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
              <h2>{editingTicket ? '✏️ Edit Ticket' : '➕ New Ticket'}</h2>
              <button className="modal-close" onClick={() => setShowModal(false)}>✕</button>
            </div>
            <form onSubmit={handleSubmit} className="modal-form">
              <div className="form-group">
                <label>Asset</label>
                <select value={formData.asset} onChange={(e) => setFormData({ ...formData, asset: e.target.value })} required>
                  <option value="">Select Asset</option>
                  {assets.map((a) => <option key={a.id} value={a.id}>{a.name} ({a.serial_number})</option>)}
                </select>
              </div>
              <div className="form-group"><label>Issue Description</label><textarea value={formData.issue} onChange={(e) => setFormData({ ...formData, issue: e.target.value })} rows={3} required /></div>
              <div className="form-row">
                <div className="form-group">
                  <label>Priority</label>
                  <select value={formData.priority} onChange={(e) => setFormData({ ...formData, priority: e.target.value })}>
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                    <option value="urgent">Urgent</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Status</label>
                  <select value={formData.status} onChange={(e) => setFormData({ ...formData, status: e.target.value })}>
                    <option value="open">Open</option>
                    <option value="in_progress">In Progress</option>
                    <option value="resolved">Resolved</option>
                  </select>
                </div>
              </div>
              <div className="form-group"><label>Technician</label><input type="text" value={formData.technician} onChange={(e) => setFormData({ ...formData, technician: e.target.value })} placeholder="Technician name" /></div>
              <div className="modal-actions">
                <button type="button" className="btn-cancel" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn-save">{editingTicket ? 'Update' : 'Create Ticket'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Resolve Modal */}
      {resolveModal && (
        <div className="modal-overlay" onClick={() => setResolveModal(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>✔️ Resolve Ticket #{resolveModal.id}</h2>
              <button className="modal-close" onClick={() => setResolveModal(null)}>✕</button>
            </div>
            <div className="modal-form">
              <p><strong>Issue:</strong> {resolveModal.issue}</p>
              <div className="form-group">
                <label>Resolution Notes</label>
                <textarea value={resolveNotes} onChange={(e) => setResolveNotes(e.target.value)} rows={3} placeholder="Describe what was done..." />
              </div>
              <div className="modal-actions">
                <button type="button" className="btn-cancel" onClick={() => setResolveModal(null)}>Cancel</button>
                <button type="button" className="btn-save" onClick={handleResolve}>Mark Resolved</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Tickets;