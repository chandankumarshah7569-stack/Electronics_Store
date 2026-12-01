import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle2 } from "lucide-react";

interface ToastProps {
  message: string | null;
}

export const Toast: React.FC<ToastProps> = ({ message }) => {
  return (
    <AnimatePresence>
      {message && (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 12 }}
          transition={{ duration: 0.2 }}
          role="status"
          aria-live="polite"
          className="fixed bottom-6 left-1/2 z-50 flex -translate-x-1/2 items-center gap-2 rounded-full border border-[#ff4d2e]/50 bg-[#141416] px-4 py-2.5 text-xs font-semibold text-white shadow-xl shadow-black/60 sm:text-sm"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0 text-[#ff4d2e]" />
          <span>{message}</span>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
