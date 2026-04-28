import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown, ClipboardCheck, FileText } from "lucide-react";

export default function EmpaqueReportesDropdown({
  onSelectCierre,
  onSelectKardex,
}) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    const onDocClick = (event) => {
      if (!containerRef.current) return;
      if (!containerRef.current.contains(event.target)) {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);

  return (
    <div className='relative' ref={containerRef}>
      <button
        type='button'
        onClick={() => setOpen((prev) => !prev)}
        className='inline-flex items-center gap-2 px-4 py-3 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-200 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors shadow-sm'
      >
        <FileText className='w-4 h-4' />
        Reportes
        <ChevronDown
          className={`w-4 h-4 transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.98 }}
            className='absolute right-0 mt-2 w-56 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl shadow-xl z-50 overflow-hidden'
          >
            <button
              type='button'
              onClick={() => {
                setOpen(false);
                onSelectCierre?.();
              }}
              className='w-full flex items-center gap-2 px-4 py-3 text-left text-sm text-gray-700 dark:text-gray-200 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 transition-colors'
            >
              <ClipboardCheck className='w-4 h-4 text-indigo-600 dark:text-indigo-400' />
              Cierre del Día
            </button>
            <button
              type='button'
              onClick={() => {
                setOpen(false);
                onSelectKardex?.();
              }}
              className='w-full flex items-center gap-2 px-4 py-3 text-left text-sm text-gray-700 dark:text-gray-200 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 transition-colors border-t border-gray-100 dark:border-gray-700'
            >
              <FileText className='w-4 h-4 text-indigo-600 dark:text-indigo-400' />
              Kardex
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
