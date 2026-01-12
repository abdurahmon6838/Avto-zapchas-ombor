
export enum Role {
  SELLER = 'SOTUVCHI',
  PARTNER = 'HAMKOR'
}

export interface User {
  id: string;
  name: string;
  role: Role;
  username: string;
}

export interface Part {
  id: string;
  name: string;
  category: string;
  quantity: number;
  costPrice: number; // Kelish narxi
  salePrice: number; // Sotish narxi
  addedDate: string;
  partnerId: string; // Qaysi hamkordan kelgani
}

export interface Sale {
  id: string;
  partId: string;
  partName: string;
  quantity: number;
  salePrice: number;
  totalAmount: number;
  costPrice: number; // To calculate profit later even if price changes
  profit: number;
  date: string;
}

export interface PartnerConfig {
  id: string;
  name: string;
  sharePercentage: number;
}

export const CATEGORIES = [
  'Motor',
  'Tormoz',
  'Hodovoy',
  'Elektronika',
  'Kuzov',
  'Boshqa'
];
