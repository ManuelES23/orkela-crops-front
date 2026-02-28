import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  DollarSign,
  Download,
  RefreshCcw,
  TrendingUp,
  Package,
  PieChart,
  BarChart3,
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

export function ValorizadoView() {
  const { valuedReport, loading, fetchValuedReport } = useInventoryReports();
  const { categories, fetchCategories } = useProductCategories();

  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState({
    categoryId: "",
    costMethod: "", // 'average', 'fifo', 'lifo'
  });
  const [groupBy, setGroupBy] = useState("product"); // 'product' | 'category'

  useEffect(() => {
    fetchValuedReport();
    fetchCategories({ activeOnly: true });
  }, [fetchValuedReport, fetchCategories]);

  const handleRefresh = () => {
    fetchValuedReport();
  };

  const handleExport = () => {
    const headers =
      groupBy === "category"
        ? [
            "Categoría",
            "Artículos",
            "Cantidad Total",
            "Valor Total",
            "% del Total",
          ]
        : [
            "Código",
            "Artículo",
            "Categoría",
            "Cantidad",
            "Costo Promedio",
            "Valor Total",
            "% del Total",
          ];

    const totalValue = (valuedReport || []).reduce(
      (sum, item) => sum + (item.totalValue || 0),
      0,
    );

    const rows = (
      groupBy === "category" ? groupedByCategory : filteredData
    ).map((item) => {
      const percentage =
        totalValue > 0
          ? (((item.totalValue || 0) / totalValue) * 100).toFixed(2)
          : "0";
      if (groupBy === "category") {
        return [
          item.categoryName,
          item.productCount,
          item.totalQuantity,
          item.totalValue?.toFixed(2),
          percentage,
        ];
      }
      return [
        item.product?.code,
        item.product?.name,
        item.product?.category?.name || "-",
        item.totalQuantity,
        item.averageCost?.toFixed(2),
        item.totalValue?.toFixed(2),
        percentage,
      ];
    });

    const csv = [headers, ...rows].map((row) => row.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `inventario_valorizado_${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
  };

  const data = valuedReport || [];

  // Filtrar datos
  const filteredData = data.filter((item) => {
    const matchesSearch =
      item.product?.name?.toLowerCase().includes(search.toLowerCase()) ||
      item.product?.code?.toLowerCase().includes(search.toLowerCase());

    const matchesCategory =
      !filters.categoryId || item.product?.categoryId == filters.categoryId;
    const matchesCostMethod =
      !filters.costMethod || item.product?.costMethod === filters.costMethod;

    return matchesSearch && matchesCategory && matchesCostMethod;
  });

  // Agrupar por categoría
  const groupedByCategory = categories
    .map((cat) => {
      const items = filteredData.filter(
        (item) => item.product?.categoryId === cat.id,
      );
      return {
        categoryId: cat.id,
        categoryName: cat.name,
        categoryColor: cat.color || "#6366F1",
        productCount: items.length,
        totalQuantity: items.reduce(
          (sum, item) => sum + (item.totalQuantity || 0),
          0,
        ),
        totalValue: items.reduce(
          (sum, item) => sum + (item.totalValue || 0),
          0,
        ),
      };
    })
    .filter((cat) => cat.productCount > 0)
    .sort((a, b) => b.totalValue - a.totalValue);

  // Sin categoría
  const uncategorized = filteredData.filter(
    (item) => !item.product?.categoryId,
  );
  if (uncategorized.length > 0) {
    groupedByCategory.push({
      categoryId: null,
      categoryName: "Sin categoría",
      categoryColor: "#9CA3AF",
      productCount: uncategorized.length,
      totalQuantity: uncategorized.reduce(
        (sum, item) => sum + (item.totalQuantity || 0),
        0,
      ),
      totalValue: uncategorized.reduce(
        (sum, item) => sum + (item.totalValue || 0),
        0,
      ),
    });
  }

  // Estadísticas
  const stats = {
    totalProducts: filteredData.length,
    totalQuantity: filteredData.reduce(
      (sum, item) => sum + (item.totalQuantity || 0),
      0,
    ),
    totalValue: filteredData.reduce(
      (sum, item) => sum + (item.totalValue || 0),
      0,
    ),
    averageCost:
      filteredData.length > 0
        ? filteredData.reduce((sum, item) => sum + (item.averageCost || 0), 0) /
          filteredData.length
        : 0,
    categoriesWithStock: groupedByCategory.length,
  };

  // Top 5 artículos por valor
  const topProducts = [...filteredData]
    .sort((a, b) => (b.totalValue || 0) - (a.totalValue || 0))
    .slice(0, 5);

  if (loading && data.length === 0) {
    return <LoadingScreen message='Cargando inventario valorizado...' />;
  }

  return (
    <div className='p-6 space-y-6'>
      {/* Header */}
      <div className='flex items-center justify-between'>
        <div className='flex items-center gap-3'>
          <div className='p-2 bg-emerald-100 dark:bg-emerald-900 rounded-lg'>
            <DollarSign className='w-6 h-6 text-emerald-600 dark:text-emerald-400' />
          </div>
          <div>
            <h1 className='text-2xl font-bold text-gray-900 dark:text-white'>
              Inventario Valorizado
            </h1>
            <p className='text-sm text-gray-500 dark:text-gray-400'>
              Valor monetario del inventario actual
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
              <p className='text-sm text-gray-500 dark:text-gray-400'>Artículos</p>
              <p className='text-xl font-bold'>{stats.totalProducts}</p>
            </div>
          </div>
        </Card>

        <Card className='p-4'>
          <div className='flex items-center gap-3'>
            <div className='p-2 bg-purple-100 rounded-lg'>
              <BarChart3 className='w-5 h-5 text-purple-600' />
            </div>
            <div>
              <p className='text-sm text-gray-500 dark:text-gray-400'>Unidades totales</p>
              <p className='text-xl font-bold'>
                {stats.totalQuantity.toLocaleString()}
              </p>
            </div>
          </div>
        </Card>

        <Card className='p-4 bg-linear-to-br from-emerald-50 to-emerald-100 dark:from-emerald-900/30 dark:to-emerald-900/50'>
          <div className='flex items-center gap-3'>
            <div className='p-2 bg-emerald-200 dark:bg-emerald-800 rounded-lg'>
              <DollarSign className='w-5 h-5 text-emerald-700 dark:text-emerald-300' />
            </div>
            <div>
              <p className='text-sm text-emerald-600 dark:text-emerald-400'>
                Valor total
              </p>
              <p className='text-2xl font-bold text-emerald-700 dark:text-emerald-300'>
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
            <div className='p-2 bg-amber-100 rounded-lg'>
              <TrendingUp className='w-5 h-5 text-amber-600' />
            </div>
            <div>
              <p className='text-sm text-gray-500 dark:text-gray-400'>Costo promedio</p>
              <p className='text-xl font-bold'>
                ${stats.averageCost.toFixed(2)}
              </p>
            </div>
          </div>
        </Card>
      </div>

      {/* Top 5 productos */}
      <Card className='p-4'>
        <h3 className='font-semibold text-gray-900 dark:text-white mb-4'>
          Top 5 artículos por valor
        </h3>
        <div className='space-y-3'>
          {topProducts.map((item, index) => {
            const percentage =
              stats.totalValue > 0
                ? (item.totalValue / stats.totalValue) * 100
                : 0;
            return (
              <div key={item.productId} className='flex items-center gap-4'>
                <span className='w-6 h-6 flex items-center justify-center bg-gray-100 dark:bg-gray-700 rounded-full text-sm font-medium'>
                  {index + 1}
                </span>
                <div className='flex-1'>
                  <div className='flex items-center justify-between mb-1'>
                    <span className='font-medium text-sm'>
                      {item.product?.name}
                    </span>
                    <span className='text-emerald-600 font-medium'>
                      $
                      {Number(item.totalValue || 0).toLocaleString("en-US", {
                        minimumFractionDigits: 2,
                      })}
                    </span>
                  </div>
                  <div className='h-2 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden'>
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${percentage}%` }}
                      className='h-full bg-emerald-500 rounded-full'
                    />
                  </div>
                </div>
                <span className='text-xs text-gray-500 dark:text-gray-400 w-12 text-right'>
                  {percentage.toFixed(1)}%
                </span>
              </div>
            );
          })}
        </div>
      </Card>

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

          <div className='flex items-center gap-2 border rounded-lg p-1'>
            <button
              onClick={() => setGroupBy("product")}
              className={`px-3 py-1.5 text-sm rounded ${
                groupBy === "product"
                  ? "bg-emerald-500 text-white"
                  : "text-gray-600 dark:text-gray-400 hover:bg-gray-100"
              }`}
            >
              Por artículo
            </button>
            <button
              onClick={() => setGroupBy("category")}
              className={`px-3 py-1.5 text-sm rounded ${
                groupBy === "category"
                  ? "bg-emerald-500 text-white"
                  : "text-gray-600 dark:text-gray-400 hover:bg-gray-100"
              }`}
            >
              Por categoría
            </button>
          </div>
        </div>
      </Card>

      {/* Table */}
      <Card className='overflow-hidden'>
        <div className='overflow-x-auto'>
          {groupBy === "category" ? (
            <table className='w-full text-sm'>
              <thead className='bg-gray-50 dark:bg-gray-800'>
                <tr>
                  <th className='px-4 py-3 text-left'>Categoría</th>
                  <th className='px-4 py-3 text-right'>Artículos</th>
                  <th className='px-4 py-3 text-right'>Cantidad total</th>
                  <th className='px-4 py-3 text-right'>Valor total</th>
                  <th className='px-4 py-3 text-center'>% del total</th>
                </tr>
              </thead>
              <tbody className='divide-y divide-gray-200 dark:divide-gray-700'>
                {groupedByCategory.map((cat) => {
                  const percentage =
                    stats.totalValue > 0
                      ? (cat.totalValue / stats.totalValue) * 100
                      : 0;
                  return (
                    <motion.tr
                      key={cat.categoryId || "uncategorized"}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className='hover:bg-gray-50 dark:hover:bg-gray-800'
                    >
                      <td className='px-4 py-3'>
                        <div className='flex items-center gap-2'>
                          <div
                            className='w-3 h-3 rounded-full'
                            style={{ backgroundColor: cat.categoryColor }}
                          />
                          <span className='font-medium'>
                            {cat.categoryName}
                          </span>
                        </div>
                      </td>
                      <td className='px-4 py-3 text-right'>
                        {cat.productCount}
                      </td>
                      <td className='px-4 py-3 text-right'>
                        {cat.totalQuantity.toLocaleString()}
                      </td>
                      <td className='px-4 py-3 text-right font-medium text-emerald-600'>
                        $
                        {cat.totalValue.toLocaleString("en-US", {
                          minimumFractionDigits: 2,
                        })}
                      </td>
                      <td className='px-4 py-3'>
                        <div className='flex items-center justify-center gap-2'>
                          <div className='w-24 h-2 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden'>
                            <div
                              className='h-full bg-emerald-500 rounded-full'
                              style={{ width: `${percentage}%` }}
                            />
                          </div>
                          <span className='text-xs text-gray-500 dark:text-gray-400 w-12'>
                            {percentage.toFixed(1)}%
                          </span>
                        </div>
                      </td>
                    </motion.tr>
                  );
                })}
              </tbody>
              <tfoot className='bg-emerald-50 dark:bg-emerald-900/30'>
                <tr className='font-bold'>
                  <td className='px-4 py-3'>Total</td>
                  <td className='px-4 py-3 text-right'>
                    {stats.totalProducts}
                  </td>
                  <td className='px-4 py-3 text-right'>
                    {stats.totalQuantity.toLocaleString()}
                  </td>
                  <td className='px-4 py-3 text-right text-emerald-700 dark:text-emerald-300'>
                    $
                    {stats.totalValue.toLocaleString("en-US", {
                      minimumFractionDigits: 2,
                    })}
                  </td>
                  <td className='px-4 py-3 text-center'>100%</td>
                </tr>
              </tfoot>
            </table>
          ) : (
            <table className='w-full text-sm'>
              <thead className='bg-gray-50 dark:bg-gray-800'>
                <tr>
                  <th className='px-4 py-3 text-left'>Código</th>
                  <th className='px-4 py-3 text-left'>Artículo</th>
                  <th className='px-4 py-3 text-left'>Categoría</th>
                  <th className='px-4 py-3 text-right'>Cantidad</th>
                  <th className='px-4 py-3 text-right'>Costo prom.</th>
                  <th className='px-4 py-3 text-right'>Valor total</th>
                  <th className='px-4 py-3 text-center'>% del total</th>
                </tr>
              </thead>
              <tbody className='divide-y divide-gray-200 dark:divide-gray-700'>
                {filteredData.map((item) => {
                  const percentage =
                    stats.totalValue > 0
                      ? (item.totalValue / stats.totalValue) * 100
                      : 0;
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
                      <td className='px-4 py-3 text-right'>
                        {Number(item.totalQuantity || 0).toLocaleString()}
                        <span className='text-gray-400 ml-1'>
                          {item.product?.unit?.abbreviation}
                        </span>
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
                      <td className='px-4 py-3'>
                        <div className='flex items-center justify-center gap-2'>
                          <div className='w-16 h-2 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden'>
                            <div
                              className='h-full bg-emerald-500 rounded-full'
                              style={{
                                width: `${Math.min(percentage * 2, 100)}%`,
                              }}
                            />
                          </div>
                          <span className='text-xs text-gray-500 dark:text-gray-400 w-12'>
                            {percentage.toFixed(1)}%
                          </span>
                        </div>
                      </td>
                    </motion.tr>
                  );
                })}
              </tbody>
              <tfoot className='bg-emerald-50 dark:bg-emerald-900/30'>
                <tr className='font-bold'>
                  <td colSpan='3' className='px-4 py-3'>
                    Total
                  </td>
                  <td className='px-4 py-3 text-right'>
                    {stats.totalQuantity.toLocaleString()}
                  </td>
                  <td className='px-4 py-3 text-right'>
                    ${stats.averageCost.toFixed(2)}
                  </td>
                  <td className='px-4 py-3 text-right text-emerald-700 dark:text-emerald-300'>
                    $
                    {stats.totalValue.toLocaleString("en-US", {
                      minimumFractionDigits: 2,
                    })}
                  </td>
                  <td className='px-4 py-3 text-center'>100%</td>
                </tr>
              </tfoot>
            </table>
          )}
        </div>

        {filteredData.length === 0 && (
          <div className='p-12 text-center'>
            <DollarSign className='w-16 h-16 mx-auto mb-4 text-gray-300' />
            <p className='text-gray-500 dark:text-gray-400'>No hay datos de inventario</p>
          </div>
        )}
      </Card>
    </div>
  );
}

export default ValorizadoView;
