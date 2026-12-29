import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, ClipboardCheck, FileText, GraduationCap, Plus, ArrowUpRight } from 'lucide-react';
import { api } from '../../lib/api.js';
import { Badge, Card, EmptyState, Loading, PageHeader, StatCard, Alert } from '../../components/ui.jsx';
import { formatDate, statusLabel } from '../../lib/constants.js';

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => {
    api('/admin/dashboard').then(setData).catch((e) => setError(e.message));
  }, []);

  if (error) return <Alert>{error}</Alert>;
  if (!data) return <Loading label="Loading administration dashboard…" />;

  const { stats, recentAttempts, recentTests } = data;

  return (
    <div>
      <PageHeader
        title="Administration Overview"
        subtitle="Monitor candidates, reading assessments and examination performance."
        actions={
          <Link to="/admin/tests" className="btn-primary">
            <Plus className="w-4 h-4" /> Manage Tests
          </Link>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard label="Total Students" value={stats.totalStudents} icon={GraduationCap} sublabel="Registered candidates" />
        <StatCard label="Total Mock Tests" value={stats.totalMockTests} icon={FileText} sublabel={`${stats.publishedTests} published`} />
        <StatCard label="Completed Examinations" value={stats.completedAttempts} icon={ClipboardCheck} sublabel="Submitted attempts" />
        <StatCard label="Average Reading Band" value={stats.averageBand ? stats.averageBand.toFixed(2) : '—'} icon={BookOpen} sublabel="Across all submitted attempts" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
        <Card>
          <div className="px-5 py-4 border-b border-navy/10 flex items-center justify-between">
            <h2 className="font-serif text-lg font-semibold text-navy">Recent Reading Tests</h2>
            <Link to="/admin/tests" className="text-xs font-semibold text-gold-dark hover:underline inline-flex items-center gap-1">
              View all <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          {recentTests.length === 0 ? (
            <EmptyState title="No tests yet" description="Create your first IELTS Academic Reading mock test." />
          ) : (
            <div className="divide-y divide-navy/8">
              {recentTests.map((t) => (
                <div key={t._id} className="px-5 py-3.5 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-ink truncate">{t.title}</div>
                    <div className="text-xs text-muted mt-0.5">
                      {t.durationMinutes} min · Updated {formatDate(t.updatedAt)}
                    </div>
                  </div>
                  <Badge tone={t.status === 'published' ? 'green' : 'grey'}>{statusLabel(t.status)}</Badge>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card>
          <div className="px-5 py-4 border-b border-navy/10 flex items-center justify-between">
            <h2 className="font-serif text-lg font-semibold text-navy">Recent Submissions</h2>
            <Link to="/admin/results" className="text-xs font-semibold text-gold-dark hover:underline inline-flex items-center gap-1">
              All results <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          {recentAttempts.length === 0 ? (
            <EmptyState title="No submissions yet" description="Student results will appear here once an examination is submitted." />
          ) : (
            <div className="divide-y divide-navy/8">
              {recentAttempts.map((a) => (
                <div key={a._id} className="px-5 py-3.5 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-ink truncate">{a.studentName}</div>
                    <div className="text-xs text-muted truncate">{a.testTitle} · {formatDate(a.submittedAt)}</div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="font-serif text-xl font-semibold text-navy">{a.band.toFixed(1)}</div>
                    <Badge tone={a.status === 'completed' ? 'green' : a.status === 'terminated' ? 'red' : 'amber'}>
                      {statusLabel(a.status)}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
