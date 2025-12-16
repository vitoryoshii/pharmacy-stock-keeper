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
  isControlled: boolean; // Portaria 344/98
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
