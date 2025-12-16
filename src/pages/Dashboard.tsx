import { useMemo } from 'react';
import { Package, AlertTriangle, Calendar, TrendingDown } from 'lucide-react';
import { StatsCard } from '@/components/StatsCard';
import { DataTable } from '@/components/DataTable';
import { Badge } from '@/components/ui/badge';
import { Medication, Supplier } from '@/types';
import { format, differenceInDays, parseISO } from 'date-fns';
import { ptBR } from 'date-fns/locale';

interface DashboardProps {
  medications: Medication[];
  suppliers: Supplier[];
}

export function Dashboard({ medications, suppliers }: DashboardProps) {
  const stats = useMemo(() => {
    const today = new Date();
    const lowStock = medications.filter(m => m.quantity <= m.minStock);
    const expiringSoon = medications.filter(m => {
      const daysUntilExpiry = differenceInDays(parseISO(m.expirationDate), today);
      return daysUntilExpiry <= 30 && daysUntilExpiry > 0;
    });
    const expired = medications.filter(m => {
      return differenceInDays(parseISO(m.expirationDate), today) <= 0;
    });

    return {
      totalMedications: medications.length,
      lowStockCount: lowStock.length,
      expiringSoonCount: expiringSoon.length,
      expiredCount: expired.length,
      lowStockItems: lowStock,
      expiringItems: [...expiringSoon, ...expired],
    };
  }, [medications]);

  const getSupplierName = (supplierId: string) => {
    return suppliers.find(s => s.id === supplierId)?.name || 'N/A';
  };

  const lowStockColumns = [
    { key: 'name', header: 'Medicamento' },
    { 
      key: 'quantity', 
      header: 'Estoque Atual',
      render: (item: Medication) => (
        <Badge variant="destructive">{item.quantity} un.</Badge>
      )
    },
    { 
      key: 'minStock', 
      header: 'Estoque Mínimo',
      render: (item: Medication) => `${item.minStock} un.`
    },
    { 
      key: 'supplierId', 
      header: 'Fornecedor',
      render: (item: Medication) => getSupplierName(item.supplierId)
    },
  ];

  const expiringColumns = [
    { key: 'name', header: 'Medicamento' },
    { key: 'batch', header: 'Lote' },
    { 
      key: 'expirationDate', 
      header: 'Validade',
      render: (item: Medication) => {
        const daysUntil = differenceInDays(parseISO(item.expirationDate), new Date());
        const isExpired = daysUntil <= 0;
        return (
          <div className="flex items-center gap-2">
            <span>{format(parseISO(item.expirationDate), 'dd/MM/yyyy', { locale: ptBR })}</span>
            <Badge variant={isExpired ? 'destructive' : 'secondary'}>
              {isExpired ? 'Vencido' : `${daysUntil} dias`}
            </Badge>
          </div>
        );
      }
    },
    { 
      key: 'quantity', 
      header: 'Quantidade',
      render: (item: Medication) => `${item.quantity} un.`
    },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Dashboard</h1>
        <p className="text-muted-foreground mt-1">Visão geral do estoque de medicamentos</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard
          title="Total de Medicamentos"
          value={stats.totalMedications}
          icon={<Package className="h-6 w-6" />}
        />
        <StatsCard
          title="Estoque Baixo"
          value={stats.lowStockCount}
          icon={<TrendingDown className="h-6 w-6" />}
          variant={stats.lowStockCount > 0 ? 'warning' : 'default'}
        />
        <StatsCard
          title="Vencendo em 30 dias"
          value={stats.expiringSoonCount}
          icon={<Calendar className="h-6 w-6" />}
          variant={stats.expiringSoonCount > 0 ? 'warning' : 'default'}
        />
        <StatsCard
          title="Vencidos"
          value={stats.expiredCount}
          icon={<AlertTriangle className="h-6 w-6" />}
          variant={stats.expiredCount > 0 ? 'danger' : 'default'}
        />
      </div>

      {/* Alerts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Low Stock Alert */}
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <TrendingDown className="h-5 w-5 text-warning" />
            <h2 className="text-lg font-semibold">Alertas de Estoque Baixo</h2>
          </div>
          <DataTable
            data={stats.lowStockItems}
            columns={lowStockColumns}
            emptyMessage="Nenhum medicamento com estoque baixo"
          />
        </div>

        {/* Expiring Soon Alert */}
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <Calendar className="h-5 w-5 text-destructive" />
            <h2 className="text-lg font-semibold">Produtos Vencendo/Vencidos</h2>
          </div>
          <DataTable
            data={stats.expiringItems}
            columns={expiringColumns}
            emptyMessage="Nenhum medicamento próximo do vencimento"
          />
        </div>
      </div>
    </div>
  );
}
