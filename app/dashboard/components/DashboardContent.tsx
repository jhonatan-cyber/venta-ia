'use client';

import { useEffect, useState } from 'react';
import { Card } from '@/components/ui/card';
import { CardHeader } from '@/components/ui/card-header';
import { CardTitle } from '@/components/ui/card-title';
import { CardContent } from '@/components/ui/card-content';
import { Badge } from '@/components/ui/badge';
import { 
  Loader2, 
  RefreshCw, 
  DollarSign, 
  Package, 
  AlertTriangle, 
  Truck, 
  Users,
  TrendingUp,
  TrendingDown,
  ArrowUpRight,
  ShoppingCart
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { getDashboardStats, getSalesChartData, getTopProducts } from '@/features/dashboard/actions/dashboard.actions';
import { 
  LineChart, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  BarChart, 
  Bar, 
  Cell 
} from 'recharts';

interface StatsCardProps {
  title: string;
  value: string | number;
  icon: React.ElementType;
  color: 'blue' | 'emerald' | 'amber' | 'rose' | 'indigo' | 'violet';
  trend?: {
    value: number;
    isUp: boolean;
  };
}

const StatsCard = ({
  title,
  value,
  icon: Icon,
  color,
  trend,
}: StatsCardProps) => {
  const colorMap = {
    blue: 'from-blue-500/20 to-blue-600/5 text-blue-600 dark:text-blue-400 border-blue-200 dark:border-blue-500/20',
    emerald: 'from-emerald-500/20 to-emerald-600/5 text-emerald-600 dark:text-emerald-400 border-emerald-200 dark:border-emerald-500/20',
    amber: 'from-amber-500/20 to-amber-600/5 text-amber-600 dark:text-amber-400 border-amber-200 dark:border-amber-500/20',
    rose: 'from-rose-500/20 to-rose-600/5 text-rose-600 dark:text-rose-400 border-rose-200 dark:border-rose-500/20',
    indigo: 'from-indigo-500/20 to-indigo-600/5 text-indigo-600 dark:text-indigo-400 border-indigo-200 dark:border-indigo-500/20',
    violet: 'from-violet-500/20 to-violet-600/5 text-violet-600 dark:text-violet-400 border-violet-200 dark:border-violet-500/20',
  };

  return (
    <Card className={`relative overflow-hidden border bg-white/50 dark:bg-zinc-950/50 backdrop-blur-md transition-all hover:shadow-lg hover:-translate-y-1 group ${colorMap[color].split(' ').pop()}`}>
      <div className={`absolute -right-4 -top-4 h-24 w-24 bg-gradient-to-br opacity-10 blur-xl group-hover:opacity-20 transition-opacity ${colorMap[color]}`}></div>
      <CardContent className="p-6">
        <div className="flex items-center justify-between mb-4">
          <div className={`p-2.5 rounded-xl bg-gradient-to-br ${colorMap[color]} border shadow-sm`}>
            <Icon className="h-5 w-5" />
          </div>
          {trend && (
            <div className={`flex items-center gap-1 text-xs font-bold px-2 py-1 rounded-full ${trend.isUp ? 'bg-emerald-500/10 text-emerald-600' : 'bg-rose-500/10 text-rose-600'}`}>
              {trend.isUp ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
              {trend.value}%
            </div>
          )}
        </div>
        <div className="space-y-1">
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{title}</p>
          <div className="flex items-baseline justify-between">
            <h3 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">{value}</h3>
            <ArrowUpRight className="h-4 w-4 text-slate-300 dark:text-slate-600 group-hover:text-blue-500 transition-colors" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export function DashboardContent() {
  const [stats, setStats] = useState<{
    totalSales: number;
    totalRevenue: number;
    totalProducts: number;
    lowStockProducts: number;
    totalSuppliers: number;
    totalCustomers: number;
  } | null>(null);
  
  const [salesChartData, setSalesChartData] = useState<Array<{ date: string; sales: number }>>([]);
  const [topProducts, setTopProducts] = useState<Array<{ name: string; salesCount: number; revenue: number }>>([]);
  
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchData = async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    
    setError(null);
    try {
      const [statsData, salesData, topProductsData] = await Promise.all([
        getDashboardStats(),
        getSalesChartData(30),
        getTopProducts(5),
      ]);
      
      setStats(statsData);
      setSalesChartData(salesData);
      setTopProducts(topProductsData);
    } catch (err) {
      console.error('Error fetching dashboard data:', err);
      setError('Error al cargar los datos del dashboard');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <div key={i} className="h-32 rounded-2xl bg-slate-100 dark:bg-white/5 animate-pulse" />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <Card className="border-rose-200 bg-rose-50 dark:bg-rose-500/10 p-12 text-center">
        <AlertTriangle className="h-12 w-12 text-rose-500 mx-auto mb-4" />
        <h3 className="text-xl font-bold text-rose-900 dark:text-rose-100 mb-2">{error}</h3>
        <Button variant="outline" onClick={() => fetchData()} className="mt-4 border-rose-300 hover:bg-rose-100">
          Intentar de nuevo
        </Button>
      </Card>
    );
  }

  if (!stats) return null;

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* Action Bar */}
      <div className="flex justify-end">
        <Button 
          variant="outline" 
          size="sm" 
          onClick={() => fetchData(true)} 
          disabled={refreshing}
          className="gap-2 rounded-xl border-slate-200 dark:border-white/10"
        >
          <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
          Actualizar Datos
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <StatsCard
          title="Ventas Totales"
          value={stats.totalSales}
          icon={ShoppingCart}
          color="blue"
          trend={{ value: 12, isUp: true }}
        />
        <StatsCard
          title="Ingresos Totales"
          value={stats.totalRevenue.toLocaleString('es-ES', { style: 'currency', currency: 'EUR' })}
          icon={DollarSign}
          color="emerald"
          trend={{ value: 8.4, isUp: true }}
        />
        <StatsCard
          title="Stock Inventario"
          value={stats.totalProducts}
          icon={Package}
          color="indigo"
          trend={{ value: 2.1, isUp: true }}
        />
        <StatsCard
          title="Stock Bajo"
          value={stats.lowStockProducts}
          icon={AlertTriangle}
          color="amber"
          trend={{ value: 15, isUp: stats.lowStockProducts > 0 }}
        />
        <StatsCard
          title="Proveedores Activos"
          value={stats.totalSuppliers}
          icon={Truck}
          color="violet"
          trend={{ value: 4, isUp: true }}
        />
        <StatsCard
          title="Clientes Registrados"
          value={stats.totalCustomers}
          icon={Users}
          color="rose"
          trend={{ value: 5.2, isUp: true }}
        />
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Sales Trend Chart */}
        <Card className="lg:col-span-2 overflow-hidden border-slate-200 dark:border-white/10 bg-white/50 dark:bg-zinc-950/50 backdrop-blur-md">
          <CardHeader className="flex flex-row items-center justify-between pb-8">
            <CardTitle className="text-lg font-bold">Tendencia de Ingresos</CardTitle>
            <Badge variant="outline" className="text-[10px] uppercase tracking-widest font-bold">30 Días</Badge>
          </CardHeader>
          <CardContent>
            <div className="h-[350px] w-full">
              {salesChartData.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-slate-400 italic">
                  No hay datos registrados
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={salesChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#888888" strokeOpacity={0.1} />
                    <XAxis 
                      dataKey="date" 
                      axisLine={false} 
                      tickLine={false} 
                      tick={{ fill: '#888888', fontSize: 10 }} 
                      dy={10}
                    />
                    <YAxis 
                      axisLine={false} 
                      tickLine={false} 
                      tick={{ fill: '#888888', fontSize: 10 }}
                    />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: 'rgba(255, 255, 255, 0.8)', 
                        backdropFilter: 'blur(8px)',
                        borderRadius: '12px',
                        border: '1px solid rgba(0, 0, 0, 0.05)',
                        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)'
                      }} 
                    />
                    <Area 
                      type="monotone" 
                      dataKey="sales" 
                      stroke="#3b82f6" 
                      strokeWidth={3}
                      fillOpacity={1} 
                      fill="url(#colorSales)" 
                    />
                  </AreaChart>
                </ResponsiveContainer>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Top Products Rank */}
        <Card className="overflow-hidden border-slate-200 dark:border-white/10 bg-white/50 dark:bg-zinc-950/50 backdrop-blur-md">
          <CardHeader className="pb-8">
            <CardTitle className="text-lg font-bold">Ranking de Productos</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              {topProducts.length === 0 ? (
                <p className="text-center py-8 text-slate-400 italic">Sin datos</p>
              ) : (
                topProducts.map((product, idx) => (
                  <div key={product.name} className="flex items-center gap-4">
                    <div className={`flex items-center justify-center h-8 w-8 rounded-lg text-xs font-bold ${
                      idx === 0 ? 'bg-amber-500/20 text-amber-600' : 
                      idx === 1 ? 'bg-slate-300/20 text-slate-600' : 
                      idx === 2 ? 'bg-orange-500/10 text-orange-600' : 'bg-slate-100 dark:bg-white/5 text-slate-400'
                    }`}>
                      {idx + 1}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-bold truncate text-slate-900 dark:text-white">{product.name}</p>
                      <p className="text-xs text-slate-500">{product.salesCount} ventas</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-bold text-emerald-600">
                        {product.revenue.toLocaleString('es-ES', { style: 'currency', currency: 'EUR', minimumFractionDigits: 0 })}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>
            {topProducts.length > 0 && (
              <Button variant="ghost" className="w-full mt-8 text-xs font-bold uppercase tracking-widest text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-500/10">
                Ver reporte completo
              </Button>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}