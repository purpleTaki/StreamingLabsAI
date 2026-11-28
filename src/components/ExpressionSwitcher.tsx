import React from 'react';
import { EXPRESSIONS, ExpressionId, ExpressionImagesMap } from '../types/avatar';

interface ExpressionSwitcherProps {
  activeExpression: ExpressionId;
  expressionImages: ExpressionImagesMap;
  onSelectExpression: (expression: ExpressionId) => void;
}

export const ExpressionSwitcher: React.FC<ExpressionSwitcherProps> = ({
  activeExpression,
  expressionImages,
  onSelectExpression,
}) => {
  return (
    <section aria-label="Expression switcher" className="space-y-2">
      <div className="flex items-center justify-between text-xs px-0.5">
        <span className="font-medium text-slate-300">Expression</span>
        <span className="text-slate-400">Tap to switch live</span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {EXPRESSIONS.map((expr) => {
          const isActive = activeExpression === expr.id;
          const slots = expressionImages[expr.id];
          const filledCount = Object.values(slots).filter(Boolean).length;

          return (
            <button
              key={expr.id}
              type="button"
              aria-pressed={isActive}
              onClick={() => onSelectExpression(expr.id)}
              className={`min-h-[48px] px-3 py-2 rounded-xl border text-left transition-colors flex flex-col justify-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-400 active:scale-[0.98] ${
                isActive
                  ? 'bg-emerald-500/15 border-emerald-400 text-white'
                  : 'bg-[#161922] border-[#252A36] text-slate-300 hover:border-slate-500 hover:text-white'
              }`}
            >
              <span className="text-xs font-semibold leading-tight whitespace-nowrap truncate">
                {expr.label}
              </span>
              <span
                className={`text-[11px] leading-tight mt-0.5 font-mono-tabular ${
                  isActive ? 'text-emerald-300' : 'text-slate-400'
                }`}
              >
                {filledCount > 0 ? `${filledCount}/4 PNG` : expr.id === 'neutral' ? 'Default' : 'Fallback'}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
};
