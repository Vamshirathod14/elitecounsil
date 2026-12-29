import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Printer } from 'lucide-react';
import { api } from '../../lib/api.js';
import { Alert, Loading } from '../../components/ui.jsx';
import ResultReport from '../../components/ResultReport.jsx';

export default function Result() {
  const { attemptId } = useParams();
  const [report, setReport] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api(`/student/attempts/${attemptId}/result`)
      .then(setReport)
      .catch((e) => setError(e.message));
  }, [attemptId]);

  if (error) {
    return (
      <div className="max-w-2xl mx-auto">
        <Alert>{error}</Alert>
        <Link to="/student" className="btn-outline mt-4">Back to Dashboard</Link>
      </div>
    );
  }
  if (!report) return <Loading label="Loading your result report…" />;

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4 print:hidden">
        <Link to="/student" className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted hover:text-navy">
          <ArrowLeft className="w-3.5 h-3.5" /> Back to dashboard
        </Link>
        <button type="button" className="btn-outline py-1.5 text-xs" onClick={() => window.print()}>
          <Printer className="w-3.5 h-3.5" /> Print Report
        </button>
      </div>
      <ResultReport report={report} />
    </div>
  );
}
