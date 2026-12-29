import React, { useState } from 'react';

export function BrandSeal({ size = 96, className = '' }) {
  const [failed, setFailed] = useState(false);
  return (
    <div
      className={`inline-flex items-center justify-center rounded-full bg-ivory ring-1 ring-gold/60 shadow-sm shrink-0 ${className}`}
      style={{ width: size, height: size }}
    >
      {!failed ? (
        <img
          src="/elite-logo.png"
          alt="The Elite Council of Experts — IELTS Online Institute"
          className="w-full h-full object-contain rounded-full"
          onError={() => setFailed(true)}
        />
      ) : (
        <div className="text-center leading-tight text-navy">
          <div className="font-serif font-bold" style={{ fontSize: size * 0.22 }}>ECE</div>
          <div className="text-gold-dark font-semibold" style={{ fontSize: size * 0.08 }}>EST. 2024</div>
        </div>
      )}
    </div>
  );
}

export function BrandLockup({ dark = false, sealSize = 44, compact = false }) {
  return (
    <div className="flex items-center gap-3 min-w-0">
      <BrandSeal size={sealSize} />
      <div className="min-w-0 leading-tight">
        <div
          className={`font-serif font-semibold tracking-wide uppercase ${
            compact ? 'text-sm' : 'text-lg'
          } ${dark ? 'text-white' : 'text-navy'}`}
        >
          The Elite Council of Experts
        </div>
        <div
          className={`text-[10px] font-semibold uppercase tracking-[0.18em] ${
            dark ? 'text-gold-light' : 'text-gold-dark'
          }`}
        >
          Global IELTS Excellence · IELTS Online Institute
        </div>
      </div>
    </div>
  );
}
