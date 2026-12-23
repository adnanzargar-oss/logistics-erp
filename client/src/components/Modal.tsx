import { X } from 'lucide-react';

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  wide?: boolean;
}

export default function Modal({ open, onClose, title, children, wide }: ModalProps) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center modal-backdrop p-3 sm:p-4" onClick={onClose}>
      <div
        className={`modal-content bg-white dark:bg-slate-900 dark:text-slate-100 rounded-2xl border border-gray-100 dark:border-slate-800 shadow-2xl max-h-[90vh] flex flex-col overflow-hidden w-full sm:max-w-[560px] ${wide ? 'sm:max-w-[860px]' : ''}`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-4 py-3.5 border-b border-gray-100 dark:border-slate-800 shrink-0">
          <h2 className="text-base sm:text-lg font-semibold text-gray-900 dark:text-slate-100">{title}</h2>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl hover:bg-gray-100 dark:hover:bg-slate-800 text-gray-400 dark:text-slate-400 transition-colors"
            aria-label="Close modal"
          >
            <X size={16} />
          </button>
        </div>
        <div className="p-4 sm:p-5 overflow-y-auto flex-1">{children}</div>
      </div>
    </div>
  );
}
