'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Mic, Pencil } from 'lucide-react';

interface ModeSelectionModalProps {
  isOpen: boolean;
  onClose: () => void;
  lessonId: string;
}

export default function ModeSelectionModal({ isOpen, onClose, lessonId }: ModeSelectionModalProps) {
  const router = useRouter();

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }

    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  const handleModeSelect = (mode: 'dictation' | 'shadowing') => {
    router.push(`/${mode}/${lessonId}`);
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/80"
            onClick={onClose}
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="relative bg-dark-lighter rounded-2xl shadow-2xl max-w-2xl w-full p-8"
          >
            {/* Close button */}
            <button
              onClick={onClose}
              className="absolute top-4 right-4 p-2 hover:bg-gray-700 rounded-full transition"
            >
              <X className="w-6 h-6 text-gray-400" />
            </button>

            {/* Content */}
            <div className="text-center mb-8">
              <h2 className="text-3xl font-bold text-white mb-2">
                Choose learning mode
              </h2>
              <p className="text-gray-400">
                Select the learning mode that suits you best
              </p>
            </div>

            {/* Mode Options */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Dictation Mode */}
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => handleModeSelect('dictation')}
                className="group relative bg-gray-800 hover:bg-gray-750 border-2 border-primary rounded-2xl p-8 text-left transition-all overflow-hidden"
              >
                <div className="absolute inset-0 bg-gradient-to-br from-primary/20 to-transparent opacity-0 group-hover:opacity-100 transition" />
                <div className="relative z-10">
                  <div className="w-20 h-20 bg-primary/20 rounded-2xl flex items-center justify-center mb-4 group-hover:bg-primary/30 transition">
                    <Pencil className="w-10 h-10 text-primary" />
                  </div>
                  <h3 className="text-2xl font-bold text-white mb-2">Dictation</h3>
                  <p className="text-gray-400 text-sm">
                    Listen and type what you hear to improve your listening comprehension and spelling
                  </p>
                </div>
              </motion.button>

              {/* Shadowing Mode */}
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => handleModeSelect('shadowing')}
                className="group relative bg-gray-800 hover:bg-gray-750 border-2 border-accent rounded-2xl p-8 text-left transition-all overflow-hidden"
              >
                <div className="absolute inset-0 bg-gradient-to-br from-accent/20 to-transparent opacity-0 group-hover:opacity-100 transition" />
                <div className="relative z-10">
                  <div className="w-20 h-20 bg-accent/20 rounded-2xl flex items-center justify-center mb-4 group-hover:bg-accent/30 transition">
                    <Mic className="w-10 h-10 text-accent" />
                  </div>
                  <h3 className="text-2xl font-bold text-white mb-2">Shadowing</h3>
                  <p className="text-gray-400 text-sm">
                    Repeat after the sentences to improve your pronunciation and speaking skills
                  </p>
                </div>
              </motion.button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
