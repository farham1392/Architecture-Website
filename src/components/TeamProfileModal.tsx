import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import type { Lang, TeamMember } from '../data/sarengData';
import { ARCH_EASE } from './MotionPrimitives';
import { useSmoothScroll } from './SmoothScroll';

interface TeamProfileModalProps {
  member: TeamMember | null;
  lang: Lang;
  onClose: () => void;
}

export function TeamProfileModal({ member, lang, onClose }: TeamProfileModalProps) {
  const { pause, resume } = useSmoothScroll();

  useEffect(() => {
    if (!member) return;
    pause();
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKey);
    document.body.style.overflow = 'hidden';
    return () => {
      resume();
      document.removeEventListener('keydown', handleKey);
      document.body.style.overflow = '';
    };
  }, [member, onClose, pause, resume]);

  return (
    <AnimatePresence>
      {member && (
        <motion.div
          key="team-modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.28, ease: ARCH_EASE }}
          className="fixed inset-0 z-50 bg-dark-canvas/80 backdrop-blur-sm flex items-center justify-center p-md"
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-name"
          data-lenis-prevent
          onClick={onClose}
        >
          <motion.div
            key={member.id}
            initial={{ opacity: 0, y: 24, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 14, scale: 0.98 }}
            transition={{ duration: 0.42, ease: ARCH_EASE }}
            className="bg-light-canvas border border-light-border rounded-lg shadow-2xl max-w-[42rem] w-full p-lg lg:p-xl flex flex-col gap-lg max-h-[92vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-md border-b border-light-border pb-md">
              <div className="flex items-center gap-md">
                <div
                  className={`w-16 h-16 rounded-md border border-light-border flex items-center justify-center shrink-0 ${member.toneClass}`}
                >
                  <span
                    className={
                      lang === 'en'
                        ? 'font-display text-2xl font-semibold'
                        : 'font-headline text-xl font-bold'
                    }
                  >
                    {member.initials[lang]}
                  </span>
                </div>
                <div className="flex flex-col gap-xs">
                  <h3 id="modal-name" className="font-headline text-headline-md text-light-on-surface">
                    {member.name[lang]}
                  </h3>
                  <p className="font-label text-label-sm text-bronze tabular-nums">
                    {member.roleShort[lang]}
                  </p>
                </div>
              </div>
              <motion.button
                type="button"
                whileTap={{ scale: 0.92 }}
                onClick={onClose}
                aria-label={lang === 'fa' ? 'بستن پروفایل' : 'Close profile'}
                className="inline-flex items-center justify-center w-10 h-10 shrink-0 border border-light-border text-light-on-surface hover:border-bronze hover:text-bronze transition-colors rounded-md"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </motion.button>
            </div>

            <p className="font-body text-body-md text-light-muted text-pretty">{member.bio[lang]}</p>

            <p className="font-label text-label-sm text-light-on-surface border-t border-light-border pt-md">
              {member.edu[lang]}
            </p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
