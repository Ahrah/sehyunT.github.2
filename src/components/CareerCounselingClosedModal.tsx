import { useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { X } from 'lucide-react';
import { CAREER_COUNSELING_CLOSED_MESSAGE } from '../lib/careerCounseling';

interface CareerCounselingClosedModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const CareerCounselingClosedModal = ({ isOpen, onClose }: CareerCounselingClosedModalProps) => {
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-[300] flex items-center justify-center p-4 sm:p-6 bg-brand-text/90 backdrop-blur-md"
          role="presentation"
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="career-counseling-closed-title"
            initial={{ y: 30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 30, opacity: 0 }}
            onClick={(event) => event.stopPropagation()}
            className="bg-brand-bg relative flex w-full max-w-lg flex-col border border-brand-light-gray shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-brand-light-gray bg-brand-secondary p-6 sm:p-8">
              <h3 id="career-counseling-closed-title" className="text-xl font-black tracking-tight text-brand-text sm:text-2xl">
                진로 컨설팅 신청
              </h3>
              <button
                type="button"
                onClick={onClose}
                className="cursor-pointer p-2.5 text-brand-text transition-colors hover:bg-brand-light-gray"
                aria-label="닫기"
              >
                <X size={22} />
              </button>
            </div>

            <div className="space-y-4 p-6 text-sm leading-relaxed text-brand-text/80 sm:p-10 sm:text-base">
              <p>{CAREER_COUNSELING_CLOSED_MESSAGE}</p>
            </div>

            <div className="flex justify-end border-t border-brand-light-gray bg-brand-secondary p-6">
              <button
                type="button"
                onClick={onClose}
                className="h-12 cursor-pointer bg-brand-text px-8 text-xs font-black uppercase tracking-widest text-brand-bg transition-colors hover:bg-brand-accent"
              >
                확인
              </button>
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
};
