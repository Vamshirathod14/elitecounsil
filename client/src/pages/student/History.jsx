import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Award } from 'lucide-react';
import { api } from '../../lib/api.js';
import { Alert, Badge, Card, EmptyState, Loading, PageHeader, StatCard } from '../../components/ui.jsx';
import { formatDate, statusLabel } from '../../lib/constants.js';

export default function History() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => {
    api('/student/dashboard').then(setData).catch((e) => setError(e.message));
  }, []);

  if (error) return <Alert>{error}</Alert>;
  if (!data) return <Loading label="Loading examination history…" />;
  const attempts = data.attempts;

  return (
    <div>
      <PageHeader title="Reading Performance History" subtitle="A complete record of your IELTS Academic Reading attempts and band progression." />
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <StatCard label="Total Attempts" value={attempts.length} />
        <StatCard label="Average Band" value={attempts.length ? data.stats.averageBand.toFixed(2) : '—'} />
        <StatCard label="Highest Band" value={attempts.length ? data.stats.bestBand.toFixed(1) : '—'} icon={Award} />
      </div>

      {attempts.length === 0 ? (
        <Card><EmptyState title="No examination history" description="Your completed and terminated attempts will be listed here." action={<Link to="/student" className="btn-primary">Browse Mock Tests</Link>} /></Card>
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-ivory/80 border-b border-navy/10 text-[11px] uppercase tracking-wider text-muted">
                <tr>
                  <th className="px-5 py-3 text-left">Test</th>
                  <th className="px-4 py-3 text-left">Started</th>
                  <th className="px-4 py-3 text-center">Correct</th>
                  <th className="px-4 py-3 text-center">Incorrect</th>
                  <th className="px-4 py-3 text-center">Unanswered</th>
                  <th className="px-4 py-3 text-center">Band</th>
                  <th className="px-4 py-3 text-left">Status</th>
                  <th className="px-5 py-3 text-right">Report</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-navy/8">
                {attempts.map((a) => (
                  <tr key={a.id} className="hover:bg-ivory/40">
                    <td className="px-5 py-3.5 font-medium text-ink">{a.testTitle}</td>
                    <td className="px-4 py-3.5 text-xs text-muted">{formatDate(a.startedAt)}</td>
                    <td className="px-4 py-3.5 text-center font-semibold text-emerald-700">{a.correctCount}</td>
                    <td className="px-4 py-3.5 text-center text-red-700">{a.incorrectCount}</td>
                    <td className="px-4 py-3.5 text-center text-muted">{a.unansweredCount}</td>
                    <td className="px-4 py-3.5 text-center font-serif text-lg font-semibold text-navy">{a.band.toFixed(1)}</td>
                    <td className="px-4 py-3.5">
                      <Badge tone={a.status === 'completed' ? 'green' : a.status === 'terminated' ? 'red' : 'amber'}>
                        {statusLabel(a.status)}
                      </Badge>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <Link to={`/student/result/${a.id}`} className="btn-outline px-3 py-1.5 text-xs inline-flex">
                        Review <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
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
