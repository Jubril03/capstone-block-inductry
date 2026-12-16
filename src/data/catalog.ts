export type ProductCategory = 'solid' | 'hollow' | 'ring';

export type ViewName = 'home' | 'products' | 'calculator' | 'quote';

export interface ProductSize {
  id: string;
  name: string;
  shortLabel: string;
  price: number;
  dimensions: string;
  thickness: string;
  cureDays: number;
  application: string;
  truckCapacity: number;
  truckNote: string;
}

export interface ProductSpec {
  id: ProductCategory;
  label: string;
  unit: 'pieces' | 'rings';
  summary: string;
  mixSpec: string;
  sizes: ProductSize[];
}

export interface QuoteItem {
  sizeId: string;
  quantity: number;
}

export const WHATSAPP_NUMBER = '2348155379789';
export const WHATSAPP_DISPLAY = '+234 815 537 9789';
export const HOTLINE_TEL = '+23470353677095';
export const HOTLINE_DISPLAY = '+234 703 536 77095';
export const YARD_ADDRESS = 'Elesekan, Ibeju-Lekki, Lagos, Nigeria';
export const DIRECTIONS_URL =
  'https://www.google.com/maps/dir/?api=1&destination=Elesekan%2C%20Ibeju-Lekki%2C%20Lagos%2C%20Nigeria';
export const EMBED_MAP_URL =
  'https://www.google.com/maps?q=Elesekan%2C%20Ibeju-Lekki%2C%20Lagos%2C%20Nigeria&output=embed';

export const CATALOG: Record<ProductCategory, ProductSpec> = {
  solid: {
    id: 'solid',
    label: 'Solid Blocks',
    unit: 'pieces',
    summary:
      'Cast dense on vibrating tables for foundations, soakaway walls and heavy boundary fences.',
    mixSpec: 'Washed sharp sand · Grade 42.5N cement · 7 day yard cure',
    sizes: [
      {
        id: 'solid6',
        name: '6 inch Solid',
        shortLabel: '6 inch',
        price: 850,
        dimensions: '450 × 150 × 225 mm',
        thickness: '150 mm full solid',
        cureDays: 7,
        application: 'Internal load bearing walls, fence courses and residential substructures.',
        truckCapacity: 650,
        truckNote: 'Standard tipper carries 600 to 700 pieces per trip.',
      },
      {
        id: 'solid9',
        name: '9 inch Solid',
        shortLabel: '9 inch',
        price: 1050,
        dimensions: '450 × 225 × 225 mm',
        thickness: '225 mm full solid',
        cureDays: 7,
        application: 'Heavy foundations, retaining courses and tall perimeter boundary walls.',
        truckCapacity: 500,
        truckNote: 'Standard tipper carries 450 to 550 pieces per trip.',
      },
    ],
  },
  hollow: {
    id: 'hollow',
    label: 'Hollow Blocks',
    unit: 'pieces',
    summary:
      'Lighter on upper slabs and lighter on your budget, with clean mortar beds and uniform shell walls.',
    mixSpec: 'Washed sharp sand · Twin cavity moulds · 7 day yard cure',
    sizes: [
      {
        id: 'hollow6',
        name: '6 inch Hollow',
        shortLabel: '6 inch',
        price: 650,
        dimensions: '450 × 150 × 225 mm',
        thickness: '150 mm twin core',
        cureDays: 7,
        application: 'Room partitions, upper floor framing and non load bearing infill.',
        truckCapacity: 750,
        truckNote: 'Standard tipper carries 700 to 850 pieces per trip.',
      },
      {
        id: 'hollow9',
        name: '9 inch Hollow',
        shortLabel: '9 inch',
        price: 800,
        dimensions: '450 × 225 × 225 mm',
        thickness: '225 mm twin core',
        cureDays: 7,
        application: 'External building envelopes, multi storey masonry and site fence walls.',
        truckCapacity: 550,
        truckNote: 'Standard tipper carries 500 to 600 pieces per trip.',
      },
    ],
  },
  ring: {
    id: 'ring',
    label: 'Well Rings',
    unit: 'rings',
    summary:
      'Steel reinforced concrete cylinders with an interlocking seat lip so stacked columns stay plumb underground.',
    mixSpec: 'Welded rebar cage · Interlocking collar · 7 day yard cure',
    sizes: [
      {
        id: 'ringstd',
        name: 'Standard Well Ring',
        shortLabel: 'Standard',
        price: 35250,
        dimensions: 'Ø 900 mm bore × 900 mm H',
        thickness: '75 mm reinforced wall',
        cureDays: 7,
        application: 'Hand dug water wells, residential soakaways and surface drainage shafts.',
        truckCapacity: 10,
        truckNote: 'Flatbed or HIAB truck recommended, loaded directly at Elesekan yard.',
      },
      {
        id: 'ringreinf',
        name: 'Reinforced Well Ring',
        shortLabel: 'Reinforced',
        price: 42500,
        dimensions: 'Ø 900 mm bore × 900 mm H',
        thickness: '90 mm heavy rebar wall',
        cureDays: 7,
        application: 'Deep septic pits, high water table soil and commercial drainage shafts.',
        truckCapacity: 8,
        truckNote: 'Flatbed or HIAB truck recommended, loaded directly at Elesekan yard.',
      },
    ],
  },
};

export const YARD_METRICS = [
  { value: '20+', label: 'Years on the Elesekan yard' },
  { value: '2,000+', label: 'Sites supplied across Lagos' },
  { value: '1M+', label: 'Blocks & rings cast to date' },
  { value: '7 days', label: 'Minimum cure before dispatch' },
];

export const PROCESS_STEPS = [
  {
    step: '01',
    title: 'You call or send your bill',
    detail:
      'Send your block size, quantity and plot area via WhatsApp or our hotline for same day pricing.',
  },
  {
    step: '02',
    title: 'We cast on the yard',
    detail:
      'Batched and vibrated from washed river sand and full bag cement, never unwashed quarry dust.',
  },
  {
    step: '03',
    title: 'Seven day wet cure',
    detail:
      'Every batch sits in dated yard rows and is watered for at least 7 days before loading.',
  },
  {
    step: '04',
    title: 'Delivered to your plot',
    detail:
      'Tippers and flatbeds dispatch daily across Ibeju-Lekki, Awoyaya, Sangotedo and the Lekki corridor.',
  },
];

export const SITE_REVIEWS = [
  {
    lines: [
      'Ordered 9 inch blocks for a fence wall and they came out uniform, no crumbling edges like some other yards nearby.',
    ],
    author: 'Tunde A.',
    role: 'Site owner',
    location: 'Awoyaya',
  },
  {
    lines: [
      'The well rings sat perfectly without shifting.',
      'Saved us a week of extra labour compared to our last supplier.',
    ],
    author: 'Engr. Bassey O.',
    role: 'Civil contractor',
    location: 'Lekki',
  },
  {
    lines: [
      'Delivery was on time and the driver called ahead.',
      'Small thing, but it matters when you are managing a busy site.',
    ],
    author: 'Mrs. Folashade K.',
    role: 'Property developer',
    location: 'Ibeju-Lekki',
  },
];

export const TRUSTEES = [
  {
    name: 'Ibeju Royal Palace',
    role: 'Traditional stool of the Elesekan land',
  },
  {
    name: 'Ibeju-Lekki Local Government Secretariat',
    role: 'Local government oversight',
  },
  {
    name: 'Adron Homes',
    role: 'Estate development partner',
  },
];

export const PLOT_PRESETS = [
  { id: 'half', label: 'Half Plot (30 × 120 ft)', perimeterFt: 300 },
  { id: 'full', label: 'Full Plot (60 × 120 ft)', perimeterFt: 360 },
  { id: 'double', label: 'Two Plots (120 × 120 ft)', perimeterFt: 480 },
];

export function formatNaira(amount: number): string {
  return '\u20A6' + amount.toLocaleString('en-NG');
}

export function findSizeById(sizeId: string): {
  category: ProductCategory;
  spec: ProductSpec;
  size: ProductSize;
} {
  for (const catKey of Object.keys(CATALOG) as ProductCategory[]) {
    const spec = CATALOG[catKey];
    const match = spec.sizes.find((s) => s.id === sizeId);
    if (match) {
      return { category: catKey, spec, size: match };
    }
  }
  const fallback = CATALOG.solid;
  return { category: 'solid', spec: fallback, size: fallback.sizes[0] };
}
