import React, { useState } from 'react';
import { Image as ImageIcon, Table } from 'lucide-react';
import { MedicalDocument } from '../../types/diacare';

interface PrescriptionAndReportViewerProps {
  doc: MedicalDocument;
  compact?: boolean;
}

export function PrescriptionAndReportViewer({
  doc,
  compact = false,
}: PrescriptionAndReportViewerProps) {
  const hasTable =
    (doc.prescriptionRows && doc.prescriptionRows.length > 0) ||
    (doc.labMetrics && doc.labMetrics.length > 0);
  const [viewMode, setViewMode] = useState<'table' | 'image'>(hasTable ? 'table' : 'image');

  return (
    <div className="space-y-2.5">
      {/* View Switcher: Photo / Image vs Structured Table */}
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-medium text-slate-500">View Format</span>
        <div className="inline-flex items-center gap-1 rounded-lg bg-slate-100 p-0.5">
          <button
            type="button"
            onClick={() => setViewMode('image')}
            className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium transition-colors ${
              viewMode === 'image' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
            }`}
          >
            <ImageIcon className="h-3 w-3" />
            Photo / Scan
          </button>
          <button
            type="button"
            onClick={() => setViewMode('table')}
            className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium transition-colors ${
              viewMode === 'table' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
            }`}
          >
            <Table className="h-3 w-3" />
            Table Format
          </button>
        </div>
      </div>

      {viewMode === 'image' ? (
        doc.imageDataUrl ? (
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
            <img
              src={doc.imageDataUrl}
              alt={doc.title}
              className="max-h-60 w-full object-contain bg-slate-100"
            />
          </div>
        ) : (
          <div className="rounded-xl border border-slate-200 bg-white p-3.5 text-xs space-y-2">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <div>
                <div className="font-bold text-teal-800">DiaCare Clinic · Digital Document</div>
                <div className="font-mono text-[10px] text-slate-500">{doc.fileName}</div>
              </div>
              <span className="font-mono text-[10px] text-slate-500">{doc.documentDate}</span>
            </div>
            <div className="font-semibold text-slate-900">{doc.title}</div>
            <p className="text-slate-600 leading-relaxed">{doc.summary}</p>
            <div className="pt-1 text-[10px] text-slate-400">
              Uploaded by {doc.uploadedBy} · {doc.sizeLabel}
            </div>
          </div>
        )
      ) : doc.prescriptionRows && doc.prescriptionRows.length > 0 ? (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
          <table className={`w-full text-left border-collapse ${compact ? 'text-[11px]' : 'text-xs'}`}>
            <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
              <tr>
                <th className="px-2.5 py-2 font-semibold">Medicine</th>
                <th className="px-2.5 py-2 font-semibold">Dose</th>
                <th className="px-2.5 py-2 font-semibold">Days</th>
                {!compact && <th className="px-2.5 py-2 font-semibold">Instructions</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {doc.prescriptionRows.map((row, idx) => (
                <tr key={idx}>
                  <td className="px-2.5 py-2 font-medium text-slate-900">
                    <div>{row.medicine}</div>
                    {compact && (
                      <div className="text-[10px] text-slate-500">{row.instructions}</div>
                    )}
                  </td>
                  <td className="px-2.5 py-2 font-mono text-slate-700 whitespace-nowrap">
                    {row.dosage}
                  </td>
                  <td className="px-2.5 py-2 font-mono text-teal-700 whitespace-nowrap">
                    {row.duration}
                  </td>
                  {!compact && <td className="px-2.5 py-2 text-slate-600">{row.instructions}</td>}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : doc.labMetrics && doc.labMetrics.length > 0 ? (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
          <table className={`w-full text-left border-collapse ${compact ? 'text-[11px]' : 'text-xs'}`}>
            <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
              <tr>
                <th className="px-2.5 py-2 font-semibold">Test Parameter</th>
                <th className="px-2.5 py-2 font-semibold text-right">Result</th>
                <th className="px-2.5 py-2 font-semibold">Reference</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {doc.labMetrics.map((m, idx) => (
                <tr key={idx}>
                  <td className="px-2.5 py-2 font-medium text-slate-900">{m.parameter}</td>
                  <td className="px-2.5 py-2 text-right font-mono font-semibold text-teal-700 tabular-nums whitespace-nowrap">
                    {m.value} {m.unit}
                  </td>
                  <td className="px-2.5 py-2 font-mono text-slate-500 whitespace-nowrap">
                    {m.reference}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs text-slate-600">
          {doc.summary}
        </div>
      )}
    </div>
  );
}
