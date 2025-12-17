// Listas da Portaria 344/98
export const CONTROL_TYPES = [
  { id: '', label: 'Não Controlado', description: '' },
  { id: 'A1', label: 'Lista A1', description: 'Entorpecentes' },
  { id: 'A2', label: 'Lista A2', description: 'Entorpecentes de uso permitido' },
  { id: 'A3', label: 'Lista A3', description: 'Psicotrópicos' },
  { id: 'B1', label: 'Lista B1', description: 'Psicotrópicos' },
  { id: 'B2', label: 'Lista B2', description: 'Psicotrópicos anorexígenos' },
  { id: 'C1', label: 'Lista C1', description: 'Outras substâncias sujeitas a controle' },
  { id: 'C2', label: 'Lista C2', description: 'Retinóides' },
  { id: 'C3', label: 'Lista C3', description: 'Imunossupressores' },
  { id: 'C4', label: 'Lista C4', description: 'Anti-retrovirais' },
  { id: 'C5', label: 'Lista C5', description: 'Anabolizantes' },
] as const;

export type ControlType = typeof CONTROL_TYPES[number]['id'];

export interface Medication {
  id: string;
  name: string;
  batch: string;
  expirationDate: string;
  eanCode: string;
  msRegistry: string;
  invoiceNumber: string;
  quantity: number;
  minStock: number;
  supplierId: string;
  controlType: ControlType; // Portaria 344/98
  createdAt: string;
}

export interface Supplier {
  id: string;
  name: string;
  cnpj: string;
  email?: string;
  phone?: string;
  createdAt: string;
}

export interface PurchaseOrderItem {
  medicationId: string;
  medicationName: string;
  currentStock: number;
  minStock: number;
  suggestedQuantity: number;
  supplierId: string;
  supplierName: string;
}
