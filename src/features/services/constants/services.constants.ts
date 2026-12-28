import type { Ionicons } from '@expo/vector-icons';

type ServiceEntry = {
  id: string;
  title: string;
  detail: string;
  icon: keyof typeof Ionicons.glyphMap;
  accent: string;
};

export const SERVICES: readonly ServiceEntry[] = [
  { id: 'food', title: 'Campus dining', detail: 'Same campus. Healthier you.', icon: 'fast-food', accent: '#F59E0B' },
  { id: 'outpass', title: 'Hostel outpass', detail: 'Request a gate pass', icon: 'qr-code', accent: '#38BDF8' },
  { id: 'sports', title: 'Sports', detail: 'Book. Play. Connect.', icon: 'basketball', accent: '#A78BFA' },
  {
    id: 'marketplace',
    title: 'Marketplace',
    detail: 'Campus Store (pay) & student Buy & Sell',
    icon: 'bag-handle',
    accent: '#34D399',
  },
  { id: 'projects', title: 'Projects', detail: 'Collaborate with a team', icon: 'rocket', accent: '#818CF8' },
  { id: 'connect', title: 'Connect', detail: 'Your campus community', icon: 'people', accent: '#C084FC' },
  { id: 'messages', title: 'Messages', detail: 'Write a message', icon: 'chatbubbles', accent: '#60A5FA' },
  { id: 'notifications', title: 'Notifications', detail: 'Campus alerts', icon: 'notifications', accent: '#F59E0B' },
];
