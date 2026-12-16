import { useState } from 'react';
import { ArrowRight, Calculator, MapPin, Minus, Plus } from 'lucide-react';
import {
  CATALOG,
  DIRECTIONS_URL,
  EMBED_MAP_URL,
  PROCESS_STEPS,
  SITE_REVIEWS,
  TRUSTEES,
  YARD_ADDRESS,
  YARD_METRICS,
  formatNaira,
  type ViewName,
} from '../data/catalog';
import { ProductDiagram, WellRingDiagram } from './BlockDiagrams';
import { StickmanAdvert } from './StickmanAdvert';
import { YardStickmenMotion } from './YardStickmenMotion';

interface HomeViewProps {
  onNavigate: (view: ViewName, scrollId?: string) => void;
  onAddToQuote: (sizeId: string, quantity: number) => void;
}

export function HomeView({ onNavigate, onAddToQuote }: HomeViewProps) {
  const [depthFeet, setDepthFeet] = useState<number>(18);
  const [ringGrade, setRingGrade] = useState<'ringstd' | 'ringreinf'>('ringstd');

  const ringsNeeded = Math.max(2, Math.ceil(depthFeet / 3));
  const selectedRing =
    CATALOG.ring.sizes.find((s) => s.id === ringGrade) ?? CATALOG.ring.sizes[0];
  const ringEstimate = ringsNeeded * selectedRing.price;

  return (
    <main>
      {/* Hero with Live Background Stickmen Delivery Motion strictly above the Navy Stats Bar */}
      <section className="border-b border-yard-rule bg-yard-stone">
        <div className="concrete-grain relative overflow-hidden">
          {/* Background Stickmen Delivery Canvas — occupies full width above stats bar */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[250px] sm:h-[280px] lg:h-[310px]">
            <YardStickmenMotion />
          </div>

          <div className="relative z-10 mx-auto max-w-6xl px-6 pb-64 pt-14 sm:pb-72 lg:pb-76 lg:pt-20">
            <div className="max-w-2xl">
              <p className="text-sm font-medium text-yard-steel">
                Elesekan Yard, Ibeju-Lekki · Over 20 years casting in Lagos
              </p>
              <h1 className="mt-4 font-display text-[clamp(2.4rem,4.8vw,3.75rem)] font-bold leading-[1.08] tracking-tight text-yard-navy">
                Strong blocks.
                <br />
                Fair prices.
                <br />
                <span className="text-yard-cobalt">No wahala.</span>
              </h1>
              <p className="mt-5 max-w-xl text-base leading-relaxed text-yard-muted sm:text-[17px]">
                Capstone Block Industry casts solid blocks, hollow blocks and steel reinforced
                well rings that hold up on real sites, not just in a brochure.
                <br />
                Every batch is watered and cured a minimum of 7 days before dispatch.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => onNavigate('quote')}
                  className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-md bg-yard-cobalt px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-yard-navy"
                >
                  Request a Quote
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('calculator')}
                  className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-md border border-yard-navy bg-yard-paper px-5 py-3.5 text-sm font-semibold text-yard-navy transition-colors hover:bg-yard-navy hover:text-white"
                >
                  <Calculator className="h-4 w-4" aria-hidden="true" />
                  Estimate Blocks Needed
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Full-Width Yard Proof Strip */}
        <div className="concrete-grain-dark bg-yard-navy text-white">
          <div className="mx-auto grid max-w-6xl grid-cols-2 divide-y divide-white/10 sm:grid-cols-4 sm:divide-x sm:divide-y-0">
            {YARD_METRICS.map((item) => (
              <div key={item.value} className="px-6 py-7">
                <div className="font-display text-3xl font-bold tabular-nums tracking-tight text-white sm:text-4xl">
                  {item.value}
                </div>
                <div className="mt-1 text-xs text-slate-300">{item.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Interactive 30s Stickman Explainer Advert */}
      <StickmanAdvert onNavigate={onNavigate} />

      {/* Products Editorial Ledger */}
      <section className="border-b border-yard-rule bg-yard-paper py-16 lg:py-24">
        <div className="mx-auto max-w-6xl px-6">
          <div className="flex flex-col justify-between gap-4 border-b border-yard-rule pb-8 md:flex-row md:items-end">
            <div>
              <p className="text-sm font-medium text-yard-steel">What we cast at Elesekan</p>
              <h2 className="mt-2 max-w-xl font-display text-3xl font-bold text-yard-navy sm:text-4xl">
                Pick your block.
                <br />
                We keep the mix steady.
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('products')}
              className="inline-flex shrink-0 items-center gap-1.5 self-start whitespace-nowrap text-sm font-semibold text-yard-cobalt hover:text-yard-navy md:self-auto"
            >
              Full Yard Price Schedule
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="divide-y divide-yard-rule">
            {(['solid', 'hollow'] as const).map((catKey) => {
              const prod = CATALOG[catKey];
              return (
                <div
                  key={prod.id}
                  className="grid items-center gap-8 py-12 lg:grid-cols-12"
                >
                  <div className="lg:col-span-3">
                    <ProductDiagram
                      category={prod.id}
                      label={catKey === 'solid' ? 'Full dense' : 'Twin core'}
                      className="w-full max-w-[240px]"
                    />
                  </div>

                  <div className="lg:col-span-4">
                    <div className="flex items-center gap-3">
                      <h3 className="font-display text-2xl font-bold text-yard-navy">
                        {prod.label}
                      </h3>
                      {catKey === 'hollow' && (
                        <span className="text-xs font-semibold text-yard-cobalt">
                          · Most Ordered
                        </span>
                      )}
                    </div>
                    <p className="mt-3 text-sm leading-relaxed text-yard-muted">{prod.summary}</p>
                    <p className="mt-3 text-xs font-medium text-yard-steel">{prod.mixSpec}</p>
                  </div>

                  <div className="divide-y divide-yard-rule border-y border-yard-rule lg:col-span-5">
                    {prod.sizes.map((sz) => (
                      <div
                        key={sz.id}
                        className="flex flex-wrap items-center justify-between gap-4 py-4"
                      >
                        <div>
                          <div className="text-sm font-semibold text-yard-navy">{sz.name}</div>
                          <div className="text-xs text-yard-muted">{sz.dimensions}</div>
                        </div>
                        <div className="flex items-center gap-5">
                          <span className="text-xl font-bold tabular-nums text-yard-navy">
                            {formatNaira(sz.price)}
                          </span>
                          <button
                            type="button"
                            onClick={() => onAddToQuote(sz.id, 500)}
                            className="shrink-0 whitespace-nowrap rounded-md border border-yard-cobalt px-3.5 py-2 text-xs font-semibold text-yard-cobalt transition-colors hover:bg-yard-cobalt hover:text-white"
                          >
                            Add 500 to Quote
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Interactive Well Ring Depth Estimator Band */}
      <section
        id="rings"
        className="concrete-grain-dark bg-yard-navy py-16 text-white lg:py-24"
      >
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-6 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <WellRingDiagram dark className="mx-auto w-full max-w-[340px]" />
            <p className="mt-4 text-center text-xs text-slate-300">
              Water wells · Soakaways · Septic pits · Drainage shafts
            </p>
          </div>

          <div className="lg:col-span-7">
            <p className="text-sm font-medium text-slate-300">Precast Reinforced Well Rings</p>
            <h2 className="mt-2 max-w-xl text-balance font-display text-3xl font-bold text-white sm:text-4xl">
              Well rings that seat tight and stay put.
            </h2>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-slate-300">
              Every ring is reinforced with welded steel rebar and cast with an interlocking
              collar lip.
              <br />
              Lower a column into the ground and it sits straight, with no loose sand creeping into
              your bore months later.
            </p>

            {/* Interactive Depth Estimator */}
            <div className="mt-8 border-t border-white/15 pt-7">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <div className="text-xs font-medium text-slate-300">
                    Estimate rings by pit or well depth (3 ft / 900 mm per ring)
                  </div>
                  <div className="mt-2 flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setDepthFeet((d) => Math.max(6, d - 3))}
                      aria-label="Decrease well depth by 3 feet"
                      className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-white/25 text-white transition-colors hover:bg-white/10"
                    >
                      <Minus className="h-4 w-4" />
                    </button>
                    <span className="min-w-[96px] text-center text-lg font-semibold tabular-nums text-white">
                      {depthFeet} ft deep
                    </span>
                    <button
                      type="button"
                      onClick={() => setDepthFeet((d) => Math.min(60, d + 3))}
                      aria-label="Increase well depth by 3 feet"
                      className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-white/25 text-white transition-colors hover:bg-white/10"
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setRingGrade('ringstd')}
                    className={`rounded-md px-3.5 py-2 text-xs font-semibold transition-colors ${
                      ringGrade === 'ringstd'
                        ? 'bg-white text-yard-navy'
                        : 'border border-white/25 text-slate-200 hover:bg-white/10'
                    }`}
                  >
                    Standard ({formatNaira(35250)})
                  </button>
                  <button
                    type="button"
                    onClick={() => setRingGrade('ringreinf')}
                    className={`rounded-md px-3.5 py-2 text-xs font-semibold transition-colors ${
                      ringGrade === 'ringreinf'
                        ? 'bg-white text-yard-navy'
                        : 'border border-white/25 text-slate-200 hover:bg-white/10'
                    }`}
                  >
                    Reinforced ({formatNaira(42500)})
                  </button>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-6 border-t border-white/15 pt-5">
                <div>
                  <div className="text-xs text-slate-300">
                    Required stack: {ringsNeeded} interlocking rings
                  </div>
                  <div className="mt-1 text-2xl font-bold tabular-nums text-white">
                    {formatNaira(ringEstimate)}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onAddToQuote(ringGrade, ringsNeeded)}
                  className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-md bg-yard-cobalt px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-white hover:text-yard-navy"
                >
                  Add {ringsNeeded} Rings to Quote
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Yard Process & Calculator Prompt */}
      <section className="concrete-grain border-b border-yard-rule bg-yard-stone py-16 lg:py-24">
        <div className="mx-auto max-w-6xl px-6">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div className="max-w-xl">
              <p className="text-sm font-medium text-yard-steel">How an order moves</p>
              <h2 className="mt-2 text-balance font-display text-3xl font-bold text-yard-navy sm:text-4xl">
                From your call to your site, in four clear steps.
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('calculator')}
              className="inline-flex shrink-0 items-center gap-2 self-start whitespace-nowrap text-sm font-semibold text-yard-cobalt hover:text-yard-navy md:self-auto"
            >
              Not sure how many blocks? Open Calculator
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="mt-12 grid gap-8 border-t border-yard-rule pt-10 sm:grid-cols-2 lg:grid-cols-4">
            {PROCESS_STEPS.map((step) => (
              <div key={step.step}>
                <div className="text-sm font-bold text-yard-cobalt">{step.step}</div>
                <h3 className="mt-2 font-display text-xl font-bold text-yard-navy">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-yard-muted">{step.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Site Reviews */}
      <section id="reviews" className="border-b border-yard-rule bg-yard-paper py-16 lg:py-20">
        <div className="mx-auto max-w-6xl px-6">
          <div className="max-w-xl">
            <p className="text-sm font-medium text-yard-steel">From people who have built with us</p>
            <h2 className="mt-2 font-display text-3xl font-bold text-yard-navy sm:text-4xl">
              What sites around Ibeju-Lekki are saying
            </h2>
          </div>

          <div className="mt-12 grid gap-10 border-t border-yard-rule pt-10 md:grid-cols-3">
            {SITE_REVIEWS.map((review) => (
              <blockquote key={review.author} className="flex flex-col justify-between">
                <p className="text-base leading-relaxed text-yard-ink">
                  &ldquo;
                  {review.lines.map((line, idx) => (
                    <span key={line}>
                      {idx > 0 && <br />}
                      {line}
                    </span>
                  ))}
                  &rdquo;
                </p>
                <footer className="mt-6">
                  <div className="text-sm font-semibold text-yard-navy">{review.author}</div>
                  <div className="text-xs text-yard-muted">
                    {review.role} · {review.location}
                  </div>
                </footer>
              </blockquote>
            ))}
          </div>
        </div>
      </section>

      {/* Visit the Yard */}
      <section id="locate" className="border-b border-yard-rule bg-yard-stone py-16 lg:py-20">
        <div className="mx-auto max-w-6xl px-6">
          <div className="grid items-stretch border border-yard-rule bg-yard-paper lg:grid-cols-12">
            <div className="flex flex-col justify-between p-8 lg:col-span-5 lg:p-10">
              <div>
                <p className="text-sm font-medium text-yard-steel">Come see the yard</p>
                <h2 className="mt-2 font-display text-3xl font-bold text-yard-navy">
                  Elesekan, Ibeju-Lekki
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-yard-muted">
                  Blocks are heavy, so most builders prefer to inspect the curing rows before
                  loading.
                  <br />
                  Drop by our yard off the Ibeju-Lekki corridor.
                </p>

                <div className="mt-8 flex items-start gap-3 border-t border-yard-rule pt-6">
                  <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-yard-cobalt" aria-hidden="true" />
                  <address className="text-sm font-medium not-italic leading-relaxed text-yard-navy">
                    {YARD_ADDRESS}
                  </address>
                </div>

                <dl className="mt-6 space-y-2.5 text-sm">
                  <div className="flex justify-between gap-4">
                    <dt className="text-yard-muted">Hours</dt>
                    <dd className="font-medium text-yard-navy">Mon to Sat, 7:00am to 6:00pm</dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-yard-muted">Delivery corridor</dt>
                    <dd className="font-medium text-yard-navy">Ibeju-Lekki &amp; Lekki</dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-yard-muted">Loading</dt>
                    <dd className="font-medium text-yard-navy">Tippers &amp; flatbeds daily</dd>
                  </div>
                </dl>
              </div>

              <div className="mt-8 flex flex-wrap gap-3">
                <a
                  href={DIRECTIONS_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex shrink-0 items-center whitespace-nowrap rounded-md bg-yard-cobalt px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-yard-navy"
                >
                  Get Directions
                </a>
                <button
                  type="button"
                  onClick={() => onNavigate('quote')}
                  className="inline-flex shrink-0 items-center whitespace-nowrap rounded-md border border-yard-navy px-5 py-2.5 text-sm font-semibold text-yard-navy transition-colors hover:bg-yard-navy hover:text-white"
                >
                  Request a Quote
                </button>
              </div>
            </div>

            <div className="min-h-[360px] border-t border-yard-rule bg-yard-mortar lg:col-span-7 lg:border-l lg:border-t-0">
              <iframe
                src={EMBED_MAP_URL}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                title="Map showing Capstone Block Industry in Elesekan, Ibeju-Lekki, Lagos"
                className="h-full min-h-[360px] w-full border-0 lg:min-h-full"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Board of Trustees */}
      <section id="trustees" className="bg-yard-paper py-16">
        <div className="mx-auto max-w-6xl px-6">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <p className="text-sm font-medium text-yard-steel">Standing behind the yard</p>
              <h2 className="mt-1 font-display text-2xl font-bold text-yard-navy sm:text-3xl">
                Board of Trustees
              </h2>
            </div>
            <p className="max-w-md text-sm text-yard-muted">
              Capstone Block Industry operates under the oversight of three bodies rooted in
              Ibeju-Lekki.
            </p>
          </div>

          <div className="mt-8 grid gap-6 border-t border-yard-rule pt-8 md:grid-cols-3">
            {TRUSTEES.map((trustee) => (
              <div key={trustee.name}>
                <div className="font-display text-lg font-semibold text-yard-navy">
                  {trustee.name}
                </div>
                <div className="mt-1 text-sm text-yard-muted">{trustee.role}</div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
