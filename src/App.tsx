import { useEffect, useState } from 'react';
import { CalculatorView } from './components/CalculatorView';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { HomeView } from './components/HomeView';
import { ProductsView } from './components/ProductsView';
import { QuoteView } from './components/QuoteView';
import type { QuoteItem, ViewName } from './data/catalog';

const STORAGE_KEY = 'capstone_yard_quote_v1';

const DEFAULT_ITEMS: QuoteItem[] = [{ sizeId: 'solid9', quantity: 500 }];

function readHashView(): ViewName {
  const hash = window.location.hash.replace(/^#\/?/, '').split('#')[0];
  if (hash === 'products' || hash === 'calculator' || hash === 'quote') {
    return hash;
  }
  return 'home';
}

function loadSavedItems(): QuoteItem[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_ITEMS;
    const parsed = JSON.parse(raw) as unknown;
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed.filter(
        (item): item is QuoteItem =>
          typeof item === 'object' &&
          item !== null &&
          typeof (item as QuoteItem).sizeId === 'string' &&
          typeof (item as QuoteItem).quantity === 'number'
      );
    }
  } catch {
    // Fallback cleanly if storage is unavailable
  }
  return DEFAULT_ITEMS;
}

export default function App() {
  const [activeView, setActiveView] = useState<ViewName>(() => readHashView());
  const [quoteItems, setQuoteItems] = useState<QuoteItem[]>(() => loadSavedItems());

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(quoteItems));
    } catch {
      // Ignore storage quota errors
    }
  }, [quoteItems]);

  useEffect(() => {
    const syncViewFromUrl = () => {
      setActiveView(readHashView());
    };
    window.addEventListener('hashchange', syncViewFromUrl);
    window.addEventListener('popstate', syncViewFromUrl);
    return () => {
      window.removeEventListener('hashchange', syncViewFromUrl);
      window.removeEventListener('popstate', syncViewFromUrl);
    };
  }, []);

  const handleNavigate = (view: ViewName, scrollId?: string) => {
    const nextHash = view === 'home' ? '#/' : `#/${view}`;
    if (window.location.hash !== nextHash) {
      window.history.pushState(null, '', nextHash);
    }
    setActiveView(view);

    if (scrollId) {
      requestAnimationFrame(() => {
        const target = document.getElementById(scrollId);
        if (target) {
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    } else {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  };

  const addOrIncrementItem = (sizeId: string, quantity: number) => {
    setQuoteItems((prev) => {
      const existing = prev.find((item) => item.sizeId === sizeId);
      if (existing) {
        return prev.map((item) =>
          item.sizeId === sizeId ? { ...item, quantity: item.quantity + quantity } : item
        );
      }
      return [...prev, { sizeId, quantity }];
    });
  };

  const handleAddAndOpenQuote = (sizeId: string, quantity: number) => {
    setQuoteItems((prev) => {
      const existing = prev.find((item) => item.sizeId === sizeId);
      if (existing) {
        return prev.map((item) =>
          item.sizeId === sizeId ? { ...item, quantity } : item
        );
      }
      return [...prev, { sizeId, quantity }];
    });
    handleNavigate('quote');
  };

  const handleUpdateQty = (sizeId: string, quantity: number) => {
    setQuoteItems((prev) =>
      prev.map((item) => (item.sizeId === sizeId ? { ...item, quantity } : item))
    );
  };

  const handleRemoveItem = (sizeId: string) => {
    setQuoteItems((prev) => prev.filter((item) => item.sizeId !== sizeId));
  };

  return (
    <div className="flex min-h-screen flex-col bg-yard-stone text-yard-ink">
      <Header
        activeView={activeView}
        quoteItemCount={quoteItems.length}
        onNavigate={handleNavigate}
      />

      <div className="flex-1">
        {activeView === 'home' && (
          <HomeView onNavigate={handleNavigate} onAddToQuote={handleAddAndOpenQuote} />
        )}
        {activeView === 'products' && (
          <ProductsView onNavigate={handleNavigate} onAddToQuote={handleAddAndOpenQuote} />
        )}
        {activeView === 'calculator' && (
          <CalculatorView onNavigate={handleNavigate} onAddToQuote={handleAddAndOpenQuote} />
        )}
        {activeView === 'quote' && (
          <QuoteView
            items={quoteItems}
            onUpdateQty={handleUpdateQty}
            onAddItem={addOrIncrementItem}
            onRemoveItem={handleRemoveItem}
            onNavigate={handleNavigate}
          />
        )}
      </div>

      <Footer onNavigate={handleNavigate} />
    </div>
  );
}
