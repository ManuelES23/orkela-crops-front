import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  Package,
  Search,
  Download,
  Filter,
  AlertTriangle,
  TrendingDown,
  TrendingUp,
  BarChart3,
  RefreshCcw,
} from "lucide-react";
import { useInventoryReports } from "../../../../../hooks/splendidfarms/inventory/reportes";
import { useProductCategories } from "../../../../../hooks/splendidfarms/inventory/catalogos";
import {
  Card,
  Button,
  Badge,
  SearchBar,
  LoadingScreen,
} from "../../../../../components/sistema";

export function StockView() {
  const { stockReport, loading, error, fetchStockReport } =
    useInventoryReports();
  const { categories, fetchCategories } = useProductCategories();

  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState({
    categoryId: "",
    stockFilter: "", // 'low', 'out', 'over'
  });

  useEffect(() => {
    fetchStockReport();
    fetchCategories({ activeOnly: true });
  }, [fetchStockReport, fetchCategories]);

  const handleRefresh = () => {
    fetchStockReport();
  };

  const handleExport = () => {
    // Exportar a CSV
    const headers = [
      "Código",
      "Artículo",
      "Categoría",
      "Stock",
      "Mínimo",
      "Máximo",
      "Costo",
      "Valor Total",
    ];
    const rows = filteredStock.map((item) => [
      item.product?.code,
      item.product?.name,
      item.product?.category?.name || "-",
      item.totalQuantity,
      item.product?.minStock || 0,
      item.product?.maxStock || "-",
      item.averageCost?.toFixed(2),
      item.totalValue?.toFixed(2),
    ]);

    const csv = [headers, ...rows].map((row) => row.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `stock_${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
  };

  const stockData = stockReport || [];

  const filteredStock = stockData.filter((item) => {
    const matchesSearch =
      item.product?.name?.toLowerCase().includes(search.toLowerCase()) ||
      item.product?.code?.toLowerCase().includes(search.toLowerCase());

    const matchesCategory =
      !filters.categoryId || item.product?.categoryId == filters.categoryId;

    let matchesStockFilter = true;
    if (filters.stockFilter === "low") {
      matchesStockFilter =
        item.totalQuantity <=
        (item.product?.reorderPoint || item.product?.minStock || 0);
    } else if (filters.stockFilter === "out") {
      matchesStockFilter = item.totalQuantity <= 0;
    } else if (filters.stockFilter === "over") {
      matchesStockFilter =
        item.product?.maxStock && item.totalQuantity > item.product.maxStock;
    }

    return matchesSearch && matchesCategory && matchesStockFilter;
  });

  // Estadísticas
  const stats = {
    totalProducts: stockData.length,
    totalValue: stockData.reduce(
      (sum, item) => sum + (item.totalValue || 0),
      0,
    ),
    lowStock: stockData.filter(
      (item) =>
        item.totalQuantity <=
          (item.product?.reorderPoint || item.product?.minStock || 0) &&
        item.totalQuantity > 0,
    ).length,
    outOfStock: stockData.filter((item) => item.totalQuantity <= 0).length,
  };

  const getStockStatus = (item) => {
    const qty = item.totalQuantity || 0;
    const min = item.product?.minStock || 0;
    const reorder = item.product?.reorderPoint || min;
    const max = item.product?.maxStock;

    if (qty <= 0)
      return { color: "red", text: "Sin stock", icon: AlertTriangle };
    if (qty <= reorder)
      return { color: "yellow", text: "Stock bajo", icon: TrendingDown };
    if (max && qty > max)
      return { color: "purple", text: "Excedido", icon: TrendingUp };
    return { color: "green", text: "Normal", icon: Package };
  };

  if (loading && stockData.length === 0) {
    return <LoadingScreen message='Cargando reporte de stock...' />;
  }

  return (
    <div className='p-6 space-y-6'>
      {/* Header */}
      <div className='flex items-center justify-between'>
        <div className='flex items-center gap-3'>
          <div className='p-2 bg-indigo-100 dark:bg-indigo-900 rounded-lg'>
            <BarChart3 className='w-6 h-6 text-indigo-600 dark:text-indigo-400' />
          </div>
          <div>
            <h1 className='text-2xl font-bold text-gray-900 dark:text-white'>
              Reporte de Stock
            </h1>
            <p className='text-sm text-gray-500 dark:text-gray-400'>
              Existencias actuales por artículo
            </p>
          </div>
        </div>

        <div className='flex gap-2'>
          <Button onClick={handleRefresh} variant='secondary'>
            <RefreshCcw className='w-4 h-4 mr-2' />
            Actualizar
          </Button>
          <Button onClick={handleExport} variant='primary'>
            <Download className='w-4 h-4 mr-2' />
            Exportar
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className='grid grid-cols-1 md:grid-cols-4 gap-4'>
        <Card className='p-4'>
          <div className='flex items-center gap-3'>
            <div className='p-2 bg-blue-100 rounded-lg'>
              <Package className='w-5 h-5 text-blue-600' />
            </div>
            <div>
              <p className='text-sm text-gray-500 dark:text-gray-400'>Total artículos</p>
              <p className='text-xl font-bold'>{stats.totalProducts}</p>
            </div>
          </div>
        </Card>

        <Card className='p-4'>
          <div className='flex items-center gap-3'>
            <div className='p-2 bg-green-100 rounded-lg'>
              <BarChart3 className='w-5 h-5 text-green-600' />
            </div>
            <div>
              <p className='text-sm text-gray-500 dark:text-gray-400'>Valor total</p>
              <p className='text-xl font-bold'>
                $
                {stats.totalValue.toLocaleString("en-US", {
                  minimumFractionDigits: 2,
                })}
              </p>
            </div>
          </div>
        </Card>

        <Card className='p-4'>
          <div className='flex items-center gap-3'>
            <div className='p-2 bg-yellow-100 rounded-lg'>
              <TrendingDown className='w-5 h-5 text-yellow-600' />
            </div>
            <div>
              <p className='text-sm text-gray-500 dark:text-gray-400'>Stock bajo</p>
              <p className='text-xl font-bold text-yellow-600'>
                {stats.lowStock}
              </p>
            </div>
          </div>
        </Card>

        <Card className='p-4'>
          <div className='flex items-center gap-3'>
            <div className='p-2 bg-red-100 rounded-lg'>
              <AlertTriangle className='w-5 h-5 text-red-600' />
            </div>
            <div>
              <p className='text-sm text-gray-500 dark:text-gray-400'>Sin stock</p>
              <p className='text-xl font-bold text-red-600'>
                {stats.outOfStock}
              </p>
            </div>
          </div>
        </Card>
      </div>

      {/* Toolbar */}
      <Card className='p-4'>
        <div className='flex flex-wrap items-center gap-4'>
          <div className='flex-1 min-w-[200px]'>
            <SearchBar
              value={search}
              onChange={setSearch}
              placeholder='Buscar por nombre o código...'
            />
          </div>

          <select
            value={filters.categoryId}
            onChange={(e) =>
              setFilters({ ...filters, categoryId: e.target.value })
            }
            className='px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg 
                     bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm'
          >
            <option value=''>Todas las categorías</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>

          <select
            value={filters.stockFilter}
            onChange={(e) =>
              setFilters({ ...filters, stockFilter: e.target.value })
            }
            className='px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg 
                     bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm'
          >
            <option value=''>Todos los niveles</option>
            <option value='low'>Stock bajo</option>
            <option value='out'>Sin stock</option>
            <option value='over'>Stock excedido</option>
          </select>
        </div>
      </Card>

      {/* Table */}
      <Card className='overflow-hidden'>
        <div className='overflow-x-auto'>
          <table className='w-full text-sm'>
            <thead className='bg-gray-50 dark:bg-gray-800'>
              <tr>
                <th className='px-4 py-3 text-left'>Código</th>
                <th className='px-4 py-3 text-left'>Artículo</th>
                <th className='px-4 py-3 text-left'>Categoría</th>
                <th className='px-4 py-3 text-right'>Stock</th>
                <th className='px-4 py-3 text-right'>Mín/Máx</th>
                <th className='px-4 py-3 text-right'>Costo prom.</th>
                <th className='px-4 py-3 text-right'>Valor total</th>
                <th className='px-4 py-3 text-center'>Estado</th>
              </tr>
            </thead>
            <tbody className='divide-y divide-gray-200 dark:divide-gray-700'>
              {filteredStock.map((item) => {
                const status = getStockStatus(item);
                const StatusIcon = status.icon;

                return (
                  <motion.tr
                    key={item.productId}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className='hover:bg-gray-50 dark:hover:bg-gray-800'
                  >
                    <td className='px-4 py-3 font-mono text-sm'>
                      {item.product?.code}
                    </td>
                    <td className='px-4 py-3 font-medium'>
                      {item.product?.name}
                    </td>
                    <td className='px-4 py-3 text-gray-500 dark:text-gray-400'>
                      {item.product?.category?.name || "-"}
                    </td>
                    <td className='px-4 py-3 text-right font-medium'>
                      <span
                        className={
                          status.color === "red"
                            ? "text-red-600"
                            : status.color === "yellow"
                              ? "text-yellow-600"
                              : ""
                        }
                      >
                        {Number(item.totalQuantity || 0).toLocaleString()}
                      </span>
                      <span className='text-gray-400 ml-1'>
                        {item.product?.unit?.abbreviation}
                      </span>
                    </td>
                    <td className='px-4 py-3 text-right text-gray-500 dark:text-gray-400 text-xs'>
                      {item.product?.minStock || 0} /{" "}
                      {item.product?.maxStock || "∞"}
                    </td>
                    <td className='px-4 py-3 text-right'>
                      ${Number(item.averageCost || 0).toFixed(2)}
                    </td>
                    <td className='px-4 py-3 text-right font-medium text-emerald-600'>
                      $
                      {Number(item.totalValue || 0).toLocaleString("en-US", {
                        minimumFractionDigits: 2,
                      })}
                    </td>
                    <td className='px-4 py-3 text-center'>
                      <Badge
                        color={status.color}
                        className='inline-flex items-center gap-1'
                      >
                        <StatusIcon className='w-3 h-3' />
                        {status.text}
                      </Badge>
                    </td>
                  </motion.tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {filteredStock.length === 0 && (
          <div className='p-12 text-center'>
            <Package className='w-16 h-16 mx-auto mb-4 text-gray-300' />
            <p className='text-gray-500 dark:text-gray-400'>No hay datos de stock</p>
          </div>
        )}
      </Card>
    </div>
  );
}

export default StockView;
