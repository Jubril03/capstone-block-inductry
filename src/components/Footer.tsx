import {
  HOTLINE_DISPLAY,
  HOTLINE_TEL,
  WHATSAPP_DISPLAY,
  WHATSAPP_NUMBER,
  YARD_ADDRESS,
  type ViewName,
} from '../data/catalog';

interface FooterProps {
  onNavigate: (view: ViewName, scrollId?: string) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  const year = new Date().getFullYear();

  return (
    <footer className="concrete-grain-dark bg-yard-navy py-14 text-slate-300">
      <div className="mx-auto max-w-6xl px-6">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <div className="font-display text-lg font-bold text-white">
              Capstone Block Industry
            </div>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-slate-300">
              Solid blocks, hollow blocks and steel reinforced well rings cast on our yard in
              Elesekan, Ibeju-Lekki.
              <br />
              Over 20 years supplying sites across Lagos.
            </p>
          </div>

          <div className="md:col-span-2">
            <h4 className="font-display text-xs font-semibold tracking-wide text-white">
              Products
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('products')}
                  className="text-left transition-colors hover:text-white"
                >
                  Solid Blocks
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('products')}
                  className="text-left transition-colors hover:text-white"
                >
                  Hollow Blocks
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('home', 'rings')}
                  className="text-left transition-colors hover:text-white"
                >
                  Well Rings
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('calculator')}
                  className="text-left transition-colors hover:text-white"
                >
                  Block Calculator
                </button>
              </li>
            </ul>
          </div>

          <div className="md:col-span-2">
            <h4 className="font-display text-xs font-semibold tracking-wide text-white">
              Company
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('home', 'trustees')}
                  className="text-left transition-colors hover:text-white"
                >
                  Board of Trustees
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('home', 'reviews')}
                  className="text-left transition-colors hover:text-white"
                >
                  Site Reviews
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('home', 'locate')}
                  className="text-left transition-colors hover:text-white"
                >
                  Visit the Yard
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('quote')}
                  className="text-left transition-colors hover:text-white"
                >
                  Request a Quote
                </button>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3">
            <h4 className="font-display text-xs font-semibold tracking-wide text-white">
              Visit
            </h4>
            <address className="mt-4 space-y-2 text-sm not-italic leading-relaxed">
              <div>{YARD_ADDRESS}</div>
              <div className="pt-1">
                WhatsApp:{' '}
                <a
                  href={`https://wa.me/${WHATSAPP_NUMBER}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-mono text-xs text-white underline-offset-4 hover:underline"
                >
                  {WHATSAPP_DISPLAY}
                </a>
              </div>
              <div>
                Hotline:{' '}
                <a
                  href={`tel:${HOTLINE_TEL}`}
                  className="font-mono text-xs text-white underline-offset-4 hover:underline"
                >
                  {HOTLINE_DISPLAY}
                </a>
              </div>
              <div className="text-xs text-slate-400">Mon – Sat, 7am – 6pm</div>
            </address>
          </div>
        </div>

        <div className="mt-12 flex flex-col justify-between gap-3 border-t border-white/10 pt-6 text-xs text-slate-400 sm:flex-row">
          <span>&copy; {year} Capstone Block Industry. All rights reserved.</span>
          <span>{YARD_ADDRESS}</span>
        </div>
      </div>
    </footer>
  );
}
