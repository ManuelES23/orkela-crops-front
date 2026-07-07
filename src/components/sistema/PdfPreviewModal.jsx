import { AnimatePresence, motion } from "framer-motion";
import { Download, Printer, X, FileText } from "lucide-react";
import Button from "./common/Button";
import LoadingScreen from "./common/LoadingScreen";

const PdfPreviewModal = ({
  isOpen,
  preview,
  onClose,
  onDownload,
  onPrint,
  title = "Vista previa PDF",
}) => {
  const hasPreview = Boolean(preview?.url);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className='fixed inset-0 z-70 bg-black/70 backdrop-blur-sm flex items-center justify-center p-3 md:p-6'
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 10 }}
            transition={{ duration: 0.18 }}
            className='bg-white dark:bg-gray-900 rounded-2xl shadow-2xl w-full max-w-6xl h-[92vh] overflow-hidden flex flex-col'
            onClick={(e) => e.stopPropagation()}
          >
            <div className='flex items-center justify-between px-5 py-3 border-b border-gray-200 dark:border-gray-700 bg-linear-to-r from-indigo-600 to-indigo-700'>
              <div className='flex items-center gap-3 text-white min-w-0'>
                <div className='p-2 rounded-lg bg-white/15'>
                  <FileText className='w-5 h-5' />
                </div>
                <div className='min-w-0'>
                  <h3 className='font-semibold truncate'>
                    Vista previa · {preview?.title || title}
                  </h3>
                  <p className='text-xs text-indigo-100 truncate'>
                    {preview?.label || preview?.fileName || "Documento PDF"}
                  </p>
                </div>
              </div>

              <div className='flex items-center gap-2'>
                <Button
                  type='button'
                  variant='secondary'
                  onClick={onPrint}
                  disabled={!hasPreview}
                >
                  <Printer className='w-4 h-4 mr-2' />
                  <span className='hidden sm:inline'>Imprimir</span>
                </Button>
                <Button
                  type='button'
                  variant='primary'
                  onClick={onDownload}
                  disabled={!hasPreview}
                >
                  <Download className='w-4 h-4 mr-2' />
                  <span className='hidden sm:inline'>Descargar</span>
                </Button>
                <button
                  onClick={onClose}
                  className='p-2 rounded-lg bg-white/15 hover:bg-white/25 text-white transition'
                  aria-label='Cerrar vista previa'
                >
                  <X className='w-4 h-4' />
                </button>
              </div>
            </div>

            <div className='flex-1 bg-gray-100 dark:bg-gray-950'>
              {preview?.loading ? (
                <div className='h-full flex items-center justify-center'>
                  <LoadingScreen message='Generando vista previa...' />
                </div>
              ) : hasPreview ? (
                <iframe
                  src={preview.url}
                  title={preview?.fileName || title}
                  className='w-full h-full border-0 bg-white dark:bg-gray-950'
                />
              ) : (
                <div className='h-full flex items-center justify-center text-gray-500 dark:text-gray-400'>
                  No hay vista previa disponible.
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default PdfPreviewModal;
