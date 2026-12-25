import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, X } from 'lucide-react';
import { ToastMessage } from '../types';

interface ToastProps {
  toast: ToastMessage | null;
  onDismiss: () => void;
}

export const Toast: React.FC<ToastProps> = ({ toast, onDismiss }) => {
  return (
    <div
      className="fixed bottom-6 right-6 z-50 pointer-events-none max-w-sm w-[calc(100vw-3rem)]"
      aria-live="polite"
    >
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 16, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.97 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="pointer-events-auto bg-[#534D5B] text-white rounded-2xl p-4 shadow-studio-hover flex items-start gap-3.5"
          >
            <div className="w-7 h-7 rounded-full bg-[#FFEA8A] text-[#534D5B] flex items-center justify-center shrink-0 mt-0.5">
              <Check className="w-4 h-4 stroke-[2.2]" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-display text-[14px] font-semibold text-white leading-snug">
                {toast.title}
              </p>
              <p className="text-[13px] text-white/75 mt-1 leading-relaxed">{toast.description}</p>
            </div>
            <button
              type="button"
              onClick={onDismiss}
              className="p-1 rounded-lg text-white/60 hover:text-white transition-colors shrink-0 cursor-pointer"
              aria-label="Close notification"
            >
              <X className="w-4 h-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
