import { Routes, Route } from 'react-router-dom';
import { Layout } from '@/components/Layout';
import { Dashboard } from './Dashboard';
import { Medications } from './Medications';
import { Suppliers } from './Suppliers';
import { PurchaseOrders } from './PurchaseOrders';
import { useLocalStorage } from '@/hooks/useLocalStorage';
import { Medication, Supplier } from '@/types';
import { toast } from 'sonner';

// Initial demo data
const initialSuppliers: Supplier[] = [
  {
    id: '1',
    name: 'Distribuidora Pharma Plus',
    cnpj: '12.345.678/0001-90',
    email: 'contato@pharmaplus.com.br',
    phone: '(11) 99999-0001',
    createdAt: '2024-01-15T10:00:00Z',
  },
  {
    id: '2',
    name: 'MedSupply Brasil',
    cnpj: '98.765.432/0001-10',
    email: 'vendas@medsupply.com.br',
    phone: '(11) 99999-0002',
    createdAt: '2024-02-20T14:30:00Z',
  },
];

const initialMedications: Medication[] = [
  {
    id: '1',
    name: 'Paracetamol 500mg',
    batch: 'LT2024001',
    expirationDate: '2025-06-15',
    eanCode: '7891234567890',
    msRegistry: '1.0000.0001.001-1',
    invoiceNumber: 'NF-001234',
    quantity: 150,
    minStock: 50,
    supplierId: '1',
    isControlled: false,
    createdAt: '2024-03-01T09:00:00Z',
  },
  {
    id: '2',
    name: 'Clonazepam 2mg',
    batch: 'LT2024002',
    expirationDate: '2025-01-20',
    eanCode: '7891234567891',
    msRegistry: '1.0000.0001.002-2',
    invoiceNumber: 'NF-001235',
    quantity: 25,
    minStock: 30,
    supplierId: '1',
    isControlled: true,
    createdAt: '2024-03-02T10:00:00Z',
  },
  {
    id: '3',
    name: 'Amoxicilina 500mg',
    batch: 'LT2024003',
    expirationDate: '2024-12-25',
    eanCode: '7891234567892',
    msRegistry: '1.0000.0001.003-3',
    invoiceNumber: 'NF-001236',
    quantity: 80,
    minStock: 40,
    supplierId: '2',
    isControlled: false,
    createdAt: '2024-03-03T11:00:00Z',
  },
  {
    id: '4',
    name: 'Morfina 10mg',
    batch: 'LT2024004',
    expirationDate: '2025-08-10',
    eanCode: '7891234567893',
    msRegistry: '1.0000.0001.004-4',
    invoiceNumber: 'NF-001237',
    quantity: 10,
    minStock: 25,
    supplierId: '2',
    isControlled: true,
    createdAt: '2024-03-04T12:00:00Z',
  },
];

function Index() {
  const [medications, setMedications] = useLocalStorage<Medication[]>('pharmastock_medications', initialMedications);
  const [suppliers, setSuppliers] = useLocalStorage<Supplier[]>('pharmastock_suppliers', initialSuppliers);

  // Medication handlers
  const addMedication = (data: Omit<Medication, 'id' | 'createdAt'>) => {
    const newMedication: Medication = {
      ...data,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
    };
    setMedications(prev => [...prev, newMedication]);
    toast.success('Medicamento cadastrado com sucesso!');
  };

  const updateMedication = (id: string, data: Omit<Medication, 'id' | 'createdAt'>) => {
    setMedications(prev => prev.map(m => m.id === id ? { ...m, ...data } : m));
    toast.success('Medicamento atualizado com sucesso!');
  };

  const deleteMedication = (id: string) => {
    setMedications(prev => prev.filter(m => m.id !== id));
    toast.success('Medicamento excluído com sucesso!');
  };

  // Supplier handlers
  const addSupplier = (data: Omit<Supplier, 'id' | 'createdAt'>) => {
    const newSupplier: Supplier = {
      ...data,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
    };
    setSuppliers(prev => [...prev, newSupplier]);
    toast.success('Fornecedor cadastrado com sucesso!');
  };

  const updateSupplier = (id: string, data: Omit<Supplier, 'id' | 'createdAt'>) => {
    setSuppliers(prev => prev.map(s => s.id === id ? { ...s, ...data } : s));
    toast.success('Fornecedor atualizado com sucesso!');
  };

  const deleteSupplier = (id: string) => {
    // Check if supplier has medications
    const hasMedications = medications.some(m => m.supplierId === id);
    if (hasMedications) {
      toast.error('Não é possível excluir um fornecedor com medicamentos vinculados');
      return;
    }
    setSuppliers(prev => prev.filter(s => s.id !== id));
    toast.success('Fornecedor excluído com sucesso!');
  };

  return (
    <Layout>
      <Routes>
        <Route index element={<Dashboard medications={medications} suppliers={suppliers} />} />
        <Route 
          path="medications" 
          element={
            <Medications 
              medications={medications} 
              suppliers={suppliers}
              onAdd={addMedication}
              onUpdate={updateMedication}
              onDelete={deleteMedication}
            />
          } 
        />
        <Route 
          path="suppliers" 
          element={
            <Suppliers 
              suppliers={suppliers}
              onAdd={addSupplier}
              onUpdate={updateSupplier}
              onDelete={deleteSupplier}
            />
          } 
        />
        <Route 
          path="purchase-orders" 
          element={<PurchaseOrders medications={medications} suppliers={suppliers} />} 
        />
      </Routes>
    </Layout>
  );
}

export default Index;
