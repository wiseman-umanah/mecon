export type Category = {
  id: string;
  label: string;
  icon: string;
};

export type Mechanic = {
  id: string;
  name: string;
  shop: string;
  rating: number;
  jobs: number;
  dist: string;
  eta: number;
  verified: boolean;
  cats: string[];
  price: number;
  color: string;
  lat: number;
  lng: number;
};

export type Vehicle = {
  id: string;
  make: string;
  model: string;
  year: number;
  plate: string;
  color: string;
  isDefault: boolean;
};

export type HistoryItem = {
  id: string;
  issue: string;
  mech: string;
  date: string;
  amount: number;
  status: 'completed' | 'cancelled';
  rated: number;
};

export type EstimateItem = {
  label: string;
  amount: number;
};

export const CATEGORIES: Category[] = [
  { id: 'flat',    label: 'Flat Tyre',      icon: 'radio-button-on-outline' },
  { id: 'battery', label: 'Battery / Jump',  icon: 'battery-half-outline' },
  { id: 'engine',  label: "Won't Start",     icon: 'cog-outline' },
  { id: 'heat',    label: 'Overheating',     icon: 'thermometer-outline' },
  { id: 'brake',   label: 'Brakes',          icon: 'disc-outline' },
  { id: 'fuel',    label: 'Fuel Delivery',   icon: 'water-outline' },
  { id: 'tow',     label: 'Towing',          icon: 'car-sport-outline' },
  { id: 'diag',    label: 'Diagnostic',      icon: 'search-outline' },
  { id: 'other',   label: 'Other',           icon: 'construct-outline' },
];

export const CAT_MAP: Record<string, Category> = Object.fromEntries(
  CATEGORIES.map(c => [c.id, c])
);

export const MECHANICS: Mechanic[] = [
  { id: 'm1', name: 'Emeka Okafor',  shop: 'Emeka AutoFix',   rating: 4.9, jobs: 412, dist: '1.2 km', eta: 6,  verified: true,  cats: ['engine','battery','diag'], price: 4500, color: '#0b95e8', lat: 6.601, lng: 3.352 },
  { id: 'm2', name: 'Bola Adeyemi',  shop: 'Speedy Roadside', rating: 4.8, jobs: 287, dist: '1.8 km', eta: 9,  verified: true,  cats: ['flat','brake','tow'],      price: 3800, color: '#0e1726', lat: 6.588, lng: 3.341 },
  { id: 'm3', name: 'Tunde Bello',   shop: 'Bello Motors',    rating: 4.7, jobs: 198, dist: '2.4 km', eta: 12, verified: true,  cats: ['engine','heat','fuel'],    price: 5000, color: '#1fa7f0', lat: 6.615, lng: 3.345 },
  { id: 'm4', name: 'Chidi Nwosu',   shop: 'QuickGrip Auto',  rating: 4.6, jobs: 156, dist: '3.0 km', eta: 15, verified: false, cats: ['flat','battery','diag'],   price: 3500, color: '#5a6b7b', lat: 6.582, lng: 3.362 },
];

export const MECH_MAP: Record<string, Mechanic> = Object.fromEntries(
  MECHANICS.map(m => [m.id, m])
);

export const VEHICLES: Vehicle[] = [
  { id: 'v1', make: 'Toyota', model: 'Corolla', year: 2014, plate: 'LSR-238-KJA', color: 'Silver', isDefault: true },
  { id: 'v2', make: 'Honda',  model: 'Accord',  year: 2011, plate: 'ABC-901-LND', color: 'Black',  isDefault: false },
  { id: 'v3', make: 'Lexus',  model: 'RX 350',  year: 2016, plate: 'GGE-447-FST', color: 'White',  isDefault: false },
];

export const HISTORY: HistoryItem[] = [
  { id: 'h1', issue: 'flat',    mech: 'm2', date: '12 May 2026', amount: 4200,  status: 'completed', rated: 5 },
  { id: 'h2', issue: 'battery', mech: 'm1', date: '28 Apr 2026', amount: 6500,  status: 'completed', rated: 5 },
  { id: 'h3', issue: 'engine',  mech: 'm3', date: '03 Apr 2026', amount: 12000, status: 'completed', rated: 4 },
  { id: 'h4', issue: 'fuel',    mech: 'm2', date: '19 Mar 2026', amount: 3000,  status: 'cancelled', rated: 0 },
];

export const ESTIMATE_ITEMS: EstimateItem[] = [
  { label: 'Call-out & diagnostics', amount: 2500 },
  { label: 'New battery (70Ah)',      amount: 28000 },
  { label: 'Terminal cleaning',       amount: 1500 },
  { label: 'Labour',                  amount: 3000 },
];

export const SERVICE_FEE = 500;

export const STAGES = ['Pending', 'Assigned', 'En Route', 'Arrived', 'In Progress', 'Completed'] as const;
export const STAGE_SUB: Record<number, string> = {
  0: 'Finding a nearby mechanic…',
  1: 'Mechanic accepted your request',
  2: 'On the way to your location',
  3: 'Mechanic has arrived',
  4: 'Working on your vehicle',
  5: 'Job complete',
};

export const MOCK_USER = {
  name: 'Adaeze Obi',
  phone: '+234 801 234 5678',
  email: 'adaeze.obi@email.com',
  since: 'Jan 2025',
};

export type MechReview = {
  id: string;
  user: string;
  userColor: string;
  stars: number;
  text: string;
  date: string;
};

export const MECH_REVIEWS: Record<string, MechReview[]> = {
  m1: [
    { id: 'r1', user: 'Adaeze O.',  userColor: '#0e1726', stars: 5, text: 'Fixed my battery in 15 minutes. Very professional and explained everything clearly.', date: '2 days ago' },
    { id: 'r2', user: 'Kunle B.',   userColor: '#1fa7f0', stars: 5, text: 'Emeka is the best! Arrived in 7 minutes and had my car running in no time.', date: '1 week ago' },
    { id: 'r3', user: 'Ngozi P.',   userColor: '#e0a32a', stars: 4, text: 'Great service overall. Honest about the pricing upfront.', date: '2 weeks ago' },
  ],
  m2: [
    { id: 'r4', user: 'Segun L.',   userColor: '#27ae60', stars: 5, text: 'Changed my tyre in record time. Will definitely call Bola again!', date: '3 days ago' },
    { id: 'r5', user: 'Fatima K.',  userColor: '#e0611c', stars: 4, text: 'Very good mechanic. Was a bit late but communicated throughout.', date: '1 week ago' },
  ],
  m3: [
    { id: 'r6', user: 'Emeka S.',   userColor: '#8e44ad', stars: 5, text: 'Diagnosed my overheating issue quickly. Very knowledgeable.', date: '5 days ago' },
    { id: 'r7', user: 'Aisha M.',   userColor: '#c0392b', stars: 3, text: 'Good work but took longer than estimated. Still solved the problem.', date: '2 weeks ago' },
  ],
  m4: [
    { id: 'r8', user: 'James O.',   userColor: '#2c3e50', stars: 4, text: 'Decent service. Friendly and reasonably priced.', date: '1 week ago' },
  ],
};

export const naira = (n: number) => '₦' + n.toLocaleString('en-NG');
