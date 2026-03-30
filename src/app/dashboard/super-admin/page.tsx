'use client';

import { useState, useEffect } from 'react';
import DashboardLayout from '@/components/DashboardLayout';

export default function SuperAdminAdmins() {
  const [admins, setAdmins] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingAdmin, setEditingAdmin] = useState<any>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  const [formData, setFormData] = useState({ name: '', email: '', phone: '', password: '' });

  useEffect(() => {
    fetchAdmins();
  }, []);

  const fetchAdmins = async () => {
    setLoading(true);
    const res = await fetch('/api/super-admin/admins');
    if (res.ok) {
      const data = await res.json();
      setAdmins(data);
    }
    setLoading(false);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const isEditing = !!editingAdmin;
    const url = isEditing ? `/api/super-admin/admins/${editingAdmin._id}` : '/api/super-admin/admins';
    const method = isEditing ? 'PUT' : 'POST';

    const payload = { ...formData };
    if (isEditing && !payload.password) {
      delete (payload as any).password;
    }

    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    if (res.ok) {
      setIsModalOpen(false);
      fetchAdmins();
    } else {
      const error = await res.json();
      alert(error.error || 'Operation failed');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this admin and all their users?')) return;
    const res = await fetch(`/api/super-admin/admins/${id}`, { method: 'DELETE' });
    if (res.ok) {
      fetchAdmins();
    }
  };

  const openForm = (admin: any = null) => {
    if (admin) {
      setEditingAdmin(admin);
      setFormData({ name: admin.name, email: admin.email, phone: admin.phone, password: '' });
    } else {
      setEditingAdmin(null);
      setFormData({ name: '', email: '', phone: '', password: '' });
    }
    setIsModalOpen(true);
  };

  return (
    <DashboardLayout role="super_admin">
      <div className="flex-between">
        <h2>Manage Admins</h2>
        <button className="btn-primary" onClick={() => openForm()}>Add New Admin</button>
      </div>

      <div className="card table-container">
        {loading ? (
          <div>Loading...</div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Created</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {admins.length === 0 ? (
                <tr>
                  <td colSpan={5} style={{ textAlign: 'center' }}>No admins found</td>
                </tr>
              ) : (
                admins.map(admin => (
                  <tr key={admin._id}>
                    <td>{admin.name}</td>
                    <td>{admin.email}</td>
                    <td>{admin.phone}</td>
                    <td>{new Date(admin.createdAt).toLocaleDateString()}</td>
                    <td className="actions">
                      <button className="btn-outline action-btn" onClick={() => openForm(admin)}>Edit</button>
                      <button className="btn-danger action-btn" onClick={() => handleDelete(admin._id)}>Delete</button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        )}
      </div>

      {isModalOpen && (
        <div className="modal-overlay">
          <div className="card modal">
            <div className="modal-header">
              <h2>{editingAdmin ? 'Edit Admin' : 'Create Admin'}</h2>
              <button className="close-btn" onClick={() => setIsModalOpen(false)}>&times;</button>
            </div>
            <form onSubmit={handleSave}>
              <div className="form-group">
                <label>Name</label>
                <input required value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
              </div>
              <div className="form-group">
                <label>Email</label>
                <input required type="email" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} />
              </div>
              <div className="form-group">
                <label>Phone</label>
                <input required value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} />
              </div>
              <div className="form-group">
                <label>Password {editingAdmin && '(Leave blank to keep existing)'}</label>
                <input type="password" required={!editingAdmin} value={formData.password} onChange={e => setFormData({...formData, password: e.target.value})} />
              </div>
              <div style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem' }}>
                <button type="button" className="btn-outline" onClick={() => setIsModalOpen(false)} style={{ flex: 1 }}>Cancel</button>
                <button type="submit" className="btn-primary" style={{ flex: 1 }}>Save Admin</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
