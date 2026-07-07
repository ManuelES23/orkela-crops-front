import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  ClipboardList,
  Search,
  Download,
  Filter,
  ArrowDownLeft,
  ArrowUpRight,
  RefreshCcw,
  Calendar,
  Package,
} from "lucide-react";
import { useInventoryReports } from "../../../../../hooks/splendidfarms/inventory/reportes";
import { useProducts } from "../../../../../hooks/splendidfarms/inventory/catalogos";
import { useMovementTypes } from "../../../../../hooks/splendidfarms/inventory/operaciones";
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

export function MovimientosView() {
  const {
    movementsReport,
    loading,
    fetchMovementsReport,
    fetchProductKardex,
    productKardex,
    producers,
    fetchProducers,
    producerKardex,
    fetchProducerKardex,
  } = useInventoryReports();
  const { products, fetchProducts } = useProducts();
  const { movementTypes, fetchMovementTypes } = useMovementTypes();

  const [search, setSearch] = useState("");
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [selectedProducer, setSelectedProducer] = useState(null);
  const [filters, setFilters] = useState({
    startDate: new Date(new Date().setDate(new Date().getDate() - 30))
      .toISOString()
      .split("T")[0],
    endDate: new Date().toISOString().split("T")[0],
    movementTypeId: "",
    productId: "",
  });

  useEffect(() => {
    fetchProducts({ activeOnly: true });
    fetchMovementTypes();
    fetchProducers();
  }, [fetchProducts, fetchMovementTypes, fetchProducers]);

  useEffect(() => {
    fetchMovementsReport({
      startDate: filters.startDate,
      endDate: filters.endDate,
      movementTypeId: filters.movementTypeId || undefined,
    });
  }, [
    fetchMovementsReport,
    filters.startDate,
    filters.endDate,
    filters.movementTypeId,
  ]);

  const handleProductSelect = (productId) => {
    if (productId) {
      setSelectedProducer(null);
      setSelectedProduct(products.find((p) => p.id == productId));
      fetchProductKardex(productId, {
        dateFrom: filters.startDate,
        dateTo: filters.endDate,
      });
    } else {
      setSelectedProduct(null);
    }
  };

  const handleProducerSelect = (producerId) => {
    if (producerId) {
      setSelectedProduct(null);
      setSelectedProducer(producers.find((p) => p.id == producerId));
      fetchProducerKardex(producerId, {
        dateFrom: filters.startDate,
        dateTo: filters.endDate,
      });
    } else {
      setSelectedProducer(null);
    }
  };

  const handleExport = () => {
    const data = selectedProduct
      ? productKardex
      : selectedProducer
        ? producerKardex
        : movementsReport;
    const headers =
      selectedProduct || selectedProducer
        ? [
            "Fecha",
            "Artículo",
            "Tipo",
            "Referencia",
            "Entrada",
            "Salida",
            "Saldo",
            "Costo",
            "Valor Saldo",
          ]
        : [
            "Fecha",
            "Número",
            "Tipo",
            "Referencia",
            "Artículos",
            "Valor",
            "Estado",
          ];

    const rows = data.map((item) => {
      if (selectedProduct || selectedProducer) {
        return [
          item.movementDate
            ? new Date(item.movementDate).toLocaleDateString()
            : item.createdAt
              ? new Date(item.createdAt).toLocaleDateString()
              : "-",
          item.product?.name || "-",
          item.transactionType,
          item.documentNumber || item.referenceNumber || "-",
          item.transactionType === "increase" ? item.quantity : "",
          item.transactionType === "decrease" ? item.quantity : "",
          item.balanceQuantity,
          formatMoney(item.unitCost),
          formatMoney(item.balanceValue),
        ];
      } else {
        return [
          item.referenceDate
            ? new Date(item.referenceDate).toLocaleDateString()
            : "-",
          item.movementNumber,
          item.movementType?.name,
          item.referenceNumber || "-",
          item.details?.length || 0,
          formatMoney(item.totalValue),
          item.status,
        ];
      }
    });

    const csv = [headers, ...rows].map((row) => row.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `movimientos_${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
  };

  const movements = movementsReport || [];
  const kardexData = selectedProducer
    ? producerKardex || []
    : productKardex || [];

  // Estadísticas
  const stats =
    selectedProduct || selectedProducer
      ? {
          totalEntries: kardexData
            .filter((k) => k.transactionType === "increase")
            .reduce((sum, k) => sum + (k.quantity || 0), 0),
          totalExits: kardexData
            .filter((k) => k.transactionType === "decrease")
            .reduce((sum, k) => sum + (k.quantity || 0), 0),
          currentBalance:
            kardexData.length > 0
              ? kardexData[kardexData.length - 1].balanceQuantity
              : 0,
          currentValue:
            kardexData.length > 0
              ? kardexData[kardexData.length - 1].balanceValue
              : 0,
        }
      : {
          totalMovements: movements.length,
          entries: movements.filter((m) => m.movementType?.direction === "in")
            .length,
          exits: movements.filter((m) => m.movementType?.direction === "out")
            .length,
          totalValue: movements
            .filter((m) => m.status === "approved")
            .reduce((sum, m) => sum + (m.totalValue || 0), 0),
        };

  if (loading && movements.length === 0 && kardexData.length === 0) {
    return <LoadingScreen message='Cargando reporte de movimientos...' />;
  }

  return (
    <div className='p-6 space-y-6'>
      {/* Header */}
      <div className='flex items-center justify-between'>
        <div className='flex items-center gap-3'>
          <div className='p-2 bg-cyan-100 dark:bg-cyan-900 rounded-lg'>
            <ClipboardList className='w-6 h-6 text-cyan-600 dark:text-cyan-400' />
          </div>
          <div>
            <h1 className='text-2xl font-bold text-gray-900 dark:text-white'>
              {selectedProduct
                ? `Kardex: ${selectedProduct.name}`
                : selectedProducer
                  ? `Kardex por Productor: ${selectedProducer.nombre}`
                  : "Reporte de Movimientos"}
            </h1>
            <p className='text-sm text-gray-500 dark:text-gray-400'>
              {selectedProduct
                ? "Historial de entradas y salidas del artículo"
                : selectedProducer
                  ? "Historial de movimientos de inventario asociados al productor"
                  : "Historial de movimientos de inventario"}
            </p>
          </div>
        </div>

        <div className='flex gap-2'>
          {(selectedProduct || selectedProducer) && (
            <Button
              onClick={() => {
                handleProductSelect(null);
                handleProducerSelect(null);
              }}
              variant='secondary'
            >
              Ver todos
            </Button>
          )}
          <Button onClick={handleExport} variant='primary'>
            <Download className='w-4 h-4 mr-2' />
            Exportar
          </Button>
        </div>
      </div>

      {/* Filtros */}
      <Card className='p-4'>
        <div className='flex flex-wrap items-end gap-4'>
          <div>
            <label className='block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1'>
              Desde
            </label>
            <input
              type='date'
              value={filters.startDate}
              onChange={(e) =>
                setFilters({ ...filters, startDate: e.target.value })
              }
              className='px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg 
                       bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm'
            />
          </div>
          <div>
            <label className='block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1'>
              Hasta
            </label>
            <input
              type='date'
              value={filters.endDate}
              onChange={(e) =>
                setFilters({ ...filters, endDate: e.target.value })
              }
              className='px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg 
                       bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm'
            />
          </div>

          <div className='flex-1 min-w-[200px]'>
            <label className='block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1'>
              Artículo (ver kardex individual)
            </label>
            <select
              value={selectedProduct?.id || ""}
              onChange={(e) => handleProductSelect(e.target.value)}
              className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg 
                       bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm'
            >
              <option value=''>-- Ver todos los movimientos --</option>
              {products
                .filter((p) => p.trackInventory)
                .map((product) => (
                  <option key={product.id} value={product.id}>
                    {product.code} - {product.name}
                  </option>
                ))}
            </select>
          </div>

          <div className='flex-1 min-w-[200px]'>
            <label className='block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1'>
              Productor (kardex por productor)
            </label>
            <select
              value={selectedProducer?.id || ""}
              onChange={(e) => handleProducerSelect(e.target.value)}
              className='w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg 
                       bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm'
            >
              <option value=''>-- Ver todos los movimientos --</option>
              {producers.map((producer) => (
                <option key={producer.id} value={producer.id}>
                  {producer.nombre}
                  {producer.apellido ? ` ${producer.apellido}` : ""}
                </option>
              ))}
            </select>
          </div>

          {!selectedProduct && !selectedProducer && (
            <div>
              <label className='block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1'>
                Tipo
              </label>
              <select
                value={filters.movementTypeId}
                onChange={(e) =>
                  setFilters({ ...filters, movementTypeId: e.target.value })
                }
                className='px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg 
                         bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm'
              >
                <option value=''>Todos</option>
                {movementTypes.map((type) => (
                  <option key={type.id} value={type.id}>
                    {type.name}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>
      </Card>

      {/* Stats Cards */}
      <div className='grid grid-cols-1 md:grid-cols-4 gap-4'>
        {selectedProduct ? (
          <>
            <Card className='p-4'>
              <div className='flex items-center gap-3'>
                <div className='p-2 bg-green-100 rounded-lg'>
                  <ArrowDownLeft className='w-5 h-5 text-green-600' />
                </div>
                <div>
                  <p className='text-sm text-gray-500 dark:text-gray-400'>
                    Total entradas
                  </p>
                  <p className='text-xl font-bold text-green-600'>
                    +{stats.totalEntries}
                  </p>
                </div>
              </div>
            </Card>
            <Card className='p-4'>
              <div className='flex items-center gap-3'>
                <div className='p-2 bg-red-100 rounded-lg'>
                  <ArrowUpRight className='w-5 h-5 text-red-600' />
                </div>
                <div>
                  <p className='text-sm text-gray-500 dark:text-gray-400'>
                    Total salidas
                  </p>
                  <p className='text-xl font-bold text-red-600'>
                    -{formatNumber(stats.totalExits)}
                  </p>
                </div>
              </div>
            </Card>
            <Card className='p-4'>
              <div className='flex items-center gap-3'>
                <div className='p-2 bg-blue-100 rounded-lg'>
                  <Package className='w-5 h-5 text-blue-600' />
                </div>
                <div>
                  <p className='text-sm text-gray-500 dark:text-gray-400'>
                    Saldo actual
                  </p>
                  <p className='text-xl font-bold'>
                    {formatNumber(stats.currentBalance)}
                  </p>
                </div>
              </div>
            </Card>
            <Card className='p-4'>
              <div className='flex items-center gap-3'>
                <div className='p-2 bg-emerald-100 rounded-lg'>
                  <ClipboardList className='w-5 h-5 text-emerald-600' />
                </div>
                <div>
                  <p className='text-sm text-gray-500 dark:text-gray-400'>
                    Valor actual
                  </p>
                  <p className='text-xl font-bold text-emerald-600'>
                    {formatMoney(stats.currentValue)}
                  </p>
                </div>
              </div>
            </Card>
          </>
        ) : (
          <>
            <Card className='p-4'>
              <div className='flex items-center gap-3'>
                <div className='p-2 bg-blue-100 rounded-lg'>
                  <ClipboardList className='w-5 h-5 text-blue-600' />
                </div>
                <div>
                  <p className='text-sm text-gray-500 dark:text-gray-400'>
                    Total movimientos
                  </p>
                  <p className='text-xl font-bold'>
                    {formatInteger(stats.totalMovements)}
                  </p>
                </div>
              </div>
            </Card>
            <Card className='p-4'>
              <div className='flex items-center gap-3'>
                <div className='p-2 bg-green-100 rounded-lg'>
                  <ArrowDownLeft className='w-5 h-5 text-green-600' />
                </div>
                <div>
                  <p className='text-sm text-gray-500 dark:text-gray-400'>
                    Entradas
                  </p>
                  <p className='text-xl font-bold text-green-600'>
                    {formatInteger(stats.entries)}
                  </p>
                </div>
              </div>
            </Card>
            <Card className='p-4'>
              <div className='flex items-center gap-3'>
                <div className='p-2 bg-red-100 rounded-lg'>
                  <ArrowUpRight className='w-5 h-5 text-red-600' />
                </div>
                <div>
                  <p className='text-sm text-gray-500 dark:text-gray-400'>
                    Salidas
                  </p>
                  <p className='text-xl font-bold text-red-600'>
                    {formatInteger(stats.exits)}
                  </p>
                </div>
              </div>
            </Card>
            <Card className='p-4'>
              <div className='flex items-center gap-3'>
                <div className='p-2 bg-emerald-100 rounded-lg'>
                  <ClipboardList className='w-5 h-5 text-emerald-600' />
                </div>
                <div>
                  <p className='text-sm text-gray-500 dark:text-gray-400'>
                    Valor total
                  </p>
                  <p className='text-xl font-bold text-emerald-600'>
                    {formatMoney(stats.totalValue)}
                  </p>
                </div>
              </div>
            </Card>
          </>
        )}
      </div>

      {/* Table */}
      <Card className='overflow-hidden'>
        <div className='overflow-x-auto'>
          {selectedProduct || selectedProducer ? (
            // Tabla Kardex
            <table className='w-full text-sm'>
              <thead className='bg-gray-50 dark:bg-gray-800'>
                <tr>
                  <th className='px-4 py-3 text-left'>Fecha</th>
                  <th className='px-4 py-3 text-left'>Artículo</th>
                  <th className='px-4 py-3 text-left'>Tipo</th>
                  <th className='px-4 py-3 text-left'>Referencia</th>
                  <th className='px-4 py-3 text-right text-green-600'>
                    Entrada
                  </th>
                  <th className='px-4 py-3 text-right text-red-600'>Salida</th>
                  <th className='px-4 py-3 text-right'>Saldo</th>
                  <th className='px-4 py-3 text-right'>Costo unit.</th>
                  <th className='px-4 py-3 text-right'>Valor saldo</th>
                </tr>
              </thead>
              <tbody className='divide-y divide-gray-200 dark:divide-gray-700'>
                {kardexData.map((item, index) => (
                  <motion.tr
                    key={index}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className='hover:bg-gray-50 dark:hover:bg-gray-800'
                  >
                    <td className='px-4 py-3'>
                      {item.movementDate
                        ? new Date(item.movementDate).toLocaleDateString()
                        : item.createdAt
                          ? new Date(item.createdAt).toLocaleDateString()
                          : "-"}
                    </td>
                    <td className='px-4 py-3'>{item.product?.name || "-"}</td>
                    <td className='px-4 py-3'>
                      <div className='flex items-center gap-2'>
                        {item.transactionType === "increase" ? (
                          <ArrowDownLeft className='w-4 h-4 text-green-600' />
                        ) : (
                          <ArrowUpRight className='w-4 h-4 text-red-600' />
                        )}
                        {item.transactionType}
                      </div>
                    </td>
                    <td className='px-4 py-3 text-gray-500 dark:text-gray-400'>
                      {item.documentNumber || item.referenceNumber || "-"}
                    </td>
                    <td className='px-4 py-3 text-right text-green-600 font-medium'>
                      {item.transactionType === "increase"
                        ? `+${formatNumber(item.quantity)}`
                        : ""}
                    </td>
                    <td className='px-4 py-3 text-right text-red-600 font-medium'>
                      {item.transactionType === "decrease"
                        ? `-${formatNumber(item.quantity)}`
                        : ""}
                    </td>
                    <td className='px-4 py-3 text-right font-medium'>
                      {formatNumber(item.balanceQuantity)}
                    </td>
                    <td className='px-4 py-3 text-right'>
                      {formatMoney(item.unitCost || 0)}
                    </td>
                    <td className='px-4 py-3 text-right font-medium text-emerald-600'>
                      {formatMoney(item.balanceValue || 0)}
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          ) : (
            // Tabla Movimientos
            <table className='w-full text-sm'>
              <thead className='bg-gray-50 dark:bg-gray-800'>
                <tr>
                  <th className='px-4 py-3 text-left'>Fecha</th>
                  <th className='px-4 py-3 text-left'>Número</th>
                  <th className='px-4 py-3 text-left'>Tipo</th>
                  <th className='px-4 py-3 text-left'>Referencia</th>
                  <th className='px-4 py-3 text-center'>Artículos</th>
                  <th className='px-4 py-3 text-right'>Valor</th>
                  <th className='px-4 py-3 text-center'>Estado</th>
                </tr>
              </thead>
              <tbody className='divide-y divide-gray-200 dark:divide-gray-700'>
                {movements.map((movement) => (
                  <motion.tr
                    key={movement.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className='hover:bg-gray-50 dark:hover:bg-gray-800'
                  >
                    <td className='px-4 py-3'>
                      {movement.referenceDate
                        ? new Date(movement.referenceDate).toLocaleDateString()
                        : "-"}
                    </td>
                    <td className='px-4 py-3 font-mono'>
                      {movement.movementNumber}
                    </td>
                    <td className='px-4 py-3'>
                      <div className='flex items-center gap-2'>
                        {movement.movementType?.direction === "in" ? (
                          <ArrowDownLeft className='w-4 h-4 text-green-600' />
                        ) : (
                          <ArrowUpRight className='w-4 h-4 text-red-600' />
                        )}
                        {movement.movementType?.name}
                      </div>
                    </td>
                    <td className='px-4 py-3 text-gray-500 dark:text-gray-400'>
                      {movement.referenceNumber || "-"}
                    </td>
                    <td className='px-4 py-3 text-center'>
                      <Badge color='gray'>
                        {movement.details?.length || 0}
                      </Badge>
                    </td>
                    <td className='px-4 py-3 text-right font-medium'>
                      {formatMoney(movement.totalValue || 0)}
                    </td>
                    <td className='px-4 py-3 text-center'>
                      <Badge
                        color={
                          movement.status === "approved"
                            ? "green"
                            : movement.status === "cancelled"
                              ? "red"
                              : "yellow"
                        }
                      >
                        {movement.status}
                      </Badge>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {(((selectedProduct || selectedProducer) && kardexData.length === 0) ||
          (!selectedProduct &&
            !selectedProducer &&
            movements.length === 0)) && (
          <div className='p-12 text-center'>
            <ClipboardList className='w-16 h-16 mx-auto mb-4 text-gray-300' />
            <p className='text-gray-500 dark:text-gray-400'>
              No hay movimientos en el período seleccionado
            </p>
          </div>
        )}
      </Card>
    </div>
  );
}

export default MovimientosView;
