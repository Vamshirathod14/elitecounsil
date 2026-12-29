import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Copy, Edit3, Eye, Plus, Trash2, UploadCloud, Undo2 } from 'lucide-react';
import { api } from '../../lib/api.js';
import { Alert, Badge, Card, EmptyState, Loading, Modal, PageHeader } from '../../components/ui.jsx';
import { formatDate, statusLabel } from '../../lib/constants.js';

export default function TestList() {
  const navigate = useNavigate();
  const [tests, setTests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [createOpen, setCreateOpen] = useState(false);
  const [form, setForm] = useState({ title: '', description: '', durationMinutes: 60 });
  const [saving, setSaving] = useState(false);
  const [publishErrors, setPublishErrors] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const data = await api('/admin/tests');
      setTests(data.tests);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => { load(); }, []);

  const create = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const data = await api('/admin/tests', { method: 'POST', body: form });
      setCreateOpen(false);
      setForm({ title: '', description: '', durationMinutes: 60 });
      navigate(`/admin/tests/${data.test._id}/edit`);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const act = async (id, action, method = 'POST') => {
    setError('');
    setNotice('');
    setPublishErrors(null);
    try {
      const url = action ? `/admin/tests/${id}/${action}` : `/admin/tests/${id}`;
      const data = await api(url, { method });
      setNotice(data.message || 'Action completed.');
      await load();
    } catch (err) {
      setError(err.message);
      if (Array.isArray(err.details) && err.details.length) setPublishErrors(err.details);
    }
  };

  return (
    <div>
      <PageHeader
        title="Reading Test Management"
        subtitle="Create, validate and publish full-length IELTS Academic Reading mock examinations."
        actions={
          <button className="btn-primary" onClick={() => setCreateOpen(true)}>
            <Plus className="w-4 h-4" /> Create New Test
          </button>
        }
      />
      {error && <Alert className="mb-4" onClose={() => setError('')}>{error}</Alert>}
      {notice && <Alert type="success" className="mb-4" onClose={() => setNotice('')}>{notice}</Alert>}
      {publishErrors && (
        <Alert type="warning" className="mb-4" onClose={() => setPublishErrors(null)}>
          <p className="font-semibold mb-1">Publishing checks failed:</p>
          <ul className="list-disc pl-4 space-y-0.5">{publishErrors.map((d, i) => <li key={i}>{d}</li>)}</ul>
        </Alert>
      )}

      {loading ? <Loading label="Loading tests…" /> : tests.length === 0 ? (
        <Card><EmptyState
          title="No mock tests created"
          description="Start by creating a new IELTS Academic Reading test (full 3-passage / 40-question mock or a single-passage practice test)."
          action={<button className="btn-primary" onClick={() => setCreateOpen(true)}><Plus className="w-4 h-4" /> Create New Test</button>}
        /></Card>
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-ivory/80 border-b border-navy/10 text-[11px] uppercase tracking-wider text-muted">
                <tr>
                  <th className="text-left px-5 py-3 font-semibold">Test</th>
                  <th className="text-left px-4 py-3 font-semibold">Status</th>
                  <th className="text-left px-4 py-3 font-semibold">Duration</th>
                  <th className="text-left px-4 py-3 font-semibold">Structure</th>
                  <th className="text-left px-4 py-3 font-semibold">Attempts</th>
                  <th className="text-left px-4 py-3 font-semibold">Updated</th>
                  <th className="text-right px-5 py-3 font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-navy/8">
                {tests.map((t) => (
                  <tr key={t._id} className="hover:bg-ivory/40">
                    <td className="px-5 py-3.5 max-w-xs">
                      <div className="font-semibold text-ink truncate">{t.title}</div>
                      {t.description && <div className="text-xs text-muted truncate mt-0.5">{t.description}</div>}
                    </td>
                    <td className="px-4 py-3.5"><Badge tone={t.status === 'published' ? 'green' : 'grey'}>{statusLabel(t.status)}</Badge></td>
                    <td className="px-4 py-3.5 text-muted">{t.durationMinutes} min</td>
                    <td className="px-4 py-3.5 text-muted">{t.passageCount}/3 passages · {t.questionCount}/40 Qs</td>
                    <td className="px-4 py-3.5 text-muted">{t.attemptCount}</td>
                    <td className="px-4 py-3.5 text-xs text-muted">{formatDate(t.updatedAt)}</td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center justify-end gap-1.5">
                        <Link to={`/admin/tests/${t._id}/edit`} className="btn-outline px-2.5 py-1.5" title="Open builder">
                          <Edit3 className="w-3.5 h-3.5" /> <span className="hidden xl:inline">Builder</span>
                        </Link>
                        {t.status === 'draft' ? (
                          <button className="btn-gold px-2.5 py-1.5" onClick={() => act(t._id, 'publish')} title="Validate and publish">
                            <UploadCloud className="w-3.5 h-3.5" /> <span className="hidden xl:inline">Publish</span>
                          </button>
                        ) : (
                          <button className="btn-outline px-2.5 py-1.5" onClick={() => act(t._id, 'unpublish')} title="Revert to draft">
                            <Undo2 className="w-3.5 h-3.5" /> <span className="hidden xl:inline">Unpublish</span>
                          </button>
                        )}
                        <button className="btn-outline px-2.5 py-1.5" onClick={() => act(t._id, 'duplicate')} title="Duplicate as draft">
                          <Copy className="w-3.5 h-3.5" />
                        </button>
                        {t.status === 'draft' && (
                          <button className="btn-outline px-2 py-1.5 text-red-700 border-red-200 hover:bg-red-50" onClick={() => {
                            if (window.confirm('Delete this draft test and all of its passages and questions?')) act(t._id, '', 'DELETE');
                          }} title="Delete draft">
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Create Reading Test"
        footer={
          <>
            <button className="btn-outline" onClick={() => setCreateOpen(false)}>Cancel</button>
            <button className="btn-primary" form="create-test-form" disabled={saving}>
              {saving ? 'Creating…' : 'Create & Open Builder'}
            </button>
          </>
        }
      >
        <form id="create-test-form" onSubmit={create} className="space-y-4">
          <div>
            <label className="field-label">Test Title</label>
            <input className="field-input" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="e.g. IELTS Academic Reading — Full Mock Test 02" />
          </div>
          <div>
            <label className="field-label">Description</label>
            <textarea className="field-input" rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Brief instructions or overview for the candidate" />
          </div>
          <div>
            <label className="field-label">Examination Duration (minutes)</label>
            <input className="field-input" type="number" min={1} max={180} value={form.durationMinutes} onChange={(e) => setForm({ ...form, durationMinutes: Number(e.target.value) })} />
            <p className="text-xs text-muted mt-1">Standard IELTS Academic Reading duration is 60 minutes.</p>
          </div>
        </form>
      </Modal>
    </div>
  );
}
