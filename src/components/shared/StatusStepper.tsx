import React from 'react';
import { CheckCircle, Circle, Clock, WarningCircle } from '@phosphor-icons/react';

export interface StepNode {
  id: string;
  label: string;
  caption?: string;
  state: 'done' | 'active' | 'rejected' | 'upcoming';
}

interface StatusStepperProps {
  steps: StepNode[];
  compact?: boolean;
}

export const StatusStepper: React.FC<StatusStepperProps> = ({ steps, compact = false }) => {
  return (
    <div className="w-full" aria-label="Progres status pengajuan">
      {/* Desktop / Tablet horizontal stepper */}
      <ol className="hidden sm:grid sm:grid-cols-4 sm:gap-2">
        {steps.map((step, idx) => {
          const isLast = idx === steps.length - 1;
          const badgeStyle =
            step.state === 'done'
              ? 'bg-emerald-600 text-white border-emerald-600'
              : step.state === 'rejected'
                ? 'bg-[#BE123C] text-white border-[#BE123C]'
                : step.state === 'active'
                  ? 'bg-[#0B46C6] text-white border-[#0B46C6] ring-4 ring-blue-100'
                  : 'bg-white text-slate-400 border-slate-300';

          const lineStyle =
            step.state === 'done'
              ? 'bg-emerald-500'
              : step.state === 'rejected'
                ? 'bg-rose-300'
                : 'bg-slate-200';

          const titleStyle =
            step.state === 'done'
              ? 'text-emerald-800'
              : step.state === 'rejected'
                ? 'text-[#BE123C]'
                : step.state === 'active'
                  ? 'text-[#0B46C6]'
                  : 'text-slate-500';

          return (
            <li key={step.id} className="relative flex flex-col">
              <div className="flex items-center">
                <span
                  className={`relative z-10 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-xs font-bold transition-all ${badgeStyle}`}
                >
                  {step.state === 'done' ? (
                    <CheckCircle size={15} weight="fill" aria-hidden="true" />
                  ) : step.state === 'rejected' ? (
                    <WarningCircle size={15} weight="fill" aria-hidden="true" />
                  ) : step.state === 'active' ? (
                    <Clock size={14} weight="fill" aria-hidden="true" />
                  ) : (
                    <Circle size={12} aria-hidden="true" />
                  )}
                </span>
                {!isLast && <div className={`ml-1.5 h-0.5 flex-1 rounded-full ${lineStyle}`} />}
              </div>

              <div className={compact ? 'mt-1.5 pr-1' : 'mt-2 pr-2'}>
                <p className={`text-[11px] font-bold leading-snug ${titleStyle}`}>{step.label}</p>
                {step.caption && (
                  <p className="mt-0.5 truncate text-[10px] text-slate-600" title={step.caption}>
                    {step.caption}
                  </p>
                )}
              </div>
            </li>
          );
        })}
      </ol>

      {/* Mobile vertical timeline */}
      <ol className="space-y-2 sm:hidden">
        {steps.map((step) => {
          const icon =
            step.state === 'done' ? (
              <CheckCircle size={16} weight="fill" className="text-emerald-600" aria-hidden="true" />
            ) : step.state === 'rejected' ? (
              <WarningCircle size={16} weight="fill" className="text-[#BE123C]" aria-hidden="true" />
            ) : step.state === 'active' ? (
              <Clock size={16} weight="fill" className="text-[#0B46C6]" aria-hidden="true" />
            ) : (
              <Circle size={15} className="text-slate-300" aria-hidden="true" />
            );

          return (
            <li key={step.id} className="flex items-start gap-2.5 text-xs">
              <span className="mt-0.5 shrink-0">{icon}</span>
              <div className="min-w-0 flex-1">
                <p
                  className={`font-bold ${
                    step.state === 'upcoming'
                      ? 'text-slate-500'
                      : step.state === 'rejected'
                        ? 'text-[#BE123C]'
                        : step.state === 'active'
                          ? 'text-[#0B46C6]'
                          : 'text-slate-800'
                  }`}
                >
                  {step.label}
                </p>
                {step.caption && <p className="text-[11px] text-slate-600">{step.caption}</p>}
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
};
