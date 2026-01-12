
import { Part, Sale } from '../types';

const STORAGE_KEYS = {
  PARTS: 'autoparts_inventory',
  SALES: 'autoparts_sales'
};

export const dataService = {
  getParts: (): Part[] => {
    const data = localStorage.getItem(STORAGE_KEYS.PARTS);
    return data ? JSON.parse(data) : [];
  },
  saveParts: (parts: Part[]) => {
    localStorage.setItem(STORAGE_KEYS.PARTS, JSON.stringify(parts));
  },
  getSales: (): Sale[] => {
    const data = localStorage.getItem(STORAGE_KEYS.SALES);
    return data ? JSON.parse(data) : [];
  },
  saveSales: (sales: Sale[]) => {
    localStorage.setItem(STORAGE_KEYS.SALES, JSON.stringify(sales));
  }
};
