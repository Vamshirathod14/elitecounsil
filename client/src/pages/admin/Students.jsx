import React, { useEffect, useState } from 'react';
import { Plus, Users } from 'lucide-react';
import { api } from '../../lib/api.js';
import { Alert, Card, EmptyState, Loading, Modal, PageHeader } from '../../components/ui.jsx';
import { formatDate } from '../../lib/constants.js';

export default function Students() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [saving, setSaving] = useState(false);

  const load = () => {
    setLoading(true);
    api('/admin/students')
      .then((d) => setStudents(d.students))
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  };
  useEffect(load, []);

  const create = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const data = await api('/admin/students', { method: 'POST', body: form });
      setNotice(`Student account created for ${data.student.name}.`);
      setOpen(false);
      setForm({ name: '', email: '', password: '' });
      load();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <PageHeader
        title="Students"
        subtitle="Registered candidates and their reading performance overview."
        actions={<button className="btn-primary" onClick={() => setOpen(true)}><Plus className="w-4 h-4" /> Add Student</button>}
      />
      {error && <Alert className="mb-4" onClose={() => setError('')}>{error}</Alert>}
      {notice && <Alert type="success" className="mb-4" onClose={() => setNotice('')}>{notice}</Alert>}
      {loading ? <Loading /> : students.length === 0 ? (
        <Card><EmptyState title="No students registered" description="Add a student account so they can sign in to the candidate portal." /></Card>
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-ivory/80 border-b border-navy/10 text-[11px] uppercase tracking-wider text-muted">
                <tr>
                  <th className="px-5 py-3 text-left">Name</th>
                  <th className="px-4 py-3 text-left">Email</th>
                  <th className="px-4 py-3 text-center">Attempts</th>
                  <th className="px-4 py-3 text-center">Average Band</th>
                  <th className="px-5 py-3 text-left">Registered</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-navy/8">
                {students.map((s) => (
                  <tr key={s.id} className="hover:bg-ivory/40">
                    <td className="px-5 py-3.5 font-semibold text-ink">{s.name}</td>
                    <td className="px-4 py-3.5 text-muted">{s.email}</td>
                    <td className="px-4 py-3.5 text-center">{s.totalAttempts}</td>
                    <td className="px-4 py-3.5 text-center font-serif text-lg font-semibold text-navy">
                      {s.averageBand !== null ? s.averageBand.toFixed(2) : '—'}
                    </td>
                    <td className="px-5 py-3.5 text-xs text-muted">{formatDate(s.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Register Student Account"
        footer={
          <>
            <button className="btn-outline" onClick={() => setOpen(false)}>Cancel</button>
            <button className="btn-primary" form="add-student-form" disabled={saving}>{saving ? 'Creating…' : 'Create Student'}</button>
          </>
        }
      >
        <form id="add-student-form" onSubmit={create} className="space-y-4">
          <div>
            <label className="field-label">Full Name</label>
            <input className="field-input" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </div>
          <div>
            <label className="field-label">Email</label>
            <input className="field-input" type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          </div>
          <div>
            <label className="field-label">Initial Password</label>
            <input className="field-input" type="text" required minLength={6} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
          </div>
        </form>
      </Modal>
    </div>
  );
}
