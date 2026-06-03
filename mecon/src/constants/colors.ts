export const C = {
  primary: '#0b95e8',
  primaryDark: '#075c97',
  primaryMid: '#1fa7f0',
  primaryLight: '#bfe4fb',
  primaryTint: '#e7f4fd',
  bg: '#f2f6fa',
  surface: '#ffffff',
  surface2: '#eef3f8',
  ink: '#0e1726',
  inkSoft: '#5a6b7b',
  inkFaint: '#93a1ae',
  line: '#e2e9f0',
  lineSoft: '#edf1f6',
  accent: '#14181f',
  amber: '#e0a32a',
  amberBg: '#fbeecb',
} as const;

export const shadow = {
  card: {
    shadowColor: '#0e1726',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 14,
    elevation: 4,
  },
  pop: {
    shadowColor: '#0d2438',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.22,
    shadowRadius: 30,
    elevation: 12,
  },
  cta: {
    shadowColor: '#0b95e8',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 6,
  },
} as const;
