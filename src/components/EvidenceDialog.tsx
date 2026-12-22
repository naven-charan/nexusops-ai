"use client";

import { useEffect, useRef } from "react";
import { AlertTriangle, ArrowRight, CheckCircle2, FileSearch, X } from "lucide-react";
import type { RootCauseStep } from "@/lib/types";

export interface IncidentItem {
  id: string;
  title: string;
  department: string;
  severity: string;
  status: string;
  revenueAtRisk: number;
  affectedAccountsCount: number;
  rootCauseSummary: string;
  rootCauseChainJson: string;
  evidenceIdsJson: string;
  recommendedActionsJson: string;
  createdAt: string;
}

export interface SignalItem {
  id: string;
  sourceSystem: string;
  department: string;
  severity: string;
  title: string;
  summary: string;
  metricDelta: string;
  accountId: string | null;
  timestamp: string;
  rawRef: string;
}

interface EvidenceDialogProps {
  incident: IncidentItem | null;
  signals: SignalItem[];
  onClose: () => void;
}

export function EvidenceDialog({ incident, signals, onClose }: EvidenceDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (incident && !dialog.open) {
      dialog.showModal();
    } else if (!incident && dialog.open) {
      dialog.close();
    }
  }, [incident]);

  const chain: RootCauseStep[] = incident
    ? (() => {
        try {
          return JSON.parse(incident.rootCauseChainJson) as RootCauseStep[];
        } catch {
          return [];
        }
      })()
    : [];

  const evidenceIds: string[] = incident
    ? (() => {
        try {
          return JSON.parse(incident.evidenceIdsJson) as string[];
        } catch {
          return [];
        }
      })()
    : [];

  const actions: string[] = incident
    ? (() => {
        try {
          return JSON.parse(incident.recommendedActionsJson) as string[];
        } catch {
          return [];
        }
      })()
    : [];

  const linkedSignals = signals.filter((s) => evidenceIds.includes(s.id));

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="evidence-dialog-title"
      onClose={onClose}
      className="m-auto w-[min(920px,94vw)] max-h-[88vh] overflow-y-auto rounded-xl border border-slate-700/80 bg-[#111622] p-0 text-slate-100 shadow-2xl"
    >
      {incident && (
        <div className="p-6 space-y-6">
          <div className="flex items-start justify-between gap-4 border-b border-slate-800 pb-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-rose-400">
                <AlertTriangle className="h-4 w-4" />
                <span>Root-Cause & Evidence Panel · {incident.id}</span>
              </div>
              <h1 id="evidence-dialog-title" className="text-xl font-semibold text-white">
                {incident.title}
              </h1>
              <p className="text-sm text-slate-300">{incident.rootCauseSummary}</p>
            </div>
            <button
              type="button"
              onClick={() => dialogRef.current?.close()}
              aria-label="Close evidence panel"
              className="rounded-lg border border-slate-700 bg-slate-800/80 p-2 text-slate-300 hover:bg-slate-700 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-3">
              <div className="text-xs text-slate-400">Exposure / Impact</div>
              <div className="text-lg font-semibold tabular-nums text-rose-400">
                ${(incident.revenueAtRisk / 1_000_000).toFixed(2)}M
              </div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-3">
              <div className="text-xs text-slate-400">Affected Accounts</div>
              <div className="text-lg font-semibold tabular-nums text-white">
                {incident.affectedAccountsCount}
              </div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-3">
              <div className="text-xs text-slate-400">Linked Evidence Signals</div>
              <div className="text-lg font-semibold tabular-nums text-indigo-300">
                {linkedSignals.length} systems
              </div>
            </div>
          </div>

          <section className="space-y-3">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-300">
              Cross-System Causal Chain
            </h2>
            <div className="space-y-2">
              {chain.map((step) => (
                <div
                  key={step.step}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-xl border border-slate-800 bg-slate-900/70 px-4 py-3"
                >
                  <div className="flex items-center gap-3">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-indigo-500/15 text-xs font-bold text-indigo-300">
                      {step.step}
                    </span>
                    <div>
                      <div className="text-xs font-mono text-indigo-300">
                        {step.system} · {step.time}
                      </div>
                      <div className="text-sm text-slate-100">{step.event}</div>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-md border border-slate-700 bg-slate-800 px-2.5 py-1 text-xs font-mono text-slate-300">
                    {step.ref}
                  </span>
                </div>
              ))}
            </div>
          </section>

          <section className="space-y-3">
            <h2 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-slate-300">
              <FileSearch className="h-4 w-4 text-indigo-400" />
              Supporting Source Records
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {linkedSignals.map((sig) => (
                <div
                  key={sig.id}
                  className="rounded-xl border border-slate-800 bg-slate-900/50 p-3.5 space-y-1.5"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="rounded bg-slate-800 px-2 py-0.5 font-mono uppercase text-indigo-300">
                      {sig.sourceSystem}
                    </span>
                    <span className="font-mono text-rose-400">{sig.metricDelta}</span>
                  </div>
                  <div className="text-sm font-medium text-white">{sig.title}</div>
                  <p className="text-xs text-slate-400">{sig.summary}</p>
                  <div className="text-[11px] font-mono text-slate-500">Ref: {sig.rawRef}</div>
                </div>
              ))}
            </div>
          </section>

          <section className="space-y-2">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-300">
              Recommended AI Actions (Approval-Gated)
            </h2>
            <ul className="space-y-2">
              {actions.map((act, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-2.5 rounded-xl border border-emerald-500/20 bg-emerald-500/5 px-3.5 py-2.5 text-sm text-emerald-100"
                >
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400 mt-0.5" />
                  <span>{act}</span>
                </li>
              ))}
            </ul>
          </section>

          <div className="flex justify-end pt-2 border-t border-slate-800">
            <button
              type="button"
              onClick={() => dialogRef.current?.close()}
              className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500 transition-colors active:scale-[0.98]"
            >
              <span>Done Inspecting</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </dialog>
  );
}
