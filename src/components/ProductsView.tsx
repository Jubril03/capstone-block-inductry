import { ArrowLeft, Plus } from 'lucide-react';
import {
  CATALOG,
  formatNaira,
  type ProductCategory,
  type ViewName,
} from '../data/catalog';
import { ProductDiagram } from './BlockDiagrams';

interface ProductsViewProps {
  onNavigate: (view: ViewName, scrollId?: string) => void;
  onAddToQuote: (sizeId: string, quantity: number) => void;
}

const CATEGORIES: ProductCategory[] = ['solid', 'hollow', 'ring'];

export function ProductsView({ onNavigate, onAddToQuote }: ProductsViewProps) {
  return (
    <main className="concrete-grain bg-yard-stone">
      <section className="border-b border-yard-rule bg-yard-paper py-12 lg:py-16">
        <div className="mx-auto max-w-6xl px-6">
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-yard-cobalt hover:text-yard-navy"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Back to yard overview
          </button>

          <div className="mt-5 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div>
              <p className="text-sm font-medium text-yard-steel">
                Elesekan Yard Rate Schedule
              </p>
              <h1 className="mt-1 font-display text-3xl font-bold text-yard-navy sm:text-5xl">
                Products
              </h1>
            </div>
            <p className="max-w-md text-sm leading-relaxed text-yard-muted">
              Unit prices below are per piece or per ring at our Elesekan yard.
              <br />
              Bulk orders and tipper haulage along the Lekki corridor are confirmed on request.
            </p>
          </div>
        </div>
      </section>

      <section className="py-12 lg:py-16">
        <div className="mx-auto max-w-6xl space-y-10 px-6">
          {CATEGORIES.map((catKey) => {
            const product = CATALOG[catKey];
            const defaultQty = catKey === 'ring' ? 6 : 500;
            return (
              <section
                key={product.id}
                className="border border-yard-rule bg-yard-paper"
                aria-labelledby={`cat-${product.id}`}
              >
                <div className="grid items-center border-b border-yard-rule lg:grid-cols-12">
                  <div className="p-6 lg:col-span-8 lg:p-8">
                    <h2
                      id={`cat-${product.id}`}
                      className="font-display text-2xl font-bold text-yard-navy sm:text-3xl"
                    >
                      {product.label}
                    </h2>
                    <p className="mt-2 max-w-2xl text-sm leading-relaxed text-yard-muted sm:text-base">
                      {product.summary}
                    </p>
                    <p className="mt-3 font-mono text-xs text-yard-steel">{product.mixSpec}</p>
                  </div>

                  <div className="flex items-center justify-center border-t border-yard-rule bg-yard-stone/60 p-6 lg:col-span-4 lg:border-l lg:border-t-0">
                    <ProductDiagram category={product.id} className="h-36 w-full max-w-[260px]" />
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-left text-sm">
                    <thead>
                      <tr className="border-b border-yard-rule bg-yard-stone text-xs font-semibold text-yard-steel">
                        <th className="px-6 py-3.5">Size</th>
                        <th className="px-6 py-3.5">Dimensions</th>
                        <th className="px-6 py-3.5">Where Builders Use It</th>
                        <th className="px-6 py-3.5 text-right">Yard Price</th>
                        <th className="px-6 py-3.5 text-right">Quote</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-yard-rule">
                      {product.sizes.map((size) => (
                        <tr key={size.id} className="hover:bg-yard-stone/40">
                          <td className="px-6 py-5 font-semibold text-yard-navy">
                            {size.name}
                            <div className="font-mono text-xs font-normal text-yard-muted">
                              {size.thickness}
                            </div>
                          </td>
                          <td className="whitespace-nowrap px-6 py-5 font-mono text-xs text-yard-ink">
                            {size.dimensions}
                          </td>
                          <td className="max-w-sm px-6 py-5 text-xs leading-relaxed text-yard-muted">
                            {size.application}
                            <div className="mt-1 font-mono text-[11px] text-yard-steel">
                              {size.truckNote}
                            </div>
                          </td>
                          <td className="whitespace-nowrap px-6 py-5 text-right font-mono text-lg font-semibold tabular-nums text-yard-navy">
                            {formatNaira(size.price)}
                            <div className="text-[11px] font-normal text-yard-muted">
                              per {product.unit === 'rings' ? 'ring' : 'piece'}
                            </div>
                          </td>
                          <td className="whitespace-nowrap px-6 py-5 text-right">
                            <button
                              type="button"
                              onClick={() => onAddToQuote(size.id, defaultQty)}
                              className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xs bg-yard-cobalt px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-yard-navy"
                            >
                              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                              Add {defaultQty} to Quote
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            );
          })}

          <p className="text-center text-xs text-yard-muted">
            Prices are current at the time of quoting and may move with cement and sharp sand
            costs.
            <br />
            Your final written total is always confirmed before delivery.
          </p>
        </div>
      </section>
    </main>
  );
}
