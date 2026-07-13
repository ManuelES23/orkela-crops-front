import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  Package,
  Download,
  AlertTriangle,
  TrendingDown,
  TrendingUp,
  BarChart3,
  RefreshCcw,
  Calendar,
} from "lucide-react";
import { useInventoryReports } from "../../../../../hooks/splendidfarms/inventory/reportes";
import {
  useBrands,
  useProductCategories,
} from "../../../../../hooks/splendidfarms/inventory/catalogos";
import {
  Card,
  Button,
  Badge,
  SearchBar,
  LoadingScreen,
} from "../../../../../components/sistema";
import {
  formatNumber,
  formatInteger,
  formatMoney,
} from "../../../../../utils/numberFormat";

export function StockView() {
  const {
    stockReport,
    loading,
    fetchStockReport,
    productionConsumptionReport,
    fetchProductionConsumptionReport,
  } = useInventoryReports();
  const { categories, fetchCategories } = useProductCategories();
  const { brands, fetchBrands } = useBrands();
  const [productionTotals, setProductionTotals] = useState({
    totalConsumedQuantity: 0,
    totalConsumedCost: 0,
  });

  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState({
    categoryId: "",
    brandId: "",
    entityId: "",
    stockFilter: "", // 'low', 'out', 'over'
    consumptionDateFrom: new Date(new Date().setDate(new Date().getDate() - 30))
      .toISOString()
      .split("T")[0],
    consumptionDateTo: new Date().toISOString().split("T")[0],
  });

  useEffect(() => {
    fetchCategories({ activeOnly: true });
    fetchBrands({ active_only: true });
  }, [fetchCategories, fetchBrands]);

  useEffect(() => {
    fetchStockReport({
      consumptionDateFrom: filters.consumptionDateFrom,
      consumptionDateTo: filters.consumptionDateTo,
    });
  }, [
    fetchStockReport,
    filters.consumptionDateFrom,
    filters.consumptionDateTo,
  ]);

  useEffect(() => {
    fetchProductionConsumptionReport({
      dateFrom: filters.consumptionDateFrom,
      dateTo: filters.consumptionDateTo,
      categoryId: filters.categoryId || undefined,
      brandId: filters.brandId || undefined,
      entityId: filters.entityId || undefined,
    }).then((result) => {
      const totals = result?.totals || {};
      setProductionTotals({
        totalConsumedQuantity: Number(
          totals?.totalConsumedQuantity ?? totals?.total_consumed_quantity ?? 0,
        ),
        totalConsumedCost: Number(
          totals?.totalConsumedCost ?? totals?.total_consumed_cost ?? 0,
        ),
      });
    });
  }, [
    fetchProductionConsumptionReport,
    filters.consumptionDateFrom,
    filters.consumptionDateTo,
    filters.categoryId,
    filters.brandId,
    filters.entityId,
  ]);

  const handleRefresh = () => {
    fetchStockReport({
      consumptionDateFrom: filters.consumptionDateFrom,
      consumptionDateTo: filters.consumptionDateTo,
    });
    fetchProductionConsumptionReport({
      dateFrom: filters.consumptionDateFrom,
      dateTo: filters.consumptionDateTo,
      categoryId: filters.categoryId || undefined,
      brandId: filters.brandId || undefined,
      entityId: filters.entityId || undefined,
    });
  };

  const handleExport = () => {
    // Exportar a CSV
    const headers = [
      "Código",
      "Artículo",
      "Marca",
      "Categoría",
      "Almacén / Empresa",
      "Stock",
      "Gastado producción",
      "Mínimo",
      "Máximo",
    ];
    const rows = filteredStock.map((item) => [
      item.product?.code,
      item.product?.name,
      item.product?.brand?.name || "-",
      item.product?.category?.name || "-",
      item.entity?.name && item.entity?.branch?.enterprise?.name
        ? `${item.entity.name} - ${item.entity.branch.enterprise.name}`
        : item.entity?.name || item.entity?.branch?.enterprise?.name || "-",
      item.totalQuantity,
      Number(
        item.productionConsumedQuantity ??
          item.production_consumed_quantity ??
          0,
      ),
      item.product?.minStock || 0,
      item.product?.maxStock || "-",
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
  const availableWarehouses = Array.from(
    new Map(
      stockData
        .filter((item) => item.entityId || item.entity?.id || item.entity?.name)
        .map((item) => {
          const id = item.entityId ?? item.entity?.id;
          const name =
            item.entity?.name || item.entityName || `Almacén ${id ?? "N/D"}`;
          return [String(id ?? name), { id, name }];
        }),
    ).values(),
  ).sort((a, b) => a.name.localeCompare(b.name));

  const filteredStock = stockData.filter((item) => {
    const matchesSearch =
      item.product?.name?.toLowerCase().includes(search.toLowerCase()) ||
      item.product?.code?.toLowerCase().includes(search.toLowerCase());

    const matchesCategory =
      !filters.categoryId || item.product?.categoryId == filters.categoryId;

    const matchesBrand =
      !filters.brandId || item.product?.brandId == filters.brandId;

    const matchesEntity =
      !filters.entityId || item.entityId == filters.entityId;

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

    return (
      matchesSearch &&
      matchesCategory &&
      matchesBrand &&
      matchesEntity &&
      matchesStockFilter
    );
  });

  // Estadísticas
  const stats = {
    totalProducts: stockData.length,
    lowStock: stockData.filter(
      (item) =>
        item.totalQuantity <= (item.product?.minStock || 0) &&
        item.totalQuantity > 0,
    ).length,
    outOfStock: stockData.filter((item) => item.totalQuantity <= 0).length,
    consumedInProduction: stockData.reduce(
      (sum, item) =>
        sum +
        Number(
          item.productionConsumedQuantity ??
            item.production_consumed_quantity ??
            0,
        ),
      0,
    ),
  };

  const getStockStatus = (item) => {
    const qty = item.totalQuantity || 0;
    const min = item.product?.minStock || 0;
    const max = item.product?.maxStock;

    if (qty <= 0) {
      return {
        tone: "red",
        text: "Sin stock",
        description: "Crítico",
        icon: AlertTriangle,
      };
    }

    if (qty <= min) {
      return {
        tone: "yellow",
        text: "Por resurtir",
        description: "Mínimo alcanzado",
        icon: TrendingDown,
      };
    }

    if (max && qty > max) {
      return {
        tone: "blue",
        text: "Sobre stock",
        description: "Máximo superado",
        icon: TrendingUp,
      };
    }

    return {
      tone: "green",
      text: "Normal",
      description: "Dentro de rango",
      icon: Package,
    };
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

      <Card className='p-4'>
        <div className='flex flex-wrap items-center gap-4 text-sm'>
          <div className='flex items-center gap-2'>
            <span className='w-3 h-3 rounded-full bg-red-500 shadow-sm shadow-red-500/30' />
            <span className='text-gray-600 dark:text-gray-300'>Sin stock</span>
          </div>
          <div className='flex items-center gap-2'>
            <span className='w-3 h-3 rounded-full bg-yellow-400 shadow-sm shadow-yellow-400/30' />
            <span className='text-gray-600 dark:text-gray-300'>
              Por resurtir
            </span>
          </div>
          <div className='flex items-center gap-2'>
            <span className='w-3 h-3 rounded-full bg-emerald-500 shadow-sm shadow-emerald-500/30' />
            <span className='text-gray-600 dark:text-gray-300'>Normal</span>
          </div>
          <div className='flex items-center gap-2'>
            <span className='w-3 h-3 rounded-full bg-blue-500 shadow-sm shadow-blue-500/30' />
            <span className='text-gray-600 dark:text-gray-300'>
              Sobre stock
            </span>
          </div>
        </div>
      </Card>

      {/* Stats Cards */}
      <div className='grid grid-cols-1 md:grid-cols-4 gap-4'>
        <Card className='p-4'>
          <div className='flex items-center gap-3'>
            <div className='p-2 bg-blue-100 rounded-lg'>
              <Package className='w-5 h-5 text-blue-600' />
            </div>
            <div>
              <p className='text-sm text-gray-500 dark:text-gray-400'>
                Total artículos
              </p>
              <p className='text-xl font-bold'>
                {formatInteger(stats.totalProducts)}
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
              <p className='text-sm text-gray-500 dark:text-gray-400'>
                Por resurtir
              </p>
              <p className='text-xl font-bold text-yellow-600'>
                {formatInteger(stats.lowStock)}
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
              <p className='text-sm text-gray-500 dark:text-gray-400'>
                Sin stock
              </p>
              <p className='text-xl font-bold text-red-600'>
                {formatInteger(stats.outOfStock)}
              </p>
            </div>
          </div>
        </Card>

        <Card className='p-4'>
          <div className='flex items-center gap-3'>
            <div className='p-2 bg-indigo-100 rounded-lg'>
              <TrendingDown className='w-5 h-5 text-indigo-600' />
            </div>
            <div>
              <p className='text-sm text-gray-500 dark:text-gray-400'>
                Gastado en producción
              </p>
              <p className='text-xl font-bold text-indigo-600'>
                {formatNumber(stats.consumedInProduction)}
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
            value={filters.brandId}
            onChange={(e) =>
              setFilters({ ...filters, brandId: e.target.value })
            }
            className='px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg 
                     bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm'
          >
            <option value=''>Todas las marcas</option>
            {brands.map((brand) => (
              <option key={brand.id} value={brand.id}>
                {brand.name}
              </option>
            ))}
          </select>

          <select
            value={filters.entityId}
            onChange={(e) =>
              setFilters({ ...filters, entityId: e.target.value })
            }
            className='px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg 
                     bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm'
          >
            <option value=''>Todos los almacenes</option>
            {availableWarehouses.map((warehouse) => (
              <option key={warehouse.id ?? warehouse.name} value={warehouse.id}>
                {warehouse.name}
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
            <option value='low'>Por resurtir</option>
            <option value='out'>Sin stock</option>
            <option value='over'>Sobre stock</option>
          </select>

          <div className='flex items-center gap-2'>
            <Calendar className='w-4 h-4 text-gray-500' />
            <input
              type='date'
              value={filters.consumptionDateFrom}
              onChange={(e) =>
                setFilters({ ...filters, consumptionDateFrom: e.target.value })
              }
              className='px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg
                     bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm'
            />
            <input
              type='date'
              value={filters.consumptionDateTo}
              onChange={(e) =>
                setFilters({ ...filters, consumptionDateTo: e.target.value })
              }
              className='px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg
                     bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm'
            />
          </div>
        </div>
      </Card>

      <Card className='p-4 space-y-3'>
        <div className='flex items-center justify-between'>
          <div>
            <h2 className='text-base font-semibold text-gray-900 dark:text-white'>
              Sección: Gastado en producción
            </h2>
            <p className='text-sm text-gray-500 dark:text-gray-400'>
              Consumo de insumos por receta en el período seleccionado
            </p>
          </div>
          <div className='text-right'>
            <p className='text-sm text-gray-500 dark:text-gray-400'>Cantidad</p>
            <p className='text-lg font-bold text-indigo-600'>
              {formatNumber(productionTotals.totalConsumedQuantity)}
            </p>
            <p className='text-xs text-gray-500 dark:text-gray-400'>
              Costo: {formatMoney(productionTotals.totalConsumedCost)}
            </p>
          </div>
        </div>

        <div className='overflow-x-auto'>
          <table className='w-full text-sm'>
            <thead className='bg-gray-50 dark:bg-gray-800'>
              <tr>
                <th className='px-4 py-3 text-left'>Artículo</th>
                <th className='px-4 py-3 text-left'>Almacén</th>
                <th className='px-4 py-3 text-right'>Cantidad gastada</th>
                <th className='px-4 py-3 text-right'>Costo</th>
              </tr>
            </thead>
            <tbody className='divide-y divide-gray-200 dark:divide-gray-700'>
              {productionConsumptionReport.slice(0, 12).map((row, index) => {
                const key =
                  row.id ??
                  `${row.entityId ?? row.entity_id ?? "e"}-${row.productId ?? row.product_id ?? "p"}-${index}`;

                return (
                  <tr
                    key={key}
                    className='hover:bg-gray-50 dark:hover:bg-gray-800'
                  >
                    <td className='px-4 py-3 font-medium'>
                      {row.product?.name || "-"}
                    </td>
                    <td className='px-4 py-3 text-gray-500 dark:text-gray-400'>
                      {row.entity?.name || "-"}
                    </td>
                    <td className='px-4 py-3 text-right text-indigo-600 font-semibold'>
                      {formatNumber(
                        Number(
                          row.consumedQuantity ?? row.consumed_quantity ?? 0,
                        ),
                      )}
                    </td>
                    <td className='px-4 py-3 text-right'>
                      {formatMoney(
                        Number(row.consumedCost ?? row.consumed_cost ?? 0),
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {productionConsumptionReport.length === 0 && (
          <div className='text-center py-6 text-sm text-gray-500 dark:text-gray-400'>
            Sin consumo registrado en producción para este período.
          </div>
        )}
      </Card>

      {/* Table */}
      <Card className='overflow-hidden'>
        <div className='overflow-x-auto'>
          <table className='w-full text-sm'>
            <thead className='bg-gray-50 dark:bg-gray-800'>
              <tr>
                <th className='px-4 py-3 text-left'>Código</th>
                <th className='px-4 py-3 text-left'>Artículo</th>
                <th className='px-4 py-3 text-left'>Marca</th>
                <th className='px-4 py-3 text-left'>Categoría</th>
                <th className='px-4 py-3 text-left'>Almacén</th>
                <th className='px-4 py-3 text-right'>Stock</th>
                <th className='px-4 py-3 text-right'>Gastado prod.</th>
                <th className='px-4 py-3 text-right'>Mín/Máx</th>
                <th className='px-4 py-3 text-center'>Estado</th>
              </tr>
            </thead>
            <tbody className='divide-y divide-gray-200 dark:divide-gray-700'>
              {filteredStock.map((item, index) => {
                const status = getStockStatus(item);
                const StatusIcon = status.icon;
                const rowKey =
                  item.id ??
                  `${item.productId ?? item.product?.id ?? "p"}-${item.entityId ?? item.entity_id ?? "e"}-${item.lotNumber ?? item.lot_number ?? "lot"}-${index}`;

                return (
                  <motion.tr
                    key={rowKey}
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
                      {item.product?.brand?.name || "-"}
                    </td>
                    <td className='px-4 py-3 text-gray-500 dark:text-gray-400'>
                      {item.product?.category?.name || "-"}
                    </td>
                    <td className='px-4 py-3 text-gray-500 dark:text-gray-400'>
                      {item.entity?.name &&
                      item.entity?.branch?.enterprise?.name
                        ? `${item.entity.name} - ${item.entity.branch.enterprise.name}`
                        : item.entity?.name ||
                          item.entity?.branch?.enterprise?.name ||
                          "-"}
                    </td>
                    <td className='px-4 py-3 text-right font-medium'>
                      <span className='inline-flex items-center gap-2'>
                        <span
                          className={`w-2.5 h-2.5 rounded-full ${
                            status.tone === "red"
                              ? "bg-red-500 shadow-sm shadow-red-500/30"
                              : status.tone === "yellow"
                                ? "bg-yellow-400 shadow-sm shadow-yellow-400/30"
                                : status.tone === "blue"
                                  ? "bg-blue-500 shadow-sm shadow-blue-500/30"
                                  : "bg-emerald-500 shadow-sm shadow-emerald-500/30"
                          }`}
                        />
                        <span
                          className={
                            status.tone === "red"
                              ? "text-red-600"
                              : status.tone === "yellow"
                                ? "text-yellow-600"
                                : status.tone === "blue"
                                  ? "text-blue-600"
                                  : "text-emerald-600"
                          }
                        >
                          {formatNumber(item.totalQuantity)}
                        </span>
                      </span>
                      <span className='text-gray-400 ml-1'>
                        {item.product?.unit?.abbreviation}
                      </span>
                    </td>
                    <td className='px-4 py-3 text-right text-indigo-600 font-medium'>
                      {formatNumber(
                        Number(
                          item.productionConsumedQuantity ??
                            item.production_consumed_quantity ??
                            0,
                        ),
                      )}
                    </td>
                    <td className='px-4 py-3 text-right text-gray-500 dark:text-gray-400 text-xs'>
                      {formatNumber(item.product?.minStock)} /{" "}
                      {item.product?.maxStock
                        ? formatNumber(item.product?.maxStock)
                        : "∞"}
                    </td>
                    <td className='px-4 py-3 text-center'>
                      <Badge
                        color={status.tone}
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
            <p className='text-gray-500 dark:text-gray-400'>
              No hay datos de stock
            </p>
          </div>
        )}
      </Card>
    </div>
  );
}

export default StockView;
