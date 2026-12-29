import React from 'react';
import { AlertCircle, CheckCircle2, Inbox, Loader2, X } from 'lucide-react';

export function Card({ children, className = '' }) {
  return <div className={`card ${className}`}>{children}</div>;
}

export function Badge({ children, tone = 'navy', className = '' }) {
  const tones = {
    navy: 'bg-navy/8 text-navy border-navy/15',
    gold: 'bg-gold/15 text-gold-dark border-gold/30',
    green: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    red: 'bg-red-50 text-red-700 border-red-200',
    grey: 'bg-slate-100 text-slate-600 border-slate-200',
    amber: 'bg-amber-50 text-amber-800 border-amber-200',
  };
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${tones[tone]} ${className}`}
    >
      {children}
    </span>
  );
}

export function Alert({ type = 'error', children, onClose, className = '' }) {
  const styles = {
    error: 'bg-red-50 border-red-200 text-red-800',
    success: 'bg-emerald-50 border-emerald-200 text-emerald-800',
    info: 'bg-navy/5 border-navy/15 text-navy',
    warning: 'bg-amber-50 border-amber-200 text-amber-900',
  };
  const Icon = type === 'success' ? CheckCircle2 : AlertCircle;
  return (
    <div className={`flex items-start gap-2.5 rounded-md border px-4 py-3 text-sm ${styles[type]} ${className}`}>
      <Icon className="w-4 h-4 mt-0.5 shrink-0" />
      <div className="flex-1 leading-relaxed">{children}</div>
      {onClose && (
        <button type="button" onClick={onClose} className="opacity-60 hover:opacity-100">
          <X className="w-4 h-4" />
        </button>
      )}
    </div>
  );
}

export function Loading({ label = 'Loading…', className = '' }) {
  return (
    <div className={`flex items-center justify-center gap-2.5 py-12 text-sm text-muted ${className}`}>
      <Loader2 className="w-4 h-4 animate-spin text-gold-dark" />
      {label}
    </div>
  );
}

export function EmptyState({ title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-14 px-6">
      <div className="w-12 h-12 rounded-full bg-navy/5 flex items-center justify-center mb-3">
        <Inbox className="w-5 h-5 text-navy/50" />
      </div>
      <h3 className="font-serif text-lg font-semibold text-navy">{title}</h3>
      {description && <p className="text-sm text-muted mt-1 max-w-md">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function Modal({ open, onClose, title, children, footer, wide = false }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy-dark/60 p-4">
      <div
        className={`bg-white rounded-lg shadow-elevated border border-navy/10 w-full ${
          wide ? 'max-w-2xl' : 'max-w-md'
        } max-h-[90vh] flex flex-col`}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-navy/10">
          <h3 className="font-serif text-xl font-semibold text-navy">{title}</h3>
          <button
            type="button"
            onClick={onClose}
            className="text-muted hover:text-navy p-1 rounded"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="px-5 py-4 overflow-y-auto">{children}</div>
        {footer && (
          <div className="px-5 py-3 border-t border-navy/10 bg-ivory/60 flex items-center justify-end gap-2 rounded-b-lg">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}

export function StatCard({ label, value, sublabel, icon: Icon }) {
  return (
    <Card className="p-5 flex items-start justify-between gap-4">
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted">{label}</p>
        <p className="font-serif text-3xl font-semibold text-navy mt-1">{value}</p>
        {sublabel && <p className="text-xs text-muted mt-1">{sublabel}</p>}
      </div>
      {Icon && (
        <div className="w-10 h-10 rounded-md bg-navy/5 flex items-center justify-center shrink-0">
          <Icon className="w-5 h-5 text-gold-dark" />
        </div>
      )}
    </Card>
  );
}

export function PageHeader({ title, subtitle, actions }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
      <div>
        <h1 className="font-serif text-3xl font-semibold text-navy">{title}</h1>
        {subtitle && <p className="text-sm text-muted mt-1">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}
