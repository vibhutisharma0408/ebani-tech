'use client';

import { useState, useEffect } from 'react';
import DashboardLayout from '@/components/DashboardLayout';

export default function SuperAdminUsers() {
  const [users, setUsers] = useState<any[]>([]);
  const [admins, setAdmins] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingUser, setEditingUser] = useState<any>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  const [formData, setFormData] = useState({ name: '', email: '', phone: '', password: '', adminId: '' });

  useEffect(() => {
    fetchUsers();
    fetchAdmins();
  }, []);

  const fetchUsers = async () => {
    setLoading(true);
    const res = await fetch('/api/users');
    if (res.ok) {
      const data = await res.json();
      setUsers(data);
    }
    setLoading(false);
  };

  const fetchAdmins = async () => {
    const res = await fetch('/api/super-admin/admins');
    if (res.ok) {
      const data = await res.json();
      setAdmins(data);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const isEditing = !!editingUser;
    const url = isEditing ? `/api/users/${editingUser._id}` : '/api/users';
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
      fetchUsers();
    } else {
      const error = await res.json();
      alert(error.error || 'Operation failed');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this user?')) return;
    const res = await fetch(`/api/users/${id}`, { method: 'DELETE' });
    if (res.ok) {
      fetchUsers();
    }
  };

  const openForm = (user: any = null) => {
    if (user) {
      setEditingUser(user);
      setFormData({ 
        name: user.name, 
        email: user.email, 
        phone: user.phone, 
        password: '',
        adminId: user.createdBy?._id || ''
      });
    } else {
      setEditingUser(null);
      setFormData({ name: '', email: '', phone: '', password: '', adminId: admins.length > 0 ? admins[0]._id : '' });
    }
    setIsModalOpen(true);
  };

  return (
    <DashboardLayout role="super_admin">
      <div className="flex-between">
        <h2>Manage All Users</h2>
        <button className="btn-primary" onClick={() => openForm()}>Add New User</button>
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
                <th>Created By</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.length === 0 ? (
                <tr>
                  <td colSpan={5} style={{ textAlign: 'center' }}>No users found</td>
                </tr>
              ) : (
                users.map(user => (
                  <tr key={user._id}>
                    <td>{user.name}</td>
                    <td>{user.email}</td>
                    <td>{user.phone}</td>
                    <td>{user.createdBy?.name || 'Super Admin'}</td>
                    <td className="actions">
                      <button className="btn-outline action-btn" onClick={() => openForm(user)}>Edit</button>
                      <button className="btn-danger action-btn" onClick={() => handleDelete(user._id)}>Delete</button>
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
              <h2>{editingUser ? 'Edit User' : 'Create User'}</h2>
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
                <label>Assign to Admin</label>
                <select 
                  value={formData.adminId} 
                  onChange={e => setFormData({...formData, adminId: e.target.value})}
                  required
                >
                  <option value="">Select an Admin</option>
                  {admins.map(admin => (
                    <option key={admin._id} value={admin._id}>{admin.name} ({admin.email})</option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label>Password {editingUser && '(Leave blank to keep existing)'}</label>
                <input type="password" required={!editingUser} value={formData.password} onChange={e => setFormData({...formData, password: e.target.value})} />
              </div>
              
              <div style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem' }}>
                <button type="button" className="btn-outline" onClick={() => setIsModalOpen(false)} style={{ flex: 1 }}>Cancel</button>
                <button type="submit" className="btn-primary" style={{ flex: 1 }}>Save User</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
