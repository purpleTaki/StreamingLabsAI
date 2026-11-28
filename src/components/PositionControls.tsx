import React from 'react';
import { RotateCcw, Move } from 'lucide-react';
import { StageTransform } from '../types/avatar';

interface PositionControlsProps {
  transform: StageTransform;
  onChangeTransform: (next: StageTransform) => void;
  onResetTransform: () => void;
}

export const PositionControls: React.FC<PositionControlsProps> = ({
  transform,
  onChangeTransform,
  onResetTransform,
}) => {
  const isDefault =
    transform.offsetX === 0 &&
    transform.offsetY === 0 &&
    transform.scale === 100;

  return (
    <section
      aria-label="Avatar positioning and scale"
      className="rounded-2xl bg-[#161922] border border-[#252A36] p-4 sm:p-5 space-y-4"
    >
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold text-slate-100">
            Position & Scale
          </h2>
          <p className="text-xs text-slate-400 mt-0.5 flex items-center gap-1.5">
            <Move className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span>Drag avatar directly on the 9:16 stage</span>
          </p>
        </div>

        <button
          type="button"
          disabled={isDefault}
          onClick={onResetTransform}
          className="min-h-[40px] px-3 py-1.5 rounded-lg text-xs font-medium text-slate-200 hover:text-white bg-[#1E222E] hover:bg-[#272D3C] border border-[#2D3342] disabled:opacity-40 disabled:pointer-events-none flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-400"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset Position</span>
        </button>
      </div>

      {/* Scale Slider (50% to 200%) */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between gap-2 text-xs">
          <label htmlFor="avatar-scale-slider" className="font-medium text-slate-300">
            Avatar Scale
          </label>
          <span className="font-mono-tabular text-emerald-400 font-medium">
            {transform.scale}%
          </span>
        </div>
        <input
          id="avatar-scale-slider"
          type="range"
          min={50}
          max={200}
          step={1}
          value={transform.scale}
          onChange={(e) =>
            onChangeTransform({
              ...transform,
              scale: Number(e.target.value),
            })
          }
          className="studio-slider"
        />
      </div>

      <div className="border-t border-[#222734]" />

      {/* Current Coordinate Readout */}
      <div className="flex items-center justify-between text-xs text-slate-400">
        <span>Stage Coordinates</span>
        <span className="font-mono-tabular text-slate-200">
          X {transform.offsetX > 0 ? `+${transform.offsetX.toFixed(0)}` : transform.offsetX.toFixed(0)}% · Y{' '}
          {transform.offsetY > 0 ? `+${transform.offsetY.toFixed(0)}` : transform.offsetY.toFixed(0)}%
        </span>
      </div>
    </section>
  );
};
