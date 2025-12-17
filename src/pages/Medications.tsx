import { useState } from 'react';
import { Plus, Search, Edit, Trash2, ShieldAlert } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { DataTable } from '@/components/DataTable';
import { MedicationForm } from '@/components/MedicationForm';
import { Badge } from '@/components/ui/badge';
import { Medication, Supplier, CONTROL_TYPES } from '@/types';
import { format, parseISO, differenceInDays } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';

interface MedicationsProps {
  medications: Medication[];
  suppliers: Supplier[];
  onAdd: (medication: Omit<Medication, 'id' | 'createdAt'>) => void;
  onUpdate: (id: string, medication: Omit<Medication, 'id' | 'createdAt'>) => void;
  onDelete: (id: string) => void;
}

export function Medications({ medications, suppliers, onAdd, onUpdate, onDelete }: MedicationsProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [editingMedication, setEditingMedication] = useState<Medication | undefined>();
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const filteredMedications = medications.filter(m =>
    m.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    m.batch.toLowerCase().includes(searchTerm.toLowerCase()) ||
    m.eanCode.includes(searchTerm)
  );

  const getSupplierName = (supplierId: string) => {
    return suppliers.find(s => s.id === supplierId)?.name || 'N/A';
  };

  const getStockStatus = (medication: Medication) => {
    if (medication.quantity === 0) return { label: 'Sem Estoque', variant: 'destructive' as const };
    if (medication.quantity <= medication.minStock) return { label: 'Baixo', variant: 'secondary' as const };
    return { label: 'Normal', variant: 'default' as const };
  };

  const getExpiryStatus = (expirationDate: string) => {
    const days = differenceInDays(parseISO(expirationDate), new Date());
    if (days <= 0) return { label: 'Vencido', variant: 'destructive' as const };
    if (days <= 30) return { label: `${days}d`, variant: 'secondary' as const };
    return null;
  };

  const getControlLabel = (controlType: string) => {
    const type = CONTROL_TYPES.find(t => t.id === controlType);
    return type ? { label: type.label, description: type.description } : null;
  };

  const columns = [
    { 
      key: 'name', 
      header: 'Medicamento',
      render: (item: Medication) => {
        const control = item.controlType ? getControlLabel(item.controlType) : null;
        return (
          <div className="flex items-center gap-2">
            <div>
              <p className="font-medium">{item.name}</p>
              <p className="text-xs text-muted-foreground">Lote: {item.batch}</p>
            </div>
            {control && (
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger>
                    <Badge variant="destructive" className="flex items-center gap-1 text-xs">
                      <ShieldAlert className="h-3 w-3" />
                      {control.label}
                    </Badge>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>Portaria 344/98 - {control.description}</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            )}
          </div>
        );
      }
    },
    { 
      key: 'eanCode', 
      header: 'EAN / MS',
      render: (item: Medication) => (
        <div className="text-sm">
          <p>{item.eanCode || '-'}</p>
          <p className="text-xs text-muted-foreground">{item.msRegistry || '-'}</p>
        </div>
      )
    },
    { 
      key: 'expirationDate', 
      header: 'Validade',
      render: (item: Medication) => {
        const status = getExpiryStatus(item.expirationDate);
        return (
          <div className="flex items-center gap-2">
            <span>{format(parseISO(item.expirationDate), 'dd/MM/yyyy', { locale: ptBR })}</span>
            {status && <Badge variant={status.variant}>{status.label}</Badge>}
          </div>
        );
      }
    },
    { 
      key: 'quantity', 
      header: 'Estoque',
      render: (item: Medication) => {
        const status = getStockStatus(item);
        return (
          <div className="flex items-center gap-2">
            <span>{item.quantity} un.</span>
            <Badge variant={status.variant}>{status.label}</Badge>
          </div>
        );
      }
    },
    { 
      key: 'invoiceNumber', 
      header: 'NF',
      render: (item: Medication) => item.invoiceNumber || '-'
    },
    { 
      key: 'supplierId', 
      header: 'Fornecedor',
      render: (item: Medication) => getSupplierName(item.supplierId)
    },
    { 
      key: 'actions', 
      header: 'Ações',
      render: (item: Medication) => (
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => {
              setEditingMedication(item);
              setFormOpen(true);
            }}
          >
            <Edit className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setDeletingId(item.id)}
            className="text-destructive hover:text-destructive"
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      )
    },
  ];

  const handleSave = (data: Omit<Medication, 'id' | 'createdAt'>) => {
    if (editingMedication) {
      onUpdate(editingMedication.id, data);
    } else {
      onAdd(data);
    }
    setEditingMedication(undefined);
  };

  const handleDelete = () => {
    if (deletingId) {
      onDelete(deletingId);
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Medicamentos</h1>
          <p className="text-muted-foreground mt-1">Gerencie o cadastro de medicamentos</p>
        </div>
        <Button onClick={() => setFormOpen(true)} className="gap-2">
          <Plus className="h-4 w-4" />
          Novo Medicamento
        </Button>
      </div>

      {/* Search */}
      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Buscar por nome, lote ou EAN..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="pl-10"
        />
      </div>

      {/* Table */}
      <DataTable
        data={filteredMedications}
        columns={columns}
        emptyMessage="Nenhum medicamento cadastrado"
      />

      {/* Form Modal */}
      <MedicationForm
        open={formOpen}
        onClose={() => {
          setFormOpen(false);
          setEditingMedication(undefined);
        }}
        onSave={handleSave}
        suppliers={suppliers}
        medication={editingMedication}
      />

      {/* Delete Confirmation */}
      <AlertDialog open={!!deletingId} onOpenChange={() => setDeletingId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirmar Exclusão</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja excluir este medicamento? Esta ação não pode ser desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
