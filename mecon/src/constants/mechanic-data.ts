import { naira } from './data';

export type MechRequest = {
  id: string;
  customer: string;
  customerRating: number;
  customerTrips: number;
  issue: string;
  note: string;
  vehicle: { make: string; model: string; year: number; plate: string; color: string };
  dist: string;
  driveMinutes: number;
  address: string;
  payout: number;
  customerColor: string;
};

export type QuoteItem = { id: string; label: string; amount: number };

export type Quote = { total: number; fee: number; payout: number };

export const PLATFORM_FEE = 0.12;

export const ME = {
  name: 'Emeka Okafor',
  shop: 'Emeka AutoFix',
  phone: '+234 803 555 0142',
  rating: 4.9,
  jobs: 412,
  acceptance: 94,
  verified: true,
  since: 'Mar 2024',
  color: '#0b95e8',
  cats: ['engine', 'battery', 'diag', 'brake'],
  service: 'Ikeja & Maryland, Lagos',
  radius: 6,
  wallet: 184500,
  pending: 35500,
};

export const TODAY = { earnings: 28700, jobs: 3, hours: 5.5 };

export const INCOMING_REQUEST: MechRequest = {
  id: 'req1',
  customer: 'Adaeze Obi',
  customerRating: 4.9,
  customerTrips: 12,
  issue: 'battery',
  note: "Car made a clicking sound then would not start. Opposite GTBank, white gate.",
  vehicle: { make: 'Toyota', model: 'Corolla', year: 2014, plate: 'LSR-238-KJA', color: 'Silver' },
  dist: '1.2 km',
  driveMinutes: 6,
  address: 'Allen Avenue, Ikeja',
  payout: 31200,
  customerColor: '#0e1726',
};

export const QUOTE_SEED: QuoteItem[] = [
  { id: 'q1', label: 'Call-out & diagnostics', amount: 2500 },
  { id: 'q2', label: 'New battery (70Ah)', amount: 28000 },
];

export const QUICK_PARTS = [
  { label: 'Terminal cleaning', amount: 1500 },
  { label: 'Labour (per hr)', amount: 3000 },
  { label: 'Jump start', amount: 2000 },
  { label: 'Alternator check', amount: 2500 },
];

export const MECH_HISTORY = [
  { id: 'j1', customer: 'Chidi N.',  issue: 'engine',  date: 'Today · 1:20 PM',   payout: 10560, rated: 5 },
  { id: 'j2', customer: 'Funke A.',  issue: 'diag',    date: 'Today · 11:05 AM',  payout: 6160,  rated: 5 },
  { id: 'j3', customer: 'Musa I.',   issue: 'battery', date: 'Today · 9:30 AM',   payout: 11980, rated: 4 },
  { id: 'j4', customer: 'Grace O.',  issue: 'brake',   date: 'Yesterday',         payout: 18480, rated: 5 },
  { id: 'j5', customer: 'Tobi K.',   issue: 'engine',  date: 'Yesterday',         payout: 14080, rated: 5 },
];

export const WEEK = [
  { d: 'M', v: 22400, today: false },
  { d: 'T', v: 31800, today: false },
  { d: 'W', v: 18600, today: false },
  { d: 'T', v: 41200, today: false },
  { d: 'F', v: 28700, today: true  },
  { d: 'S', v: 9200,  today: false },
  { d: 'S', v: 0,     today: false },
];

export const TXNS = [
  { id: 't1', kind: 'job',    label: 'Job · Chidi N.',          date: 'Today · 1:24 PM',  amount: 10560 },
  { id: 't2', kind: 'job',    label: 'Job · Funke A.',          date: 'Today · 11:12 AM', amount: 6160  },
  { id: 't3', kind: 'payout', label: 'Withdrawal to GTBank',    date: 'Today · 8:00 AM',  amount: -120000 },
  { id: 't4', kind: 'job',    label: 'Job · Musa I.',           date: 'Today · 9:40 AM',  amount: 11980 },
  { id: 't5', kind: 'job',    label: 'Job · Grace O.',          date: 'Yesterday',         amount: 18480 },
];

export const REVIEWS = [
  { id: 'r1', name: 'Funke A.', stars: 5, text: 'Fast and very professional. Fixed my car in 20 minutes!', date: '2d ago' },
  { id: 'r2', name: 'Musa I.',  stars: 5, text: 'Honest pricing, explained everything. Highly recommend.',  date: '3d ago' },
  { id: 'r3', name: 'Grace O.', stars: 4, text: 'Good work, arrived a little late but solved the problem.', date: '5d ago' },
];

export { naira };
