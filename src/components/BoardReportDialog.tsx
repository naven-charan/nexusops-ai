"use client";

import { useEffect, useRef } from "react";
import { Download, FileText, X } from "lucide-react";

interface BoardReportDialogProps {
  open: boolean;
  onClose: () => void;
  reportMarkdown: string;
  roleLabel: string;
}

export function BoardReportDialog({
  open,
  onClose,
  reportMarkdown,
  roleLabel,
}: BoardReportDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  function downloadFile(content: string, filename: string, mime: string) {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="board-report-title"
      onClose={onClose}
      className="m-auto w-[min(780px,92vw)] max-h-[85vh] overflow-y-auto rounded-xl border border-slate-700/80 bg-[#111622] p-0 text-slate-100 shadow-2xl"
    >
      <div className="p-6 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div className="flex items-center gap-2.5">
            <FileText className="h-5 w-5 text-indigo-400" />
            <div>
              <h1 id="board-report-title" className="text-lg font-semibold text-white">
                Board-Ready Executive Report
              </h1>
              <p className="text-xs text-slate-400">Scoped for {roleLabel}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            aria-label="Close report export"
            className="rounded-lg border border-slate-700 bg-slate-800 p-2 text-slate-300 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <pre className="whitespace-pre-wrap rounded-xl border border-slate-800 bg-slate-950/80 p-4 text-xs font-mono text-slate-200 max-h-[45vh] overflow-y-auto">
          {reportMarkdown}
        </pre>

        <div className="flex flex-wrap justify-end gap-3 pt-2 border-t border-slate-800">
          <button
            type="button"
            onClick={() =>
              downloadFile(reportMarkdown, "nexusops-executive-brief.md", "text/markdown")
            }
            className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-800 px-4 py-2 text-sm font-medium text-white hover:bg-slate-700 transition-colors active:scale-[0.98]"
          >
            <Download className="h-4 w-4 text-indigo-400" />
            Export Markdown
          </button>
          <button
            type="button"
            onClick={() =>
              downloadFile(
                JSON.stringify({ generatedAt: new Date().toISOString(), role: roleLabel, report: reportMarkdown }, null, 2),
                "nexusops-executive-brief.json",
                "application/json",
              )
            }
            className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500 transition-colors active:scale-[0.98]"
          >
            <Download className="h-4 w-4" />
            Export JSON
          </button>
        </div>
      </div>
    </dialog>
  );
}
