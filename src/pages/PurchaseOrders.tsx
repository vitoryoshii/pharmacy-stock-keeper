import { useMemo, useState, ReactNode } from 'react';
import { FileText, Download, Printer, Filter } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { DataTable } from '@/components/DataTable';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Medication, Supplier, PurchaseOrderItem } from '@/types';
import { toast } from 'sonner';

interface PurchaseOrdersProps {
  medications: Medication[];
  suppliers: Supplier[];
}

export function PurchaseOrders({ medications, suppliers }: PurchaseOrdersProps) {
  const [selectedSupplier, setSelectedSupplier] = useState<string>('all');
  const [selectedItems, setSelectedItems] = useState<Set<string>>(new Set());

  const purchaseOrderItems = useMemo<PurchaseOrderItem[]>(() => {
    const lowStockMeds = medications.filter(m => m.quantity <= m.minStock);
    
    return lowStockMeds.map(m => {
      const supplier = suppliers.find(s => s.id === m.supplierId);
      const suggestedQty = Math.max((m.minStock * 2) - m.quantity, m.minStock);
      
      return {
        medicationId: m.id,
        medicationName: m.name,
        currentStock: m.quantity,
        minStock: m.minStock,
        suggestedQuantity: suggestedQty,
        supplierId: m.supplierId,
        supplierName: supplier?.name || 'N/A',
      };
    });
  }, [medications, suppliers]);

  const filteredItems = useMemo(() => {
    if (selectedSupplier === 'all') return purchaseOrderItems;
    return purchaseOrderItems.filter(item => item.supplierId === selectedSupplier);
  }, [purchaseOrderItems, selectedSupplier]);

  const toggleItem = (medicationId: string) => {
    const newSelected = new Set(selectedItems);
    if (newSelected.has(medicationId)) {
      newSelected.delete(medicationId);
    } else {
      newSelected.add(medicationId);
    }
    setSelectedItems(newSelected);
  };

  const toggleAll = () => {
    if (selectedItems.size === filteredItems.length) {
      setSelectedItems(new Set());
    } else {
      setSelectedItems(new Set(filteredItems.map(item => item.medicationId)));
    }
  };

  const generateReport = () => {
    const itemsToExport = filteredItems.filter(item => selectedItems.has(item.medicationId));
    
    if (itemsToExport.length === 0) {
      toast.error('Selecione ao menos um item para gerar o relatório');
      return;
    }

    // Group by supplier
    const groupedBySupplier = itemsToExport.reduce((acc, item) => {
      if (!acc[item.supplierId]) {
        acc[item.supplierId] = {
          supplierName: item.supplierName,
          items: [],
        };
      }
      acc[item.supplierId].items.push(item);
      return acc;
    }, {} as Record<string, { supplierName: string; items: PurchaseOrderItem[] }>);

    // Generate CSV content
    let csvContent = 'RELATÓRIO DE PEDIDO DE COMPRA\n';
    csvContent += `Data: ${new Date().toLocaleDateString('pt-BR')}\n\n`;

    Object.values(groupedBySupplier).forEach(({ supplierName, items }) => {
      csvContent += `\nFORNECEDOR: ${supplierName}\n`;
      csvContent += 'Medicamento;Estoque Atual;Estoque Mínimo;Quantidade Sugerida\n';
      items.forEach(item => {
        csvContent += `${item.medicationName};${item.currentStock};${item.minStock};${item.suggestedQuantity}\n`;
      });
    });

    // Download
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `pedido_compra_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();

    toast.success('Relatório gerado com sucesso!');
  };

  const printReport = () => {
    const itemsToExport = filteredItems.filter(item => selectedItems.has(item.medicationId));
    
    if (itemsToExport.length === 0) {
      toast.error('Selecione ao menos um item para imprimir');
      return;
    }

    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    const groupedBySupplier = itemsToExport.reduce((acc, item) => {
      if (!acc[item.supplierId]) {
        acc[item.supplierId] = {
          supplierName: item.supplierName,
          items: [],
        };
      }
      acc[item.supplierId].items.push(item);
      return acc;
    }, {} as Record<string, { supplierName: string; items: PurchaseOrderItem[] }>);

    let htmlContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Pedido de Compra - PharmaStock</title>
        <style>
          body { font-family: Arial, sans-serif; padding: 20px; }
          h1 { color: #0891b2; }
          h2 { color: #333; margin-top: 30px; border-bottom: 2px solid #0891b2; padding-bottom: 5px; }
          table { width: 100%; border-collapse: collapse; margin-top: 10px; }
          th, td { border: 1px solid #ddd; padding: 10px; text-align: left; }
          th { background: #f5f5f5; }
          .header { display: flex; justify-content: space-between; align-items: center; }
          .date { color: #666; }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>Pedido de Compra</h1>
          <p class="date">Data: ${new Date().toLocaleDateString('pt-BR')}</p>
        </div>
    `;

    Object.values(groupedBySupplier).forEach(({ supplierName, items }) => {
      htmlContent += `
        <h2>Fornecedor: ${supplierName}</h2>
        <table>
          <thead>
            <tr>
              <th>Medicamento</th>
              <th>Estoque Atual</th>
              <th>Estoque Mínimo</th>
              <th>Quantidade Sugerida</th>
            </tr>
          </thead>
          <tbody>
            ${items.map(item => `
              <tr>
                <td>${item.medicationName}</td>
                <td>${item.currentStock} un.</td>
                <td>${item.minStock} un.</td>
                <td><strong>${item.suggestedQuantity} un.</strong></td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      `;
    });

    htmlContent += `
        <script>window.onload = function() { window.print(); }</script>
      </body>
      </html>
    `;

    printWindow.document.write(htmlContent);
    printWindow.document.close();
  };

  type TableItem = PurchaseOrderItem & { id: string };

  const columns: Array<{
    key: string;
    header: ReactNode;
    render?: (item: TableItem) => ReactNode;
  }> = [
    {
      key: 'select',
      header: (
        <Checkbox
          checked={selectedItems.size === filteredItems.length && filteredItems.length > 0}
          onCheckedChange={toggleAll}
        />
      ),
      render: (item: TableItem) => (
        <Checkbox
          checked={selectedItems.has(item.medicationId)}
          onCheckedChange={() => toggleItem(item.medicationId)}
        />
      ),
    },
    { key: 'medicationName', header: 'Medicamento' },
    {
      key: 'currentStock',
      header: 'Estoque Atual',
      render: (item: TableItem) => (
        <Badge variant={item.currentStock === 0 ? 'destructive' : 'secondary'}>
          {item.currentStock} un.
        </Badge>
      ),
    },
    {
      key: 'minStock',
      header: 'Estoque Mínimo',
      render: (item: TableItem) => `${item.minStock} un.`,
    },
    {
      key: 'suggestedQuantity',
      header: 'Qtd. Sugerida',
      render: (item: TableItem) => (
        <span className="font-semibold text-primary">{item.suggestedQuantity} un.</span>
      ),
    },
    { key: 'supplierName', header: 'Fornecedor' },
  ];

  const uniqueSuppliers = useMemo(() => {
    const supplierIds = [...new Set(purchaseOrderItems.map(item => item.supplierId))];
    return suppliers.filter(s => supplierIds.includes(s.id));
  }, [purchaseOrderItems, suppliers]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Pedidos de Compra</h1>
          <p className="text-muted-foreground mt-1">
            Gere relatórios de compra para itens com estoque baixo
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={printReport} className="gap-2">
            <Printer className="h-4 w-4" />
            Imprimir
          </Button>
          <Button onClick={generateReport} className="gap-2">
            <Download className="h-4 w-4" />
            Exportar CSV
          </Button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2">
          <Filter className="h-4 w-4 text-muted-foreground" />
          <span className="text-sm text-muted-foreground">Filtrar por fornecedor:</span>
        </div>
        <Select value={selectedSupplier} onValueChange={setSelectedSupplier}>
          <SelectTrigger className="w-64">
            <SelectValue placeholder="Todos os fornecedores" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos os fornecedores</SelectItem>
            {uniqueSuppliers.map((supplier) => (
              <SelectItem key={supplier.id} value={supplier.id}>
                {supplier.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Summary Card */}
      {purchaseOrderItems.length > 0 && (
        <div className="bg-card rounded-xl border p-6">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-warning/20 flex items-center justify-center">
              <FileText className="h-6 w-6 text-warning" />
            </div>
            <div>
              <p className="text-2xl font-bold">{purchaseOrderItems.length}</p>
              <p className="text-sm text-muted-foreground">
                Medicamentos necessitam reposição
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Selection Info */}
      {selectedItems.size > 0 && (
        <div className="bg-primary/10 rounded-lg px-4 py-2 text-sm">
          <span className="font-medium">{selectedItems.size}</span> item(s) selecionado(s)
        </div>
      )}

      {/* Table */}
      <DataTable
        data={filteredItems.map(item => ({ ...item, id: item.medicationId }))}
        columns={columns}
        emptyMessage="Nenhum medicamento necessita reposição no momento"
      />
    </div>
  );
}
