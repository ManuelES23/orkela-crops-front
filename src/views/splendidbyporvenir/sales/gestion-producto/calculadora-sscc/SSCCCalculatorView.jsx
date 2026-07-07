import { useMemo, useState } from "react";
import {
  AlertCircle,
  Barcode,
  Calculator,
  CheckCircle2,
  Hash,
  PackageSearch,
} from "lucide-react";
import { useWorkspace } from "../../../../../contexts/WorkspaceContext";
import {
  calculateGS1CheckDigit,
  generateSSCC,
  getSSCCSerialLength,
} from "../../../../../utils";

const onlyDigits = (value) => value.replace(/\D/g, "");

export function SSCCCalculatorView() {
  const { module, submodule } = useWorkspace();
  const [companyPrefix, setCompanyPrefix] = useState("0853532007");
  const [extensionDigit, setExtensionDigit] = useState("0");
  const [serialReference, setSerialReference] = useState("1");

  const derivedSSCC = useMemo(() => {
    const prefix = onlyDigits(companyPrefix);
    const serial = onlyDigits(serialReference);
    const ext = onlyDigits(extensionDigit).slice(0, 1);
    const serialLength = getSSCCSerialLength(prefix, ext || "0");

    if (!prefix || !ext) {
      return {
        base17: "",
        checkDigit: "",
        sscc: "",
        serialLength,
        paddedSerialReference: "",
        error: "Completa el prefijo de empresa y el digito de extension.",
      };
    }

    try {
      const sscc = generateSSCC(prefix, ext, serial);
      const base17 = sscc.slice(0, 17);

      return {
        base17,
        checkDigit: calculateGS1CheckDigit(base17),
        sscc,
        serialLength,
        paddedSerialReference: base17.slice(1 + prefix.length),
        error: "",
      };
    } catch (error) {
      return {
        base17: "",
        checkDigit: "",
        sscc: "",
        serialLength,
        paddedSerialReference: serialLength ? serial.padStart(serialLength, "0") : "",
        error: error instanceof Error ? error.message : "No fue posible generar el SSCC.",
      };
    }
  }, [companyPrefix, extensionDigit, serialReference]);

  return (
    <div className='min-h-[calc(100vh-8rem)] bg-gray-50 p-4 dark:bg-gray-900 sm:p-6'>
      <div className='mx-auto max-w-5xl space-y-6'>
        <div className='rounded-2xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800'>
          <div className='flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between'>
            <div>
              <p className='text-xs font-semibold uppercase tracking-[0.14em] text-blue-600 dark:text-blue-400'>
                Splendid by Porvenir · Ventas
              </p>
              <h1 className='mt-2 flex items-center gap-2 text-2xl font-semibold text-gray-900 dark:text-white'>
                <Calculator className='h-6 w-6 text-blue-600 dark:text-blue-400' />
                {submodule?.name || "Calculadora SSCC"}
              </h1>
              <p className='mt-2 text-sm text-gray-600 dark:text-gray-300'>
                Calcula codigos SSCC con validacion de entrada y digito verificador GS1 Mod10.
              </p>
            </div>
            <div className='inline-flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm font-medium text-emerald-700 dark:border-emerald-700/50 dark:bg-emerald-900/20 dark:text-emerald-300'>
              <CheckCircle2 className='h-4 w-4' />
              Permisos listos para configurar
            </div>
          </div>
        </div>

        <div className='grid grid-cols-1 gap-6 lg:grid-cols-3'>
          <div className='rounded-2xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-700 dark:bg-gray-800 lg:col-span-2'>
            <h2 className='mb-4 flex items-center gap-2 text-lg font-semibold text-gray-900 dark:text-white'>
              <PackageSearch className='h-5 w-5 text-blue-600 dark:text-blue-400' />
              Parametros iniciales
            </h2>

            <div className='grid grid-cols-1 gap-4 md:grid-cols-2'>
              <div className='md:col-span-2'>
                <label
                  htmlFor='companyPrefix'
                  className='mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300'
                >
                  GS1 Company Prefix
                </label>
                <input
                  id='companyPrefix'
                  type='text'
                  value={companyPrefix}
                  onChange={(event) => setCompanyPrefix(onlyDigits(event.target.value))}
                  placeholder='Ej. 0853532007'
                  className='w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 outline-none focus:ring-2 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-900 dark:text-white'
                />
                <p className='mt-1 text-xs text-gray-500 dark:text-gray-400'>
                  Prefijo configurado para la empresa: 0853532007.
                </p>
              </div>

              <div>
                <label
                  htmlFor='extensionDigit'
                  className='mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300'
                >
                  Extension Digit
                </label>
                <input
                  id='extensionDigit'
                  type='text'
                  value={extensionDigit}
                  onChange={(event) => setExtensionDigit(onlyDigits(event.target.value).slice(0, 1))}
                  placeholder='0'
                  className='w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 outline-none focus:ring-2 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-900 dark:text-white'
                />
              </div>

              <div>
                <label
                  htmlFor='serialReference'
                  className='mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300'
                >
                  Referencia serial
                </label>
                <input
                  id='serialReference'
                  type='text'
                  value={serialReference}
                  onChange={(event) => setSerialReference(onlyDigits(event.target.value))}
                  placeholder='Ej. 000001'
                  className='w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 outline-none focus:ring-2 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-900 dark:text-white'
                />
                <p className='mt-1 text-xs text-gray-500 dark:text-gray-400'>
                  Longitud requerida para serial: {derivedSSCC.serialLength ?? "-"} digitos.
                </p>
              </div>
            </div>

            <div className='mt-5 grid grid-cols-1 gap-3 rounded-xl border border-gray-200 bg-gray-50 p-4 dark:border-gray-700 dark:bg-gray-900 md:grid-cols-3'>
              <div>
                <p className='text-xs font-semibold uppercase tracking-[0.12em] text-gray-500 dark:text-gray-400'>
                  Base de 17 digitos
                </p>
                <p className='mt-1 break-all font-mono text-sm text-gray-900 dark:text-white'>
                  {derivedSSCC.base17 || "-"}
                </p>
              </div>
              <div>
                <p className='text-xs font-semibold uppercase tracking-[0.12em] text-gray-500 dark:text-gray-400'>
                  Serial ajustado
                </p>
                <p className='mt-1 break-all font-mono text-sm text-gray-900 dark:text-white'>
                  {derivedSSCC.paddedSerialReference || "-"}
                </p>
              </div>
              <div>
                <p className='text-xs font-semibold uppercase tracking-[0.12em] text-gray-500 dark:text-gray-400'>
                  Check digit
                </p>
                <p className='mt-1 font-mono text-sm text-gray-900 dark:text-white'>
                  {derivedSSCC.checkDigit || "-"}
                </p>
              </div>
            </div>
          </div>

          <div className='rounded-2xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-700 dark:bg-gray-800'>
            <h3 className='mb-3 flex items-center gap-2 text-base font-semibold text-gray-900 dark:text-white'>
              <Barcode className='h-5 w-5 text-blue-600 dark:text-blue-400' />
              SSCC generado
            </h3>

            <div className='rounded-xl border border-blue-200 bg-blue-50 p-4 dark:border-blue-700/40 dark:bg-blue-900/20'>
              <p className='text-xs font-semibold uppercase tracking-[0.12em] text-blue-700 dark:text-blue-300'>
                Codigo final de 18 digitos
              </p>
              <p className='mt-2 break-all font-mono text-lg text-blue-900 dark:text-blue-100'>
                {derivedSSCC.sscc || "-"}
              </p>
            </div>

            {derivedSSCC.error ? (
              <div className='mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700 dark:border-red-800/60 dark:bg-red-900/20 dark:text-red-300'>
                <p className='flex items-center gap-2'>
                  <AlertCircle className='h-4 w-4' />
                  {derivedSSCC.error}
                </p>
              </div>
            ) : (
              <div className='mt-4 rounded-xl border border-gray-200 bg-gray-50 p-3 text-xs text-gray-600 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300'>
                <p className='flex items-center gap-2'>
                  <Hash className='h-4 w-4' />
                  Ejemplo esperado: 008535320070000012.
                </p>
              </div>
            )}
          </div>
        </div>

        <div className='rounded-2xl border border-gray-200 bg-white p-4 text-sm text-gray-600 shadow-sm dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300'>
          <p>
            Modulo actual: <strong>{module?.name || "Gestion de Producto"}</strong>
          </p>
          <p className='mt-1'>
            Las funciones reutilizables generateSSCC y calculateGS1CheckDigit ya estan integradas en esta vista.
          </p>
        </div>
      </div>
    </div>
  );
}

export default SSCCCalculatorView;
