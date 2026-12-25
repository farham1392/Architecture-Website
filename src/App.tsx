import { useEffect, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { Layout } from './components/Layout';
import { SmoothScrollProvider, useSmoothScroll } from './components/SmoothScroll';
import { ARCH_EASE } from './components/MotionPrimitives';
import { HomePage } from './pages/HomePage';
import { AboutPage } from './pages/AboutPage';
import { ServicesPage } from './pages/ServicesPage';
import { ConsultationPage } from './pages/ConsultationPage';
import { AdminPage } from './pages/AdminPage';
import type { Lang, Route } from './data/sarengData';

export type ThemeMode = 'dark' | 'light';

const THEME_STORAGE_KEY = 'sareng_theme_v1';

const TITLES: Record<Route, Record<Lang, string>> = {
  home: {
    fa: 'سارنگ — گروه معماری و ساخت‌وساز معاصر',
    en: 'Sareng — Contemporary Architecture & Construction',
  },
  about: {
    fa: 'سارنگ — درباره ما',
    en: 'Sareng — About Us',
  },
  services: {
    fa: 'سارنگ — خدمات',
    en: 'Sareng — Services',
  },
  consultation: {
    fa: 'سارنگ — درخواست مشاوره',
    en: 'Sareng — Consultation',
  },
  admin: {
    fa: 'سارنگ — پنل مدیریت',
    en: 'Sareng — Admin Panel',
  },
};

function readInitialRoute(): Route {
  const hash = window.location.hash.replace('#', '');
  if (hash === 'about' || hash === 'services' || hash === 'consultation' || hash === 'admin') {
    return hash;
  }
  return 'home';
}

function readInitialTheme(): ThemeMode {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'light' || saved === 'dark') return saved;
  } catch {
    // ignore storage errors
  }
  return 'dark';
}

function SarengApp() {
  const [route, setRoute] = useState<Route>(readInitialRoute);
  const [lang, setLang] = useState<Lang>('fa');
  const [theme, setTheme] = useState<ThemeMode>(readInitialTheme);
  const { scrollToTop, scrollToId } = useSmoothScroll();

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'fa' ? 'rtl' : 'ltr';
    document.title = TITLES[route][lang];
  }, [lang, route]);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // ignore storage errors
    }
  }, [theme]);

  useEffect(() => {
    const onHashChange = () => {
      setRoute(readInitialRoute());
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const handleNavigate = (target: Route, sectionId?: string) => {
    const changingRoute = target !== route;
    setRoute(target);
    if (window.location.hash !== `#${target}`) {
      window.history.pushState(null, '', target === 'home' ? '#home' : `#${target}`);
    }
    if (sectionId) {
      setTimeout(() => scrollToId(sectionId), changingRoute ? 380 : 40);
    } else if (changingRoute) {
      scrollToTop(true);
    } else {
      scrollToTop(false);
    }
  };

  const handleToggleLang = () => {
    setLang((prev) => (prev === 'fa' ? 'en' : 'fa'));
  };

  const handleToggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  if (route === 'admin') {
    return (
      <AdminPage
        lang={lang}
        theme={theme}
        onNavigate={handleNavigate}
        onToggleLang={handleToggleLang}
        onToggleTheme={handleToggleTheme}
      />
    );
  }

  return (
    <Layout
      lang={lang}
      route={route}
      theme={theme}
      onNavigate={handleNavigate}
      onToggleLang={handleToggleLang}
      onToggleTheme={handleToggleTheme}
    >
      <AnimatePresence mode="wait">
        <motion.div
          key={`${route}-${lang}`}
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.36, ease: ARCH_EASE }}
        >
          {route === 'home' && <HomePage lang={lang} onNavigate={handleNavigate} />}
          {route === 'about' && <AboutPage lang={lang} onNavigate={handleNavigate} />}
          {route === 'services' && <ServicesPage lang={lang} onNavigate={handleNavigate} />}
          {route === 'consultation' && <ConsultationPage lang={lang} />}
        </motion.div>
      </AnimatePresence>
    </Layout>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <SmoothScrollProvider>
        <SarengApp />
      </SmoothScrollProvider>
    </MotionConfig>
  );
}
