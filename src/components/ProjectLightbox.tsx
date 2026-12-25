import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import type { Lang, ProjectItem } from '../data/sarengData';
import { SafeImage } from './SafeImage';
import { ARCH_EASE } from './MotionPrimitives';
import { useSmoothScroll } from './SmoothScroll';

interface ProjectLightboxProps {
  project: ProjectItem | null;
  lang: Lang;
  onClose: () => void;
  onInquire: () => void;
}

export function ProjectLightbox({ project, lang, onClose, onInquire }: ProjectLightboxProps) {
  const { pause, resume } = useSmoothScroll();

  useEffect(() => {
    if (!project) return;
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
  }, [project, onClose, pause, resume]);

  return (
    <AnimatePresence>
      {project && (
        <motion.div
          key="project-lightbox-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.28, ease: ARCH_EASE }}
          className="fixed inset-0 z-50 bg-dark-canvas/85 backdrop-blur-sm flex items-center justify-center p-md"
          role="dialog"
          aria-modal="true"
          aria-labelledby="lightbox-title"
          data-lenis-prevent
          onClick={onClose}
        >
          <motion.div
            key={project.id}
            initial={{ opacity: 0, y: 24, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 14, scale: 0.98 }}
            transition={{ duration: 0.42, ease: ARCH_EASE }}
            className="bg-light-canvas border border-light-border rounded-lg shadow-2xl max-w-[48rem] w-full p-md sm:p-lg flex flex-col gap-md max-h-[92vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-md">
              <div className="flex flex-col gap-xs">
                <span className="font-label text-label-sm text-light-muted tabular-nums">
                  {project.meta[lang]}
                </span>
                <h3 id="lightbox-title" className="font-headline text-headline-md text-light-on-surface">
                  {project.title[lang]}
                </h3>
              </div>
              <motion.button
                type="button"
                whileTap={{ scale: 0.92 }}
                onClick={onClose}
                aria-label={lang === 'fa' ? 'بستن پیش‌نمایش' : 'Close preview'}
                className="inline-flex items-center justify-center w-10 h-10 shrink-0 border border-light-border text-light-on-surface hover:border-bronze hover:text-bronze rounded-md transition-colors"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </motion.button>
            </div>

            <div className="overflow-hidden rounded-md border border-light-border aspect-[16/10] bg-light-surface">
              <SafeImage
                src={project.image}
                alt={project.alt[lang]}
                fallbackLabel={project.title[lang]}
                className="w-full h-full object-cover"
              />
            </div>

            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-md pt-xs border-t border-light-border">
              <p className="font-body text-body-md text-light-muted max-w-[36rem] text-pretty">
                {project.description[lang]}
              </p>
              <motion.button
                type="button"
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => {
                  onClose();
                  onInquire();
                }}
                className="inline-flex items-center justify-center bg-light-primary text-light-on-primary hover:bg-bronze-hover transition-all px-md py-2.5 rounded-md font-label text-label-lg whitespace-nowrap shrink-0 shadow-sm dark:shadow-[0_10px_24px_-8px_rgba(200,162,82,0.35)]"
              >
                {lang === 'fa' ? 'مشاوره پروژه مشابه' : 'Inquire Similar Project'}
              </motion.button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
