'use client';

import { useState, useEffect } from 'react';
import DashboardLayout from '@/components/DashboardLayout';

export default function UserDashboard() {
  const [notes, setNotes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingNote, setEditingNote] = useState<any>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  const [formData, setFormData] = useState({ title: '', content: '' });

  useEffect(() => {
    fetchNotes();
  }, []);

  const fetchNotes = async () => {
    setLoading(true);
    const res = await fetch('/api/notes');
    if (res.ok) {
      const data = await res.json();
      setNotes(data);
    }
    setLoading(false);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const isEditing = !!editingNote;
    const url = isEditing ? `/api/notes/${editingNote._id}` : '/api/notes';
    const method = isEditing ? 'PUT' : 'POST';

    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(formData),
    });

    if (res.ok) {
      setIsModalOpen(false);
      fetchNotes();
    } else {
      const error = await res.json();
      alert(error.error || 'Operation failed');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this note?')) return;
    const res = await fetch(`/api/notes/${id}`, { method: 'DELETE' });
    if (res.ok) {
      fetchNotes();
    }
  };

  const openForm = (note: any = null) => {
    if (note) {
      setEditingNote(note);
      setFormData({ title: note.title, content: note.content });
    } else {
      setEditingNote(null);
      setFormData({ title: '', content: '' });
    }
    setIsModalOpen(true);
  };

  return (
    <DashboardLayout role="user">
      <div className="flex-between">
        <h2>My Notes</h2>
        <button className="btn-primary" onClick={() => openForm()}>Create Note</button>
      </div>

      <div className="card table-container">
        {loading ? (
          <div>Loading...</div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Title</th>
                <th>Content Snippet</th>
                <th>Created At</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {notes.length === 0 ? (
                <tr>
                  <td colSpan={4} style={{ textAlign: 'center' }}>No notes found</td>
                </tr>
              ) : (
                notes.map(note => (
                  <tr key={note._id}>
                    <td style={{ fontWeight: 500 }}>{note.title}</td>
                    <td>{note.content.substring(0, 50)}{note.content.length > 50 ? '...' : ''}</td>
                    <td>{new Date(note.createdAt).toLocaleDateString()}</td>
                    <td className="actions">
                      <button className="btn-outline action-btn" onClick={() => openForm(note)}>Edit</button>
                      <button className="btn-danger action-btn" onClick={() => handleDelete(note._id)}>Delete</button>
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
              <h2>{editingNote ? 'Edit Note' : 'Create Note'}</h2>
              <button className="close-btn" onClick={() => setIsModalOpen(false)}>&times;</button>
            </div>
            <form onSubmit={handleSave}>
              <div className="form-group">
                <label>Title</label>
                <input required value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} />
              </div>
              <div className="form-group">
                <label>Content</label>
                <textarea 
                  required 
                  rows={5}
                  value={formData.content} 
                  onChange={e => setFormData({...formData, content: e.target.value})} 
                />
              </div>
              
              <div style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem' }}>
                <button type="button" className="btn-outline" onClick={() => setIsModalOpen(false)} style={{ flex: 1 }}>Cancel</button>
                <button type="submit" className="btn-primary" style={{ flex: 1 }}>Save Note</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
