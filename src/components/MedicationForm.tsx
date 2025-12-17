import { useState, useEffect } from 'react';
import { Medication, Supplier, CONTROL_TYPES, ControlType } from '@/types';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from './ui/dialog';

interface MedicationFormProps {
  open: boolean;
  onClose: () => void;
  onSave: (medication: Omit<Medication, 'id' | 'createdAt'>) => void;
  suppliers: Supplier[];
  medication?: Medication;
}

const getInitialFormData = (medication?: Medication) => ({
  name: medication?.name || '',
  batch: medication?.batch || '',
  expirationDate: medication?.expirationDate || '',
  eanCode: medication?.eanCode || '',
  msRegistry: medication?.msRegistry || '',
  invoiceNumber: medication?.invoiceNumber || '',
  quantity: medication?.quantity || 0,
  minStock: medication?.minStock || 10,
  supplierId: medication?.supplierId || '',
  controlType: (medication?.controlType || '') as ControlType,
});

export function MedicationForm({ open, onClose, onSave, suppliers, medication }: MedicationFormProps) {
  const [formData, setFormData] = useState(getInitialFormData(medication));

  useEffect(() => {
    if (open) {
      setFormData(getInitialFormData(medication));
    }
  }, [open, medication]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold">
            {medication ? 'Editar Medicamento' : 'Novo Medicamento'}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 mt-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="name">Nome do Medicamento *</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="Ex: Paracetamol 500mg"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="batch">Lote *</Label>
              <Input
                id="batch"
                value={formData.batch}
                onChange={(e) => setFormData({ ...formData, batch: e.target.value })}
                placeholder="Ex: LT2024001"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="expirationDate">Validade *</Label>
              <Input
                id="expirationDate"
                type="date"
                value={formData.expirationDate}
                onChange={(e) => setFormData({ ...formData, expirationDate: e.target.value })}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="eanCode">Código EAN</Label>
              <Input
                id="eanCode"
                value={formData.eanCode}
                onChange={(e) => setFormData({ ...formData, eanCode: e.target.value })}
                placeholder="Ex: 7891234567890"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="msRegistry">Registro MS</Label>
              <Input
                id="msRegistry"
                value={formData.msRegistry}
                onChange={(e) => setFormData({ ...formData, msRegistry: e.target.value })}
                placeholder="Ex: 1.0000.0000.000-0"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="invoiceNumber">Nota Fiscal</Label>
              <Input
                id="invoiceNumber"
                value={formData.invoiceNumber}
                onChange={(e) => setFormData({ ...formData, invoiceNumber: e.target.value })}
                placeholder="Ex: NF-001234"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="quantity">Quantidade em Estoque *</Label>
              <Input
                id="quantity"
                type="number"
                min="0"
                value={formData.quantity}
                onChange={(e) => setFormData({ ...formData, quantity: parseInt(e.target.value) || 0 })}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="minStock">Estoque Mínimo *</Label>
              <Input
                id="minStock"
                type="number"
                min="0"
                value={formData.minStock}
                onChange={(e) => setFormData({ ...formData, minStock: parseInt(e.target.value) || 0 })}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="supplier">Fornecedor *</Label>
              <Select
                value={formData.supplierId}
                onValueChange={(value) => setFormData({ ...formData, supplierId: value })}
                required
              >
                <SelectTrigger>
                  <SelectValue placeholder="Selecione um fornecedor" />
                </SelectTrigger>
                <SelectContent>
                  {suppliers.map((supplier) => (
                    <SelectItem key={supplier.id} value={supplier.id}>
                      {supplier.name} - {supplier.cnpj}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="controlType">Portaria 344/98</Label>
              <Select
                value={formData.controlType || 'none'}
                onValueChange={(value) => setFormData({ ...formData, controlType: (value === 'none' ? '' : value) as ControlType })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Selecione se controlado" />
                </SelectTrigger>
                <SelectContent>
                  {CONTROL_TYPES.map((type) => (
                    <SelectItem key={type.id || 'none'} value={type.id || 'none'}>
                      {type.label}{type.description ? ` - ${type.description}` : ''}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter className="mt-6">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancelar
            </Button>
            <Button type="submit">
              {medication ? 'Salvar Alterações' : 'Cadastrar'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
