import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import type { ViewName } from '../data/catalog';

interface HeaderProps {
  activeView: ViewName;
  quoteItemCount: number;
  onNavigate: (view: ViewName, scrollId?: string) => void;
}

export function Header({ activeView, quoteItemCount, onNavigate }: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNav = (view: ViewName, scrollId?: string) => {
    setMobileOpen(false);
    onNavigate(view, scrollId);
  };

  return (
    <header className="sticky top-0 z-50 border-b border-yard-rule bg-yard-paper/95 backdrop-blur-xs">
      <div className="mx-auto flex h-[68px] max-w-6xl items-center justify-between gap-8 px-6">
        {/* Zone 1: Crafted Capstone Block Industry Wordmark */}
        <button
          type="button"
          onClick={() => handleNav('home')}
          className="group flex shrink-0 items-center gap-3 whitespace-nowrap text-left"
        >
          <svg
            width="28"
            height="24"
            viewBox="0 0 28 24"
            fill="none"
            aria-hidden="true"
            className="shrink-0"
          >
            <rect x="1" y="13" width="12" height="9" rx="1" fill="#E5E1D8" stroke="#0A1C2E" strokeWidth="1.5" />
            <rect x="15" y="13" width="12" height="9" rx="1" fill="#E5E1D8" stroke="#0A1C2E" strokeWidth="1.5" />
            <rect
              x="7"
              y="2"
              width="14"
              height="9"
              rx="1"
              fill="#144B8A"
              stroke="#0A1C2E"
              strokeWidth="1.5"
              className="transition-transform duration-200 group-hover:-translate-y-0.5"
            />
          </svg>
          <span className="font-display text-lg tracking-tight text-yard-navy">
            <span className="font-extrabold">Capstone</span>{' '}
            <span className="font-medium text-yard-steel transition-colors group-hover:text-yard-navy">
              Block Industry
            </span>
          </span>
        </button>

        {/* Zone 2: Clean single-line navigation links */}
        <nav className="hidden items-center gap-8 md:flex" aria-label="Primary navigation">
          <button
            type="button"
            onClick={() => handleNav('products')}
            className={`shrink-0 whitespace-nowrap border-b-2 py-1 text-sm font-medium transition-colors ${
              activeView === 'products'
                ? 'border-yard-cobalt text-yard-navy'
                : 'border-transparent text-yard-muted hover:border-yard-rule hover:text-yard-navy'
            }`}
          >
            Products
          </button>
          <button
            type="button"
            onClick={() => handleNav('calculator')}
            className={`shrink-0 whitespace-nowrap border-b-2 py-1 text-sm font-medium transition-colors ${
              activeView === 'calculator'
                ? 'border-yard-cobalt text-yard-navy'
                : 'border-transparent text-yard-muted hover:border-yard-rule hover:text-yard-navy'
            }`}
          >
            Block Calculator
          </button>
        </nav>

        {/* Zone 3: Single primary CTA */}
        <div className="flex shrink-0 items-center gap-3">
          <button
            type="button"
            onClick={() => handleNav('quote')}
            className="hidden shrink-0 whitespace-nowrap rounded-md bg-yard-cobalt px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-yard-navy md:inline-block"
          >
            {quoteItemCount > 0 ? `Request Quote (${quoteItemCount})` : 'Request Quote'}
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-11 w-11 items-center justify-center rounded-md border border-yard-rule text-yard-navy md:hidden"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-yard-rule bg-yard-paper px-6 py-4 md:hidden">
          <nav className="flex flex-col divide-y divide-yard-rule" aria-label="Mobile navigation">
            <button
              type="button"
              onClick={() => handleNav('products')}
              className="py-3 text-left text-sm font-semibold text-yard-navy"
            >
              Products
            </button>
            <button
              type="button"
              onClick={() => handleNav('calculator')}
              className="py-3 text-left text-sm font-semibold text-yard-navy"
            >
              Block Calculator
            </button>
            <div className="pt-4">
              <button
                type="button"
                onClick={() => handleNav('quote')}
                className="w-full rounded-md bg-yard-cobalt px-4 py-3 text-center text-sm font-semibold text-white transition-colors hover:bg-yard-navy"
              >
                {quoteItemCount > 0 ? `Request Quote (${quoteItemCount})` : 'Request Quote'}
              </button>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
