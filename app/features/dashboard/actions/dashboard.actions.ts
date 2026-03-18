'use server';

import { prisma } from '@/lib/prisma';

export interface DashboardStats {
  totalSales: number;
  totalRevenue: number;
  totalProducts: number;
  lowStockProducts: number;
  totalSuppliers: number;
  totalCustomers: number;
}

export interface SalesChartData {
  date: string;
  sales: number;
}

export interface TopProduct {
  name: string;
  salesCount: number;
  revenue: number;
}

export async function getDashboardStats(): Promise<DashboardStats> {
  // Get total sales count
  const totalSales = await prisma.saleOrder.count();
  
  // Get total revenue (sum of totalAmount from completed sales)
  const totalRevenueResult = await prisma.saleOrder.aggregate({
    _sum: {
      totalAmount: true,
    },
  });
  const totalRevenue = totalRevenueResult._sum.totalAmount ?? 0;
  
  // Get total products count
  const totalProducts = await prisma.product.count();
  
  // Get low stock products count (where stock <= minStock)
  // Prisma doesn't support column-to-column comparisons, so use raw SQL
  const lowStockResult = await prisma.$queryRaw<Array<{ count: bigint }>>`
    SELECT COUNT(*) as count FROM "Product" WHERE "stock" <= "minStock"
  `;
  const lowStockProducts = Number(lowStockResult[0]?.count ?? 0);
  
  // Get total suppliers count
  const totalSuppliers = await prisma.supplier.count();
  
  // Get total customers count
  const totalCustomers = await prisma.customer.count();
  
  return {
    totalSales,
    totalRevenue: Number(totalRevenue),
    totalProducts,
    lowStockProducts,
    totalSuppliers,
    totalCustomers,
  };
}

export async function getSalesChartData(days: number = 30): Promise<SalesChartData[]> {
  // Get sales data for the last 'days' days
  const date = new Date();
  date.setDate(date.getDate() - days);
  
  const sales = await prisma.saleOrder.findMany({
    where: {
      createdAt: {
        gte: date,
      },
    },
    select: {
      createdAt: true,
      totalAmount: true,
    },
    orderBy: {
      createdAt: 'asc',
    },
  });
  
  // Group by date
  const salesByDate: Record<string, number> = {};
  
  sales.forEach((sale) => {
    if (!sale.createdAt) return;
    const dateStr = sale.createdAt.toISOString().split('T')[0]; // YYYY-MM-DD
    if (!salesByDate[dateStr]) {
      salesByDate[dateStr] = 0;
    }
    salesByDate[dateStr] += Number(sale.totalAmount);
  });
  
  // Convert to array of objects
  const result: SalesChartData[] = Object.keys(salesByDate).map(date => ({
    date,
    sales: salesByDate[date],
  }));
  
  // Sort by date
  result.sort((a, b) => a.date.localeCompare(b.date));
  
  return result;
}

export async function getTopProducts(limit: number = 5): Promise<TopProduct[]> {
  // Get top products by sales count
  const topProducts = await prisma.$queryRaw<
    Array<{
      name: string;
      salesCount: number;
      revenue: number;
    }>
  >`
    SELECT 
      p."name",
      COUNT(soi."id") as "salesCount",
      SUM(soi."subtotal") as "revenue"
    FROM "Product" p
    LEFT JOIN "SaleOrderItem" soi ON p."id" = soi."productId"
    LEFT JOIN "SaleOrder" so ON soi."saleId" = so."id" AND so."status" = 'COMPLETED'
    GROUP BY p."id", p."name"
    ORDER BY "salesCount" DESC
    LIMIT ${limit}
  `;
  
  return (topProducts || []).map((product) => ({
    name: product.name ?? 'Sin nombre',
    salesCount: Number(product.salesCount ?? 0),
    revenue: Number(product.revenue ?? 0),
  }));
}