export interface ReceiptItem {
  id: string;
  description: string;
  quantity: number;
  unitPrice: number;
}

export interface ReceiptData {
  companyName: string;
  companyCNPJ: string;
  recipientName: string;
  date: string;
  items: ReceiptItem[];
  colorTheme: string;
}

export const THEMES = [
  { id: 'slate', name: 'Clássico', hex: '#475569' },
  { id: 'blue', name: 'Corporativo', hex: '#2563eb' },
  { id: 'emerald', name: 'Natureza', hex: '#059669' },
  { id: 'rose', name: 'Criativo', hex: '#e11d48' },
  { id: 'indigo', name: 'Moderno', hex: '#4f46e5' },
];