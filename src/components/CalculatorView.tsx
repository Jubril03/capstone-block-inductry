import { useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import {
  PLOT_PRESETS,
  findSizeById,
  formatNaira,
  type ViewName,
} from '../data/catalog';

interface CalculatorViewProps {
  onNavigate: (view: ViewName, scrollId?: string) => void;
  onAddToQuote: (sizeId: string, quantity: number) => void;
}

type CalcMode = 'fence' | 'wall';

const BLOCK_CHOICE_IDS = ['solid9', 'hollow9', 'solid6', 'hollow6'] as const;

export function CalculatorView({ onNavigate, onAddToQuote }: CalculatorViewProps) {
  const [mode, setMode] = useState<CalcMode>('fence');
  const [blockId, setBlockId] = useState<string>('hollow9');
  const [includeAllowance, setIncludeAllowance] = useState<boolean>(true);

  // Fence mode state (in feet & courses)
  const [perimeterFt, setPerimeterFt] = useState<number>(360);
  const [courses, setCourses] = useState<number>(10);
  const [gateWidthFt, setGateWidthFt] = useState<number>(12);

  // Wall mode state (in metres)
  const [wallLengthM, setWallLengthM] = useState<number>(15);
  const [wallHeightM, setWallHeightM] = useState<number>(3);
  const [deductSqM, setDeductSqM] = useState<number>(4);

  const selected = findSizeById(blockId);

  // 1 course of Nigerian standard 450mm x 225mm block = 0.75 ft tall, 1.5 ft long (with mortar joint)
  const netWallAreaSqM =
    mode === 'fence'
      ? Math.max(0, (perimeterFt - gateWidthFt) * 0.3048 * (courses * 0.2286))
      : Math.max(0, wallLengthM * wallHeightM - deductSqM);

  const rawBlocks = netWallAreaSqM * 10; // Standard 10 blocks per m²
  const allowanceFactor = includeAllowance ? 1.05 : 1;
  const blocksNeeded = Math.max(10, Math.ceil((rawBlocks * allowanceFactor) / 10) * 10);

  const mortarBags = Math.max(1, Math.ceil(blocksNeeded / 70));
  const tipperTrips = Math.max(1, Math.ceil(blocksNeeded / selected.size.truckCapacity));
  const yardCost = blocksNeeded * selected.size.price;

  return (
    <main className="concrete-grain bg-yard-stone">
      <section className="border-b border-yard-rule bg-yard-paper py-12">
        <div className="mx-auto max-w-6xl px-6">
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-yard-cobalt hover:text-yard-navy"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Back to yard overview
          </button>

          <div className="mt-5 flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
            <div>
              <p className="text-sm font-medium text-yard-steel">
                Site Planning Utility · 450 × 225 mm Nigerian Standard
              </p>
              <h1 className="mt-1 font-display text-3xl font-bold text-yard-navy sm:text-5xl">
                Block &amp; Fence Calculator
              </h1>
            </div>
            <p className="max-w-md text-sm leading-relaxed text-yard-muted">
              Work out how many blocks your plot fence or building wall requires, based on 10
              blocks per square metre with an optional 5% site cutting allowance.
            </p>
          </div>
        </div>
      </section>

      <section className="py-12 lg:py-16">
        <div className="mx-auto grid max-w-6xl items-start gap-8 px-6 lg:grid-cols-12">
          {/* Controls */}
          <div className="space-y-8 border border-yard-rule bg-yard-paper p-6 sm:p-8 lg:col-span-7">
            {/* Mode Switch */}
            <div>
              <span className="block text-xs font-semibold text-yard-steel">Project type</span>
              <div className="mt-2.5 grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setMode('fence')}
                  className={`border px-4 py-3 text-left text-sm font-semibold transition-colors ${
                    mode === 'fence'
                      ? 'border-yard-cobalt bg-yard-stone text-yard-navy ring-1 ring-yard-cobalt'
                      : 'border-yard-rule bg-yard-paper text-yard-muted hover:border-yard-steel'
                  }`}
                >
                  Plot Perimeter Fence
                </button>
                <button
                  type="button"
                  onClick={() => setMode('wall')}
                  className={`border px-4 py-3 text-left text-sm font-semibold transition-colors ${
                    mode === 'wall'
                      ? 'border-yard-cobalt bg-yard-stone text-yard-navy ring-1 ring-yard-cobalt'
                      : 'border-yard-rule bg-yard-paper text-yard-muted hover:border-yard-steel'
                  }`}
                >
                  Room or Building Wall
                </button>
              </div>
            </div>

            {mode === 'fence' ? (
              <div className="space-y-6">
                <div>
                  <span className="block text-xs font-semibold text-yard-steel">
                    Common Lagos plot sizes
                  </span>
                  <div className="mt-2.5 grid gap-2.5 sm:grid-cols-3">
                    {PLOT_PRESETS.map((preset) => (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => setPerimeterFt(preset.perimeterFt)}
                        className={`border px-3.5 py-2.5 text-left text-xs font-semibold transition-colors ${
                          perimeterFt === preset.perimeterFt
                            ? 'border-yard-navy bg-yard-navy text-white'
                            : 'border-yard-rule bg-yard-stone text-yard-navy hover:border-yard-steel'
                        }`}
                      >
                        <div>{preset.label}</div>
                        <div className="mt-0.5 font-mono text-[11px] opacity-80">
                          {preset.perimeterFt} ft perimeter
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-3">
                  <div>
                    <label
                      htmlFor="calc-perimeter"
                      className="block text-xs font-semibold text-yard-navy"
                    >
                      Total perimeter (ft)
                    </label>
                    <input
                      id="calc-perimeter"
                      type="number"
                      min={20}
                      value={perimeterFt}
                      onChange={(e) =>
                        setPerimeterFt(Math.max(20, parseInt(e.target.value, 10) || 20))
                      }
                      className="mt-1.5 w-full rounded-xs border border-yard-rule px-3.5 py-2.5 font-mono text-sm font-semibold tabular-nums text-yard-navy focus:border-yard-cobalt focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="calc-courses"
                      className="block text-xs font-semibold text-yard-navy"
                    >
                      Height (coaches)
                    </label>
                    <select
                      id="calc-courses"
                      value={courses}
                      onChange={(e) => setCourses(parseInt(e.target.value, 10))}
                      className="mt-1.5 w-full rounded-xs border border-yard-rule bg-yard-paper px-3 py-2.5 text-sm font-semibold text-yard-navy focus:border-yard-cobalt focus:outline-none"
                    >
                      <option value={8}>8 coaches (~6 ft)</option>
                      <option value={10}>10 coaches (~7.5 ft)</option>
                      <option value={12}>12 coaches (~9 ft)</option>
                      <option value={14}>14 coaches (~10.5 ft)</option>
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="calc-gate"
                      className="block text-xs font-semibold text-yard-navy"
                    >
                      Gate opening (ft)
                    </label>
                    <input
                      id="calc-gate"
                      type="number"
                      min={0}
                      max={60}
                      value={gateWidthFt}
                      onChange={(e) =>
                        setGateWidthFt(Math.max(0, parseInt(e.target.value, 10) || 0))
                      }
                      className="mt-1.5 w-full rounded-xs border border-yard-rule px-3.5 py-2.5 font-mono text-sm font-semibold tabular-nums text-yard-navy focus:border-yard-cobalt focus:outline-none"
                    />
                  </div>
                </div>
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label
                    htmlFor="calc-wall-len"
                    className="block text-xs font-semibold text-yard-navy"
                  >
                    Total wall length (m)
                  </label>
                  <input
                    id="calc-wall-len"
                    type="number"
                    min={1}
                    step="0.5"
                    value={wallLengthM}
                    onChange={(e) =>
                      setWallLengthM(Math.max(1, parseFloat(e.target.value) || 1))
                    }
                    className="mt-1.5 w-full rounded-xs border border-yard-rule px-3.5 py-2.5 font-mono text-sm font-semibold tabular-nums text-yard-navy focus:border-yard-cobalt focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="calc-wall-height"
                    className="block text-xs font-semibold text-yard-navy"
                  >
                    Wall height (m)
                  </label>
                  <input
                    id="calc-wall-height"
                    type="number"
                    min={0.5}
                    step="0.3"
                    value={wallHeightM}
                    onChange={(e) =>
                      setWallHeightM(Math.max(0.5, parseFloat(e.target.value) || 0.5))
                    }
                    className="mt-1.5 w-full rounded-xs border border-yard-rule px-3.5 py-2.5 font-mono text-sm font-semibold tabular-nums text-yard-navy focus:border-yard-cobalt focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="calc-openings"
                    className="block text-xs font-semibold text-yard-navy"
                  >
                    Doors/windows (m²)
                  </label>
                  <input
                    id="calc-openings"
                    type="number"
                    min={0}
                    step="0.5"
                    value={deductSqM}
                    onChange={(e) =>
                      setDeductSqM(Math.max(0, parseFloat(e.target.value) || 0))
                    }
                    className="mt-1.5 w-full rounded-xs border border-yard-rule px-3.5 py-2.5 font-mono text-sm font-semibold tabular-nums text-yard-navy focus:border-yard-cobalt focus:outline-none"
                  />
                </div>
              </div>
            )}

            {/* Block Selection */}
            <div className="border-t border-yard-rule pt-6">
              <span className="block text-xs font-semibold text-yard-steel">
                Select block type
              </span>
              <div className="mt-2.5 grid gap-3 sm:grid-cols-2">
                {BLOCK_CHOICE_IDS.map((id) => {
                  const info = findSizeById(id);
                  const active = id === blockId;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setBlockId(id)}
                      className={`flex items-center justify-between border px-4 py-3 text-left transition-colors ${
                        active
                          ? 'border-yard-cobalt bg-yard-stone ring-1 ring-yard-cobalt'
                          : 'border-yard-rule bg-yard-paper hover:border-yard-steel'
                      }`}
                    >
                      <div>
                        <div className="text-sm font-semibold text-yard-navy">
                          {info.size.name}
                        </div>
                        <div className="text-xs text-yard-muted">{info.size.thickness}</div>
                      </div>
                      <div className="font-mono text-sm font-semibold tabular-nums text-yard-cobalt">
                        {formatNaira(info.size.price)}
                      </div>
                    </button>
                  );
                })}
              </div>

              <label className="mt-5 flex cursor-pointer items-center gap-3 text-sm text-yard-ink">
                <input
                  type="checkbox"
                  checked={includeAllowance}
                  onChange={(e) => setIncludeAllowance(e.target.checked)}
                  className="h-4 w-4 accent-yard-cobalt"
                />
                <span>Include 5% allowance for corner cuts and site handling</span>
              </label>
            </div>
          </div>

          {/* Live Calculation Output */}
          <aside className="border border-yard-rule bg-yard-navy p-6 text-white sm:p-8 lg:col-span-5">
            <div className="text-xs font-medium text-slate-300">Estimated Site Requirement</div>
            <div className="mt-2 font-display text-5xl font-bold tabular-nums text-white">
              {blocksNeeded.toLocaleString('en-NG')} blocks
            </div>
            <div className="mt-1 font-mono text-xs text-slate-300">
              {selected.size.name} · {netWallAreaSqM.toFixed(1)} m² net wall face
            </div>

            <div className="mt-8 divide-y divide-white/15 border-y border-white/15 text-sm">
              <div className="flex justify-between py-3.5">
                <span className="text-slate-300">Unit price at Elesekan yard</span>
                <span className="font-mono font-semibold tabular-nums">
                  {formatNaira(selected.size.price)}
                </span>
              </div>
              <div className="flex justify-between py-3.5">
                <span className="text-slate-300">Estimated yard cost</span>
                <span className="font-mono text-lg font-semibold tabular-nums text-white">
                  {formatNaira(yardCost)}
                </span>
              </div>
              <div className="flex justify-between py-3.5">
                <span className="text-slate-300">Mortar cement guide</span>
                <span className="font-mono tabular-nums">~{mortarBags} bags (50 kg)</span>
              </div>
              <div className="flex justify-between py-3.5">
                <span className="text-slate-300">Estimated tipper trips</span>
                <span className="font-mono tabular-nums">
                  {tipperTrips} {tipperTrips === 1 ? 'trip' : 'trips'}
                </span>
              </div>
            </div>

            <p className="mt-5 text-xs leading-relaxed text-slate-300">
              Figures cover above ground wall courses.
              <br />
              If you are casting strip foundation courses below ground level, add 2 or 3 extra
              coaches of 9 inch solid blocks.
            </p>

            <button
              type="button"
              onClick={() => onAddToQuote(blockId, blocksNeeded)}
              className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xs bg-yard-cobalt px-5 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-white hover:text-yard-navy"
            >
              Load {blocksNeeded.toLocaleString('en-NG')} Blocks into Quote
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </aside>
        </div>
      </section>
    </main>
  );
}
