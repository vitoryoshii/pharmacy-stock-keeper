import { useState } from 'react';
import { Plus, Search, Edit, Trash2, Building2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { DataTable } from '@/components/DataTable';
import { SupplierForm } from '@/components/SupplierForm';
import { Supplier } from '@/types';
import { format, parseISO } from 'date-fns';
import { ptBR } from 'date-fns/locale';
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

interface SuppliersProps {
  suppliers: Supplier[];
  onAdd: (supplier: Omit<Supplier, 'id' | 'createdAt'>) => void;
  onUpdate: (id: string, supplier: Omit<Supplier, 'id' | 'createdAt'>) => void;
  onDelete: (id: string) => void;
}

export function Suppliers({ suppliers, onAdd, onUpdate, onDelete }: SuppliersProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [editingSupplier, setEditingSupplier] = useState<Supplier | undefined>();
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const filteredSuppliers = suppliers.filter(s =>
    s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.cnpj.includes(searchTerm)
  );

  const columns = [
    { 
      key: 'name', 
      header: 'Fornecedor',
      render: (item: Supplier) => (
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
            <Building2 className="h-5 w-5 text-primary" />
          </div>
          <div>
            <p className="font-medium">{item.name}</p>
            <p className="text-xs text-muted-foreground">{item.cnpj}</p>
          </div>
        </div>
      )
    },
    { 
      key: 'email', 
      header: 'E-mail',
      render: (item: Supplier) => item.email || '-'
    },
    { 
      key: 'phone', 
      header: 'Telefone',
      render: (item: Supplier) => item.phone || '-'
    },
    { 
      key: 'createdAt', 
      header: 'Cadastrado em',
      render: (item: Supplier) => format(parseISO(item.createdAt), "dd/MM/yyyy", { locale: ptBR })
    },
    { 
      key: 'actions', 
      header: 'Ações',
      render: (item: Supplier) => (
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => {
              setEditingSupplier(item);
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

  const handleSave = (data: Omit<Supplier, 'id' | 'createdAt'>) => {
    if (editingSupplier) {
      onUpdate(editingSupplier.id, data);
    } else {
      onAdd(data);
    }
    setEditingSupplier(undefined);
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
          <h1 className="text-3xl font-bold text-foreground">Fornecedores</h1>
          <p className="text-muted-foreground mt-1">Gerencie os fornecedores cadastrados</p>
        </div>
        <Button onClick={() => setFormOpen(true)} className="gap-2">
          <Plus className="h-4 w-4" />
          Novo Fornecedor
        </Button>
      </div>

      {/* Search */}
      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Buscar por nome ou CNPJ..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="pl-10"
        />
      </div>

      {/* Table */}
      <DataTable
        data={filteredSuppliers}
        columns={columns}
        emptyMessage="Nenhum fornecedor cadastrado"
      />

      {/* Form Modal */}
      <SupplierForm
        open={formOpen}
        onClose={() => {
          setFormOpen(false);
          setEditingSupplier(undefined);
        }}
        onSave={handleSave}
        supplier={editingSupplier}
      />

      {/* Delete Confirmation */}
      <AlertDialog open={!!deletingId} onOpenChange={() => setDeletingId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirmar Exclusão</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja excluir este fornecedor? Esta ação não pode ser desfeita.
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
