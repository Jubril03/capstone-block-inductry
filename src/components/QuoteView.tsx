import { useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  Calculator,
  Check,
  Copy,
  ExternalLink,
  Minus,
  Phone,
  Plus,
  Trash2,
} from 'lucide-react';
import {
  CATALOG,
  HOTLINE_DISPLAY,
  HOTLINE_TEL,
  WHATSAPP_DISPLAY,
  WHATSAPP_NUMBER,
  findSizeById,
  formatNaira,
  type QuoteItem,
  type ViewName,
} from '../data/catalog';

interface QuoteViewProps {
  items: QuoteItem[];
  onUpdateQty: (sizeId: string, quantity: number) => void;
  onAddItem: (sizeId: string, quantity: number) => void;
  onRemoveItem: (sizeId: string) => void;
  onNavigate: (view: ViewName, scrollId?: string) => void;
}

const ALL_SIZE_OPTIONS = [
  ...CATALOG.solid.sizes,
  ...CATALOG.hollow.sizes,
  ...CATALOG.ring.sizes,
];

export function QuoteView({
  items,
  onUpdateQty,
  onAddItem,
  onRemoveItem,
  onNavigate,
}: QuoteViewProps) {
  const [quickAddId, setQuickAddId] = useState<string>('hollow9');
  const [fulfillment, setFulfillment] = useState<'delivery' | 'pickup'>('delivery');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [location, setLocation] = useState('');
  const [errors, setErrors] = useState<{
    items?: string;
    name?: string;
    phone?: string;
    location?: string;
  }>({});
  const [quotePrepared, setQuotePrepared] = useState(false);
  const [copied, setCopied] = useState(false);

  const enrichedItems = items.map((item) => {
    const info = findSizeById(item.sizeId);
    const qty = Math.max(1, item.quantity);
    return {
      ...item,
      quantity: qty,
      spec: info.spec,
      size: info.size,
      lineTotal: qty * info.size.price,
    };
  });

  const grandTotal = enrichedItems.reduce((sum, line) => sum + line.lineTotal, 0);

  const buildQuoteText = () => {
    const lines = [
      'Hello Capstone Block Industry, I would like to request a quote:',
      '',
      ...enrichedItems.map(
        (line) =>
          `- ${line.size.name}: ${line.quantity.toLocaleString('en-NG')} ${line.spec.unit} (${formatNaira(line.lineTotal)})`
      ),
      '',
      `Estimated yard subtotal: ${formatNaira(grandTotal)}`,
      `Collection: ${
        fulfillment === 'pickup'
          ? 'Self pickup at Elesekan yard'
          : `Site delivery (${location.trim() || 'not specified'})`
      }`,
      `Name: ${name.trim() || 'not specified'}`,
      `Phone: ${phone.trim() || 'not specified'}`,
    ];
    return lines.join('\n');
  };

  const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(buildQuoteText())}`;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const nextErrors: { items?: string; name?: string; phone?: string; location?: string } = {};

    if (enrichedItems.length === 0) {
      nextErrors.items = 'Add at least one block size or well ring to your quote.';
    }
    if (name.trim().length < 2) {
      nextErrors.name = 'Enter your name or site supervisor name.';
    }
    const digits = phone.replace(/\D/g, '');
    if (digits.length < 10) {
      nextErrors.phone = 'Enter a valid 10 to 13 digit phone number (e.g. 0803 123 4567).';
    }
    if (fulfillment === 'delivery' && location.trim().length < 3) {
      nextErrors.location = 'Enter your site location (e.g. Awoyaya, Sangotedo, Lakowe).';
    }

    setErrors(nextErrors);
    setQuotePrepared(Object.keys(nextErrors).length === 0);
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(buildQuoteText());
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  return (
    <main className="concrete-grain bg-yard-stone">
      <section className="border-b border-yard-rule bg-yard-paper py-12">
        <div className="mx-auto max-w-6xl px-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-yard-cobalt hover:text-yard-navy"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Back to yard overview
            </button>
            <button
              type="button"
              onClick={() => onNavigate('calculator')}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-yard-navy hover:text-yard-cobalt"
            >
              <Calculator className="h-3.5 w-3.5" aria-hidden="true" />
              Need help counting blocks? Open Calculator
            </button>
          </div>

          <div className="mt-5 flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
            <div>
              <p className="text-sm font-medium text-yard-steel">
                Elesekan Dispatch Desk · WhatsApp {WHATSAPP_DISPLAY}
              </p>
              <h1 className="mt-1 font-display text-3xl font-bold text-yard-navy sm:text-5xl">
                Request a Yard Quote
              </h1>
            </div>
            <p className="max-w-md text-sm leading-relaxed text-yard-muted">
              Combine blocks and well rings in a single site order.
              <br />
              Review your yard total, then send your bill straight to our WhatsApp desk.
            </p>
          </div>
        </div>
      </section>

      <section className="py-12 lg:py-16">
        <div className="mx-auto grid max-w-6xl items-start gap-8 px-6 lg:grid-cols-12">
          {/* Left Column: Multi-Item Bill & Site Contact */}
          <form
            onSubmit={handleSubmit}
            noValidate
            className="space-y-8 border border-yard-rule bg-yard-paper p-6 sm:p-8 lg:col-span-7"
          >
            {/* Order Lines */}
            <div>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-display text-xl font-bold text-yard-navy">
                  Your Site Bill of Quantities
                </h2>
                <span className="font-mono text-xs text-yard-muted">
                  {enrichedItems.length} {enrichedItems.length === 1 ? 'line item' : 'line items'}
                </span>
              </div>

              {enrichedItems.length === 0 ? (
                <div className="mt-4 border border-dashed border-yard-rule bg-yard-stone p-6 text-center text-sm text-yard-muted">
                  Your quote list is empty.
                  <br />
                  Add a block size or well ring below.
                </div>
              ) : (
                <div className="mt-4 divide-y divide-yard-rule border-y border-yard-rule">
                  {enrichedItems.map((line) => (
                    <div
                      key={line.sizeId}
                      className="flex flex-wrap items-center justify-between gap-4 py-4"
                    >
                      <div className="min-w-[160px]">
                        <div className="text-sm font-semibold text-yard-navy">
                          {line.size.name}
                        </div>
                        <div className="font-mono text-xs text-yard-muted">
                          {formatNaira(line.size.price)} /{' '}
                          {line.spec.unit === 'rings' ? 'ring' : 'piece'}
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            const step = line.spec.unit === 'rings' ? 1 : 50;
                            onUpdateQty(line.sizeId, Math.max(1, line.quantity - step));
                            setQuotePrepared(false);
                          }}
                          aria-label={`Decrease quantity of ${line.size.name}`}
                          className="inline-flex h-9 w-9 items-center justify-center rounded-xs border border-yard-rule text-yard-navy hover:bg-yard-stone"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <input
                          type="number"
                          min={1}
                          aria-label={`Quantity of ${line.size.name}`}
                          value={line.quantity}
                          onChange={(e) => {
                            const val = parseInt(e.target.value, 10);
                            onUpdateQty(line.sizeId, Number.isNaN(val) ? 1 : Math.max(1, val));
                            setQuotePrepared(false);
                          }}
                          className="w-24 rounded-xs border border-yard-rule px-2.5 py-1.5 text-center font-mono text-sm font-semibold tabular-nums text-yard-navy focus:border-yard-cobalt focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            const step = line.spec.unit === 'rings' ? 1 : 50;
                            onUpdateQty(line.sizeId, line.quantity + step);
                            setQuotePrepared(false);
                          }}
                          aria-label={`Increase quantity of ${line.size.name}`}
                          className="inline-flex h-9 w-9 items-center justify-center rounded-xs border border-yard-rule text-yard-navy hover:bg-yard-stone"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <div className="flex items-center gap-4">
                        <span className="min-w-[96px] text-right font-mono text-sm font-semibold tabular-nums text-yard-navy">
                          {formatNaira(line.lineTotal)}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            onRemoveItem(line.sizeId);
                            setQuotePrepared(false);
                          }}
                          aria-label={`Remove ${line.size.name} from quote`}
                          className="inline-flex h-8 w-8 items-center justify-center text-yard-muted hover:text-red-700"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {errors.items && (
                <p className="mt-2 text-xs font-medium text-red-700">{errors.items}</p>
              )}

              {/* Quick add another item */}
              <div className="mt-4 flex flex-wrap items-center gap-2.5">
                <select
                  aria-label="Add another block size or well ring"
                  value={quickAddId}
                  onChange={(e) => setQuickAddId(e.target.value)}
                  className="flex-1 rounded-xs border border-yard-rule bg-yard-stone px-3 py-2.5 text-sm font-medium text-yard-navy focus:border-yard-cobalt focus:outline-none"
                >
                  {ALL_SIZE_OPTIONS.map((opt) => (
                    <option key={opt.id} value={opt.id}>
                      {opt.name} ({formatNaira(opt.price)})
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => {
                    const isRing = quickAddId.startsWith('ring');
                    onAddItem(quickAddId, isRing ? 5 : 250);
                    setErrors((prev) => ({ ...prev, items: undefined }));
                    setQuotePrepared(false);
                  }}
                  className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xs border border-yard-navy px-4 py-2.5 text-xs font-semibold text-yard-navy transition-colors hover:bg-yard-navy hover:text-white"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  Add to Order
                </button>
              </div>
            </div>

            {/* Dispatch & Contact Details */}
            <div className="space-y-4 border-t border-yard-rule pt-6">
              <h2 className="font-display text-xl font-bold text-yard-navy">
                Delivery &amp; Contact Details
              </h2>

              <div className="grid gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => {
                    setFulfillment('delivery');
                    setQuotePrepared(false);
                  }}
                  className={`border px-4 py-3 text-left text-sm font-semibold transition-colors ${
                    fulfillment === 'delivery'
                      ? 'border-yard-cobalt bg-yard-stone text-yard-navy ring-1 ring-yard-cobalt'
                      : 'border-yard-rule bg-yard-paper text-yard-muted hover:border-yard-steel'
                  }`}
                >
                  Deliver to my site
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setFulfillment('pickup');
                    setErrors((prev) => ({ ...prev, location: undefined }));
                    setQuotePrepared(false);
                  }}
                  className={`border px-4 py-3 text-left text-sm font-semibold transition-colors ${
                    fulfillment === 'pickup'
                      ? 'border-yard-cobalt bg-yard-stone text-yard-navy ring-1 ring-yard-cobalt'
                      : 'border-yard-rule bg-yard-paper text-yard-muted hover:border-yard-steel'
                  }`}
                >
                  Self pickup at Elesekan yard
                </button>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="q-name" className="block text-xs font-semibold text-yard-navy">
                    Your name
                  </label>
                  <input
                    id="q-name"
                    type="text"
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      setErrors((prev) => ({ ...prev, name: undefined }));
                      setQuotePrepared(false);
                    }}
                    placeholder="Full name"
                    className="mt-1.5 w-full rounded-xs border border-yard-rule px-3.5 py-2.5 text-sm text-yard-navy focus:border-yard-cobalt focus:outline-none"
                  />
                  {errors.name && (
                    <p className="mt-1.5 text-xs font-medium text-red-700">{errors.name}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="q-phone" className="block text-xs font-semibold text-yard-navy">
                    Phone number
                  </label>
                  <input
                    id="q-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => {
                      setPhone(e.target.value);
                      setErrors((prev) => ({ ...prev, phone: undefined }));
                      setQuotePrepared(false);
                    }}
                    placeholder="0803 000 0000"
                    className="mt-1.5 w-full rounded-xs border border-yard-rule px-3.5 py-2.5 font-mono text-sm text-yard-navy focus:border-yard-cobalt focus:outline-none"
                  />
                  {errors.phone && (
                    <p className="mt-1.5 text-xs font-medium text-red-700">{errors.phone}</p>
                  )}
                </div>
              </div>

              {fulfillment === 'delivery' && (
                <div>
                  <label htmlFor="q-loc" className="block text-xs font-semibold text-yard-navy">
                    Site delivery location
                  </label>
                  <input
                    id="q-loc"
                    type="text"
                    value={location}
                    onChange={(e) => {
                      setLocation(e.target.value);
                      setErrors((prev) => ({ ...prev, location: undefined }));
                      setQuotePrepared(false);
                    }}
                    placeholder="e.g. Awoyaya, Sangotedo, Lakowe, Bogije"
                    className="mt-1.5 w-full rounded-xs border border-yard-rule px-3.5 py-2.5 text-sm text-yard-navy focus:border-yard-cobalt focus:outline-none"
                  />
                  {errors.location && (
                    <p className="mt-1.5 text-xs font-medium text-red-700">{errors.location}</p>
                  )}
                </div>
              )}
            </div>

            <button
              type="submit"
              className="w-full rounded-xs bg-yard-cobalt px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-yard-navy"
            >
              Prepare Quote for WhatsApp
            </button>
          </form>

          {/* Right Column: Live Dispatch Ledger */}
          <aside className="border border-yard-rule bg-yard-paper lg:col-span-5">
            <div className="bg-yard-navy px-6 py-5 text-white">
              <div className="text-xs text-slate-300">Estimated Yard Summary</div>
              <div className="mt-1 font-display text-3xl font-bold tabular-nums text-white">
                {formatNaira(grandTotal)}
              </div>
            </div>

            <div className="divide-y divide-yard-rule px-6 text-sm">
              {enrichedItems.map((line) => (
                <div key={line.sizeId} className="flex justify-between gap-4 py-3.5">
                  <div>
                    <div className="font-semibold text-yard-navy">{line.size.name}</div>
                    <div className="font-mono text-xs text-yard-muted">
                      {line.quantity.toLocaleString('en-NG')} {line.spec.unit} ×{' '}
                      {formatNaira(line.size.price)}
                    </div>
                  </div>
                  <div className="font-mono font-semibold tabular-nums text-yard-navy">
                    {formatNaira(line.lineTotal)}
                  </div>
                </div>
              ))}
            </div>

            <div className="border-t border-yard-rule bg-yard-stone px-6 py-4 text-xs leading-relaxed text-yard-muted">
              Haulage is quoted separately based on tipper distance from Elesekan and road access
              into your estate or site.
            </div>

            {quotePrepared ? (
              <div className="border-t border-yard-cobalt p-6">
                <div className="flex items-start gap-2 text-xs font-semibold text-yard-cobalt">
                  <Check className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>
                    Order summary ready.
                    <br />
                    Open WhatsApp to send.
                  </span>
                </div>
                <div className="mt-4 flex flex-col gap-2.5">
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xs bg-yard-cobalt px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-yard-navy"
                  >
                    Open WhatsApp with Quote
                    <ExternalLink className="h-4 w-4" aria-hidden="true" />
                  </a>
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xs border border-yard-rule bg-yard-stone px-4 py-2.5 text-xs font-semibold text-yard-navy transition-colors hover:border-yard-steel"
                  >
                    {copied ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-yard-cobalt" aria-hidden="true" />
                        Copied summary text
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                        Copy quote text
                      </>
                    )}
                  </button>
                </div>
              </div>
            ) : (
              <div className="border-t border-yard-rule p-6">
                <a
                  href={`tel:${HOTLINE_TEL}`}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xs border border-yard-navy px-4 py-3 text-sm font-semibold text-yard-navy transition-colors hover:bg-yard-navy hover:text-white"
                >
                  <Phone className="h-4 w-4" aria-hidden="true" />
                  Or Call Hotline ({HOTLINE_DISPLAY})
                </a>
              </div>
            )}
          </aside>
        </div>
      </section>
    </main>
  );
}
