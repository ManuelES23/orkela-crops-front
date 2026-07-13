import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  Factory,
  Calendar,
  Download,
  RefreshCcw,
  TrendingDown,
  Package,
  DollarSign,
} from "lucide-react";
import { useInventoryReports } from "../../../../../hooks/splendidfarms/inventory/reportes";
import {
  useBrands,
  useProductCategories,
} from "../../../../../hooks/splendidfarms/inventory/catalogos";
import {
  Card,
  Button,
  SearchBar,
  LoadingScreen,
} from "../../../../../components/sistema";
import {
  formatInteger,
  formatMoney,
  formatNumber,
} from "../../../../../utils/numberFormat";

export function GastoProduccionView() {
  const {
    loading,
    productionConsumptionReport,
    fetchProductionConsumptionReport,
  } = useInventoryReports();
  const { categories, fetchCategories } = useProductCategories();
  const { brands, fetchBrands } = useBrands();

  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState({
    dateFrom: "",
    dateTo: "",
    categoryId: "",
    brandId: "",
    entityId: "",
  });
  const [totals, setTotals] = useState({
    totalRows: 0,
    totalProducts: 0,
    totalEntities: 0,
    totalConsumedQuantity: 0,
    totalConsumedCost: 0,
  });

  useEffect(() => {
    fetchCategories({ activeOnly: true });
    fetchBrands({ active_only: true });
  }, [fetchCategories, fetchBrands]);

  useEffect(() => {
    fetchProductionConsumptionReport({
      dateFrom: filters.dateFrom || undefined,
      dateTo: filters.dateTo || undefined,
      categoryId: filters.categoryId || undefined,
      brandId: filters.brandId || undefined,
      entityId: filters.entityId || undefined,
    }).then((result) => {
      const payloadTotals = result?.totals || {};
      setTotals({
        totalRows: Number(
          payloadTotals.totalRows ?? payloadTotals.total_rows ?? 0,
        ),
        totalProducts: Number(
          payloadTotals.totalProducts ?? payloadTotals.total_products ?? 0,
        ),
        totalEntities: Number(
          payloadTotals.totalEntities ?? payloadTotals.total_entities ?? 0,
        ),
        totalConsumedQuantity: Number(
          payloadTotals.totalConsumedQuantity ??
            payloadTotals.total_consumed_quantity ??
            0,
        ),
        totalConsumedCost: Number(
          payloadTotals.totalConsumedCost ??
            payloadTotals.total_consumed_cost ??
            0,
        ),
      });
    });
  }, [
    fetchProductionConsumptionReport,
    filters.dateFrom,
    filters.dateTo,
    filters.categoryId,
    filters.brandId,
    filters.entityId,
  ]);

  const rows = productionConsumptionReport || [];

  const availableWarehouses = useMemo(() => {
    return Array.from(
      new Map(
        rows
          .filter(
            (item) => item.entityId || item.entity?.id || item.entity?.name,
          )
          .map((item) => {
            const id = item.entityId ?? item.entity?.id;
            const name =
              item.entity?.name || item.entityName || `Almacén ${id ?? "N/D"}`;
            return [String(id ?? name), { id, name }];
          }),
      ).values(),
    ).sort((a, b) => a.name.localeCompare(b.name));
  }, [rows]);

  const filteredRows = useMemo(() => {
    const q = search.toLowerCase();
    return rows.filter((row) => {
      const productName = (row.product?.name || "").toLowerCase();
      const productCode = (row.product?.code || "").toLowerCase();
      const articleBrand = (row.product?.brand?.name || "").toLowerCase();
      const entityName = (row.entity?.name || "").toLowerCase();
      const productionBrand = (
        row.productionBrand ||
        row.production_brand ||
        ""
      ).toLowerCase();

      return (
        productName.includes(q) ||
        productCode.includes(q) ||
        articleBrand.includes(q) ||
        entityName.includes(q) ||
        productionBrand.includes(q)
      );
    });
  }, [rows, search]);

  const handleRefresh = () => {
    fetchProductionConsumptionReport({
      dateFrom: filters.dateFrom || undefined,
      dateTo: filters.dateTo || undefined,
      categoryId: filters.categoryId || undefined,
      brandId: filters.brandId || undefined,
      entityId: filters.entityId || undefined,
    });
  };

  const handleExport = () => {
    const headers = [
      "Código",
      "Artículo",
      "Marca artículo",
      "Marca producción",
      "Categoría",
      "Almacén",
      "Cantidad gastada",
      "Costo gastado",
    ];

    const csvRows = filteredRows.map((item) => [
      item.product?.code || "",
      item.product?.name || "",
      item.product?.brand?.name || "-",
      item.productionBrand || item.production_brand || "SIN MARCA",
      item.product?.category?.name || "-",
      item.entity?.name || "-",
      Number(item.consumedQuantity ?? item.consumed_quantity ?? 0),
      Number(item.consumedCost ?? item.consumed_cost ?? 0),
    ]);

    const csv = [headers, ...csvRows].map((row) => row.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `gasto_produccion_${new Date().toISOString().split("T")[0]}.csv`;
    link.click();
    window.URL.revokeObjectURL(url);
  };

  if (loading && rows.length === 0) {
    return <LoadingScreen message='Cargando gasto en producción...' />;
  }

  return (
    <div className='p-6 space-y-6'>
      <div className='flex items-center justify-between'>
        <div className='flex items-center gap-3'>
          <div className='p-2 bg-indigo-100 dark:bg-indigo-900 rounded-lg'>
            <Factory className='w-6 h-6 text-indigo-600 dark:text-indigo-400' />
          </div>
          <div>
            <h1 className='text-2xl font-bold text-gray-900 dark:text-white'>
              Gasto en Producción
            </h1>
            <p className='text-sm text-gray-500 dark:text-gray-400'>
              Consumo de insumos de inventario por producción de empaque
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

      <div className='grid grid-cols-1 md:grid-cols-4 gap-4'>
        <Card className='p-4'>
          <div className='flex items-center gap-3'>
            <div className='p-2 bg-blue-100 rounded-lg'>
              <Package className='w-5 h-5 text-blue-600' />
            </div>
            <div>
              <p className='text-sm text-gray-500 dark:text-gray-400'>
                Productos
              </p>
              <p className='text-xl font-bold'>
                {formatInteger(totals.totalProducts)}
              </p>
            </div>
          </div>
        </Card>

        <Card className='p-4'>
          <div className='flex items-center gap-3'>
            <div className='p-2 bg-amber-100 rounded-lg'>
              <Factory className='w-5 h-5 text-amber-600' />
            </div>
            <div>
              <p className='text-sm text-gray-500 dark:text-gray-400'>
                Almacenes
              </p>
              <p className='text-xl font-bold'>
                {formatInteger(totals.totalEntities)}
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
                Cantidad gastada
              </p>
              <p className='text-xl font-bold text-indigo-600'>
                {formatNumber(totals.totalConsumedQuantity)}
              </p>
            </div>
          </div>
        </Card>

        <Card className='p-4'>
          <div className='flex items-center gap-3'>
            <div className='p-2 bg-emerald-100 rounded-lg'>
              <DollarSign className='w-5 h-5 text-emerald-600' />
            </div>
            <div>
              <p className='text-sm text-gray-500 dark:text-gray-400'>
                Costo gastado
              </p>
              <p className='text-xl font-bold text-emerald-600'>
                {formatMoney(totals.totalConsumedCost)}
              </p>
            </div>
          </div>
        </Card>
      </div>

      <Card className='p-4'>
        <div className='flex flex-wrap items-end gap-4'>
          <div className='flex-1 min-w-[220px]'>
            <SearchBar
              value={search}
              onChange={setSearch}
              placeholder='Buscar por artículo, código, marca o almacén...'
            />
          </div>

          <div className='flex items-center gap-2'>
            <Calendar className='w-4 h-4 text-gray-500' />
            <input
              type='date'
              value={filters.dateFrom}
              onChange={(e) =>
                setFilters({ ...filters, dateFrom: e.target.value })
              }
              className='px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg
                     bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm'
            />
            <input
              type='date'
              value={filters.dateTo}
              onChange={(e) =>
                setFilters({ ...filters, dateTo: e.target.value })
              }
              className='px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg
                     bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm'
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
        </div>
      </Card>

      <Card className='overflow-hidden'>
        <div className='overflow-x-auto'>
          <table className='w-full text-sm'>
            <thead className='bg-gray-50 dark:bg-gray-800'>
              <tr>
                <th className='px-4 py-3 text-left'>Código</th>
                <th className='px-4 py-3 text-left'>Artículo</th>
                <th className='px-4 py-3 text-left'>Marca artículo</th>
                <th className='px-4 py-3 text-left'>Marca producción</th>
                <th className='px-4 py-3 text-left'>Categoría</th>
                <th className='px-4 py-3 text-left'>Almacén</th>
                <th className='px-4 py-3 text-right'>Cantidad gastada</th>
                <th className='px-4 py-3 text-right'>Costo gastado</th>
              </tr>
            </thead>
            <tbody className='divide-y divide-gray-200 dark:divide-gray-700'>
              {filteredRows.map((row, index) => (
                <motion.tr
                  key={`${row.entityId ?? row.entity_id ?? "e"}-${row.productId ?? row.product_id ?? "p"}-${index}`}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className='hover:bg-gray-50 dark:hover:bg-gray-800'
                >
                  <td className='px-4 py-3 font-mono text-sm'>
                    {row.product?.code || "-"}
                  </td>
                  <td className='px-4 py-3 font-medium'>
                    {row.product?.name || "-"}
                  </td>
                  <td className='px-4 py-3 text-gray-500 dark:text-gray-400'>
                    {row.product?.brand?.name || "-"}
                  </td>
                  <td className='px-4 py-3 text-gray-500 dark:text-gray-400'>
                    {row.productionBrand || row.production_brand || "SIN MARCA"}
                  </td>
                  <td className='px-4 py-3 text-gray-500 dark:text-gray-400'>
                    {row.product?.category?.name || "-"}
                  </td>
                  <td className='px-4 py-3 text-gray-500 dark:text-gray-400'>
                    {row.entity?.name || "-"}
                  </td>
                  <td className='px-4 py-3 text-right font-semibold text-indigo-600'>
                    {formatNumber(
                      Number(
                        row.consumedQuantity ?? row.consumed_quantity ?? 0,
                      ),
                    )}
                  </td>
                  <td className='px-4 py-3 text-right font-semibold text-emerald-600'>
                    {formatMoney(
                      Number(row.consumedCost ?? row.consumed_cost ?? 0),
                    )}
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredRows.length === 0 && (
          <div className='p-12 text-center'>
            <Factory className='w-16 h-16 mx-auto mb-4 text-gray-300' />
            <p className='text-gray-500 dark:text-gray-400'>
              No hay gasto de producción en el período seleccionado
            </p>
          </div>
        )}
      </Card>
    </div>
  );
}

export default GastoProduccionView;
