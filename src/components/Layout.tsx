import { useEffect, useState, type ReactNode } from 'react';
import { AnimatePresence, motion, useScroll, useSpring } from 'framer-motion';
import { Menu, Moon, Sun, X } from 'lucide-react';
import { STUDIO_UI, type Lang, type Route } from '../data/sarengData';
import type { ThemeMode } from '../App';
import { ARCH_EASE } from './MotionPrimitives';

interface LayoutProps {
  lang: Lang;
  route: Route;
  theme: ThemeMode;
  onNavigate: (route: Route, hash?: string) => void;
  onToggleLang: () => void;
  onToggleTheme: () => void;
  children: ReactNode;
}

export function Layout({
  lang,
  route,
  theme,
  onNavigate,
  onToggleLang,
  onToggleTheme,
  children,
}: LayoutProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 30,
    restDelta: 0.001,
  });

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleNav = (target: Route, hash?: string) => {
    setMobileMenuOpen(false);
    onNavigate(target, hash);
  };

  const navItems: { id: Route; label: string }[] = [
    { id: 'home', label: STUDIO_UI.nav.home[lang] },
    { id: 'about', label: STUDIO_UI.nav.about[lang] },
    { id: 'services', label: STUDIO_UI.nav.services[lang] },
  ];

  const isConsultation = route === 'consultation';
  const themeLabel =
    theme === 'dark'
      ? lang === 'fa'
        ? 'تغییر به حالت روشن'
        : 'Switch to light mode'
      : lang === 'fa'
      ? 'تغییر به حالت تیره'
      : 'Switch to dark mode';

  return (
    <div className="min-h-screen flex flex-col bg-light-canvas text-light-on-surface transition-colors duration-300">
      {/* Ultra-thin Gold Scroll Progress Line + Sticky Header (3-Zone Contract) */}
      <div
        className={`sticky top-0 z-40 border-b transition-colors duration-300 ${
          scrolled
            ? 'bg-light-canvas/85 backdrop-blur-md border-light-border'
            : 'bg-light-canvas/95 border-light-border/70'
        }`}
      >
        <div className="w-full h-0.5 bg-light-border/60 relative overflow-hidden">
          <motion.div
            className={`h-full gold-datum-bar ${
              lang === 'fa' ? 'origin-right' : 'origin-left'
            }`}
            style={{ scaleX: smoothProgress }}
          />
        </div>

        <header className="max-w-[1280px] mx-auto px-md md:px-lg lg:px-xl h-20 flex items-center justify-between gap-md md:gap-lg">
          {/* Zone 1: Brand wordmark only */}
          <motion.button
            type="button"
            whileHover={{ opacity: 0.8 }}
            whileTap={{ scale: 0.98 }}
            transition={{ duration: 0.2, ease: ARCH_EASE }}
            onClick={() => handleNav('home')}
            className={`text-headline-md text-light-on-surface tracking-tight whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-bronze focus-visible:ring-offset-2 focus-visible:ring-offset-light-canvas rounded-sm ${
              lang === 'en' ? 'font-display font-semibold text-[30px]' : 'font-headline'
            }`}
          >
            {STUDIO_UI.brand[lang]}
          </motion.button>

          {/* Zone 2: 3 single-line text links with sliding brushed-gold underline */}
          <nav aria-label={lang === 'fa' ? 'منوی اصلی' : 'Primary navigation'} className="hidden md:block">
            <ul className="flex items-center gap-lg md:gap-xl">
              {navItems.map((item) => {
                const active = route === item.id;
                return (
                  <li key={item.id} className="relative">
                    <button
                      type="button"
                      onClick={() => handleNav(item.id)}
                      aria-current={active ? 'page' : undefined}
                      className={`font-label text-label-lg pb-1.5 whitespace-nowrap shrink-0 transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-bronze rounded-sm ${
                        active
                          ? 'text-bronze'
                          : 'text-light-muted hover:text-light-on-surface'
                      }`}
                    >
                      {item.label}
                    </button>
                    {active && (
                      <motion.span
                        layoutId="navActiveUnderline"
                        transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                        className="absolute inset-x-0 bottom-0 h-0.5 gold-datum-bar rounded-full"
                      />
                    )}
                  </li>
                );
              })}
            </ul>
          </nav>

          {/* Zone 3: Theme switch + Language switch + Primary Gold CTA */}
          <div className="hidden md:flex items-center gap-sm shrink-0">
            <motion.button
              type="button"
              whileTap={{ scale: 0.9, rotate: 20 }}
              onClick={onToggleTheme}
              aria-label={themeLabel}
              title={themeLabel}
              className="inline-flex items-center justify-center w-9 h-9 rounded-md border border-light-border text-light-muted hover:text-bronze hover:border-bronze/60 transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-bronze"
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={theme}
                  initial={{ opacity: 0, rotate: -45, scale: 0.7 }}
                  animate={{ opacity: 1, rotate: 0, scale: 1 }}
                  exit={{ opacity: 0, rotate: 45, scale: 0.7 }}
                  transition={{ duration: 0.2 }}
                  className="inline-flex"
                >
                  {theme === 'dark' ? (
                    <Sun className="w-4 h-4" aria-hidden="true" />
                  ) : (
                    <Moon className="w-4 h-4" aria-hidden="true" />
                  )}
                </motion.span>
              </AnimatePresence>
            </motion.button>

            <motion.button
              type="button"
              whileTap={{ scale: 0.96 }}
              onClick={onToggleLang}
              aria-label={lang === 'fa' ? 'تغییر زبان به انگلیسی' : 'Switch language to Persian'}
              className="font-label text-label-sm text-light-muted hover:text-bronze transition-colors duration-200 whitespace-nowrap shrink-0 px-xs py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-bronze rounded-sm"
            >
              {STUDIO_UI.nav.langToggle[lang]}
            </motion.button>

            <motion.button
              type="button"
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.97 }}
              transition={{ duration: 0.18, ease: ARCH_EASE }}
              onClick={() => handleNav('consultation')}
              aria-current={isConsultation ? 'page' : undefined}
              className={`inline-flex items-center justify-center transition-colors duration-200 px-md py-2.5 rounded-md whitespace-nowrap shrink-0 font-label text-label-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-bronze focus-visible:ring-offset-2 focus-visible:ring-offset-light-canvas ${
                isConsultation
                  ? 'bg-light-surface text-bronze border border-bronze'
                  : 'bg-light-primary text-light-on-primary hover:bg-bronze-hover'
              }`}
            >
              {STUDIO_UI.nav.consultation[lang]}
            </motion.button>
          </div>

          {/* Mobile Controls */}
          <div className="flex md:hidden items-center gap-xs shrink-0">
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={themeLabel}
              className="inline-flex items-center justify-center w-9 h-9 rounded-md border border-light-border text-light-muted hover:text-bronze transition-colors"
            >
              {theme === 'dark' ? (
                <Sun className="w-4 h-4" aria-hidden="true" />
              ) : (
                <Moon className="w-4 h-4" aria-hidden="true" />
              )}
            </button>
            <button
              type="button"
              onClick={onToggleLang}
              aria-label={lang === 'fa' ? 'تغییر زبان به انگلیسی' : 'Switch language to Persian'}
              className="font-label text-label-sm text-light-muted hover:text-light-on-surface whitespace-nowrap px-xs py-2"
            >
              {STUDIO_UI.nav.langToggle[lang]}
            </button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label={
                mobileMenuOpen
                  ? lang === 'fa'
                    ? 'بستن منو'
                    : 'Close menu'
                  : lang === 'fa'
                  ? 'باز کردن منو'
                  : 'Open menu'
              }
              aria-expanded={mobileMenuOpen}
              className="inline-flex items-center justify-center w-10 h-10 border border-light-border rounded-md text-light-on-surface hover:border-bronze transition-colors"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </header>

        {/* Animated Mobile Drawer */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.32, ease: ARCH_EASE }}
              className="md:hidden overflow-hidden border-t border-light-border bg-light-canvas"
            >
              <div className="px-md py-md flex flex-col gap-sm">
                {navItems.map((item) => {
                  const active = route === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleNav(item.id)}
                      className={`py-2.5 text-start font-label text-label-lg border-b border-light-border ${
                        active ? 'text-bronze' : 'text-light-on-surface'
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
                <button
                  type="button"
                  onClick={() => handleNav('consultation')}
                  className="mt-xs w-full inline-flex items-center justify-center bg-light-primary text-light-on-primary hover:bg-bronze-hover transition-colors px-md py-3 rounded-md font-label text-label-lg"
                >
                  {STUDIO_UI.nav.consultation[lang]}
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Main Content */}
      <main className="flex-1">{children}</main>

      {/* Deep Obsidian Footer with subtle Gold Accent Line */}
      <footer className="bg-dark-canvas text-dark-on-surface pt-2xl pb-lg border-t border-dark-border ambient-gold-band">
        <div className="max-w-[1280px] mx-auto px-md md:px-lg lg:px-xl flex flex-col gap-2xl">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-xl">
            <div className="lg:col-span-4 flex flex-col gap-sm">
              <button
                type="button"
                onClick={() => handleNav('home')}
                className={`text-start text-headline-md text-bronze w-fit hover:opacity-85 transition-opacity ${
                  lang === 'en' ? 'font-display font-semibold text-[30px]' : 'font-headline'
                }`}
              >
                {STUDIO_UI.brand[lang]}
              </button>
              <p className="font-body text-body-md text-dark-muted max-w-[24rem] text-pretty">
                {STUDIO_UI.footer.tagline[lang]}
              </p>
            </div>

            <div className="lg:col-span-2 flex flex-col gap-sm">
              <h3 className="font-label text-label-lg text-dark-on-surface">
                {STUDIO_UI.footer.pagesTitle[lang]}
              </h3>
              <ul className="flex flex-col gap-xs">
                {navItems.map((item) => (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => handleNav(item.id)}
                      className="font-body text-label-sm text-dark-muted hover:text-bronze transition-colors duration-200"
                    >
                      {item.label}
                    </button>
                  </li>
                ))}
                <li>
                  <button
                    type="button"
                    onClick={() => handleNav('consultation')}
                    className="font-body text-label-sm text-dark-muted hover:text-bronze transition-colors duration-200"
                  >
                    {STUDIO_UI.nav.consultation[lang]}
                  </button>
                </li>
              </ul>
            </div>

            <div className="lg:col-span-3 flex flex-col gap-sm">
              <h3 className="font-label text-label-lg text-dark-on-surface">
                {STUDIO_UI.footer.hqTitle[lang]}
              </h3>
              <p className="font-body text-label-sm text-dark-muted text-pretty">
                {STUDIO_UI.footer.address[lang]}
              </p>
              <p className="font-body text-label-sm text-dark-muted tabular-nums">
                {STUDIO_UI.footer.hours[lang]}
              </p>
            </div>

            <div className="lg:col-span-3 flex flex-col gap-sm">
              <h3 className="font-label text-label-lg text-dark-on-surface">
                {STUDIO_UI.footer.contactTitle[lang]}
              </h3>
              <p className="font-body text-label-sm text-dark-muted tabular-nums" dir={lang === 'en' ? 'ltr' : undefined}>
                {STUDIO_UI.footer.phone[lang]}
              </p>
              <p className="font-body text-label-sm text-dark-muted">{STUDIO_UI.footer.email}</p>
              <p className="font-body text-label-sm text-dark-muted">{STUDIO_UI.footer.social[lang]}</p>
            </div>
          </div>

          <div className="border-t border-dark-border pt-md flex flex-col sm:flex-row items-center justify-between gap-sm">
            <p className="font-body text-label-sm text-dark-muted tabular-nums">
              {STUDIO_UI.footer.copyright[lang]}
            </p>
            <div className="flex items-center gap-md">
              <button
                type="button"
                onClick={() => handleNav('admin')}
                className="font-label text-label-sm text-dark-muted hover:text-bronze transition-colors duration-200"
              >
                {STUDIO_UI.nav.admin[lang]}
              </button>
              <button
                type="button"
                onClick={onToggleTheme}
                className="font-label text-label-sm text-dark-muted hover:text-bronze transition-colors duration-200"
              >
                {theme === 'dark'
                  ? lang === 'fa'
                    ? 'حالت روشن'
                    : 'Light'
                  : lang === 'fa'
                  ? 'حالت تیره'
                  : 'Dark'}
              </button>
              <button
                type="button"
                onClick={onToggleLang}
                className="font-label text-label-sm text-dark-muted hover:text-bronze transition-colors duration-200"
              >
                {STUDIO_UI.nav.langToggle[lang]}
              </button>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
