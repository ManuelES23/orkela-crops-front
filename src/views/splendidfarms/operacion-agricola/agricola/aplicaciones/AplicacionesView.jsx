import { Beaker, Construction } from "lucide-react";
import { useWorkspace } from "../../../../../contexts/WorkspaceContext";
import { Card, DynamicIcon } from "../../../../../components/sistema";

export function AplicacionesView() {
  const { submodule } = useWorkspace();

  return (
    <div className='container mx-auto px-4 md:px-6 py-6 space-y-6'>
      {/* Header */}
      <div className='flex items-center gap-4'>
        <div className='p-3 bg-linear-to-br from-rose-500 to-rose-600 rounded-xl shadow-lg shadow-rose-500/25'>
          <DynamicIcon
            name={submodule?.icon || "Beaker"}
            className='w-8 h-8 text-white'
          />
        </div>
        <div>
          <h1 className='text-3xl font-bold text-gray-900 dark:text-white'>
            {submodule?.name || "Aplicaciones"}
          </h1>
          <p className='text-gray-600 dark:text-gray-400 mt-1'>
            Registro de aplicaciones de agroquímicos y fertilizantes
          </p>
        </div>
      </div>

      {/* Placeholder */}
      <Card className='p-16 text-center'>
        <Construction className='w-16 h-16 mx-auto mb-4 text-rose-400 opacity-60' />
        <h2 className='text-xl font-semibold text-gray-700 dark:text-gray-300 mb-2'>
          Módulo en Desarrollo
        </h2>
        <p className='text-gray-500 dark:text-gray-400 max-w-md mx-auto'>
          Las aplicaciones permitirán registrar el uso de agroquímicos y
          fertilizantes por lote/etapa, controlar dosis, fechas de aplicación y
          generar trazabilidad completa.
        </p>
      </Card>
    </div>
  );
}

export default AplicacionesView;
