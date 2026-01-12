
import { Role, User, PartnerConfig } from './types';

export const INITIAL_PARTNERS: PartnerConfig[] = [
  { id: 'p1', name: 'Alijon', sharePercentage: 50 },
  { id: 'p2', name: 'Valijon', sharePercentage: 50 }
];

export const USERS: User[] = [
  { id: 'u1', name: 'Sotuvchi Ahmad', role: Role.SELLER, username: 'sotuvchi1' },
  { id: 'u2', name: 'Alijon (Hamkor)', role: Role.PARTNER, username: 'hamkor1' },
  { id: 'u3', name: 'Valijon (Hamkor)', role: Role.PARTNER, username: 'hamkor2' }
];
