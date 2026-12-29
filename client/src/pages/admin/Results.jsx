import React, { useEffect, useState } from 'react';
import { ArrowLeft, Eye } from 'lucide-react';
import { api } from '../../lib/api.js';
import { Alert, Badge, Card, EmptyState, Loading, PageHeader } from '../../components/ui.jsx';
import { formatDate, statusLabel } from '../../lib/constants.js';
import ResultReport from '../../components/ResultReport.jsx';

export default function AdminResults() {
  const [attempts, setAttempts] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [studentFilter, setStudentFilter] = useState('');
  const [report, setReport] = useState(null);
  const [reportLoading, setReportLoading] = useState(false);

  useEffect(() => {
    Promise.all([api('/admin/attempts'), api('/admin/students')])
      .then(([a, s]) => {
        setAttempts(a.attempts);
        setStudents(s.students);
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  const openReport = async (id) => {
    setReportLoading(true);
    setError('');
    try {
      setReport(await api(`/admin/attempts/${id}`));
    } catch (e) {
      setError(e.message);
    } finally {
      setReportLoading(false);
    }
  };

  if (reportLoading) return <Loading label="Loading result report…" />;
  if (report) {
    return (
      <div>
        <button onClick={() => setReport(null)} className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted hover:text-navy mb-3">
          <ArrowLeft className="w-3.5 h-3.5" /> Back to all results
        </button>
        <ResultReport report={report} />
      </div>
    );
  }

  const displayed = studentFilter ? attempts.filter((a) => a.studentId === studentFilter) : attempts;

  return (
    <div>
      <PageHeader
        title="Examination Results"
        subtitle="Review every candidate attempt, score and detailed answer sheet."
        actions={
          <select
            className="field-input w-auto min-w-[220px]"
            value={studentFilter}
            onChange={(e) => setStudentFilter(e.target.value)}
          >
            <option value="">All students</option>
            {students.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
        }
      />
      {error && <Alert className="mb-4">{error}</Alert>}
      {loading ? <Loading /> : displayed.length === 0 ? (
        <Card><EmptyState title="No attempts recorded" description="Submitted student examinations will appear here." /></Card>
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-ivory/80 border-b border-navy/10 text-[11px] uppercase tracking-wider text-muted">
                <tr>
                  <th className="px-5 py-3 text-left">Student</th>
                  <th className="px-4 py-3 text-left">Test</th>
                  <th className="px-4 py-3 text-left">Date</th>
                  <th className="px-4 py-3 text-center">Score</th>
                  <th className="px-4 py-3 text-center">Band</th>
                  <th className="px-4 py-3 text-left">Status</th>
                  <th className="px-5 py-3 text-right">Report</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-navy/8">
                {displayed.map((a) => (
                  <tr key={a._id} className="hover:bg-ivory/40">
                    <td className="px-5 py-3.5">
                      <div className="font-semibold text-ink">{a.studentName}</div>
                      <div className="text-xs text-muted">{a.studentEmail}</div>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-ink max-w-[220px] truncate">{a.testTitle}</td>
                    <td className="px-4 py-3.5 text-xs text-muted">{formatDate(a.submittedAt || a.startedAt)}</td>
                    <td className="px-4 py-3.5 text-center font-medium">{a.status === 'in_progress' ? '—' : `${a.score}/${a.totalQuestions || 40}`}</td>
                    <td className="px-4 py-3.5 text-center font-serif text-lg font-semibold text-navy">
                      {a.status === 'in_progress' ? '—' : a.band.toFixed(1)}
                    </td>
                    <td className="px-4 py-3.5">
                      <Badge tone={a.status === 'completed' ? 'green' : a.status === 'terminated' ? 'red' : a.status === 'time_expired' ? 'amber' : 'grey'}>
                        {statusLabel(a.status)}
                      </Badge>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      {a.status === 'in_progress' ? (
                        <span className="text-xs text-muted">In progress</span>
                      ) : (
                        <button className="btn-outline px-2.5 py-1.5 text-xs" onClick={() => openReport(a._id)}>
                          <Eye className="w-3.5 h-3.5" /> View
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}
