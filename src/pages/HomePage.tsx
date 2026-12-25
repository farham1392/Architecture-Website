import { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import {
  DISCIPLINES,
  IMAGES,
  PROJECTS,
  STUDIO_UI,
  type Lang,
  type ProjectItem,
  type Route,
} from '../data/sarengData';
import { ProjectLightbox } from '../components/ProjectLightbox';
import {
  ARCH_EASE,
  AnimatedCounter,
  ArchReveal,
  CurtainFrame,
  HairlineRule,
} from '../components/MotionPrimitives';
import { useSmoothScroll } from '../components/SmoothScroll';

interface HomePageProps {
  lang: Lang;
  onNavigate: (route: Route, hash?: string) => void;
}

export function HomePage({ lang, onNavigate }: HomePageProps) {
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const { scrollToId } = useSmoothScroll();
  const ArrowIcon = lang === 'fa' ? ArrowLeft : ArrowRight;
  const featuredProjects = PROJECTS.filter((p) => p.featuredOnHome);

  const kpis =
    lang === 'fa'
      ? [
          { value: 14, suffix: '+', label: 'سال تجربه طراحی و اجرا' },
          { value: 68, suffix: '', label: 'پروژه تکمیل و تحویل‌شده' },
          { value: 42000, suffix: '', formatComma: true, label: 'مترمربع زیربنای ساخته‌شده' },
          { value: 9, suffix: '', label: 'جایزه ملی و بین‌المللی معماری' },
        ]
      : [
          { value: 14, suffix: '+', label: 'Years of design-build practice' },
          { value: 68, suffix: '', label: 'Completed & handed-over projects' },
          { value: 42000, suffix: '', formatComma: true, label: 'Square meters built' },
          { value: 9, suffix: '', label: 'National & international awards' },
        ];

  const marqueeText =
    lang === 'fa'
      ? 'طراحی معماری · مهندسی سازه · اجرای کلیدتحویل · طراحی داخلی · معماری منظر · بازسازی معاصر · مطالعات اقلیمی'
      : 'Architectural Design · Structural Engineering · Turnkey Construction · Interior Architecture · Landscape · Adaptive Reuse · Climate Studies';

  return (
    <>
      {/* 1. Hero Section (Editorial Full-Width Split with Curtain Parallax) */}
      <section id="hero" className="bg-light-canvas ambient-gold-hero transition-colors duration-300">
        <div className="max-w-[1280px] mx-auto px-md md:px-lg lg:px-xl py-xl lg:py-2xl">
          <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch gap-lg lg:gap-xl">
            <div className="lg:col-span-6 flex flex-col justify-between gap-xl py-md lg:py-lg">
              <div className="flex flex-col gap-md">
                <motion.p
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.7, delay: 0.05, ease: ARCH_EASE }}
                  className="font-label text-label-sm text-bronze"
                >
                  {lang === 'fa'
                    ? 'تهران · طراحی و اجرای معماری معاصر'
                    : 'Tehran · Contemporary Architecture & Construction'}
                </motion.p>
                <motion.h1
                  initial={{ opacity: 0, y: 26 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.9, delay: 0.14, ease: ARCH_EASE }}
                  className="font-headline text-display-lg-mobile lg:text-display-lg text-light-on-surface text-balance"
                >
                  {lang === 'fa'
                    ? 'فضاهایی که با گذر زمان زیباتر می‌شوند'
                    : 'Spaces conceived to grow more graceful with time'}
                </motion.h1>
                <motion.p
                  initial={{ opacity: 0, y: 22 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.85, delay: 0.24, ease: ARCH_EASE }}
                  className="font-body text-body-lg text-light-muted max-w-prose text-pretty"
                >
                  {lang === 'fa'
                    ? 'از ایده و مطالعات اقلیمی تا مهندسی سازه و تحویل کلید؛ خلق بناهای مسکونی، ویلایی و اداری ماندگار با هویت متریال بومی.'
                    : 'From early feasibility and climate studies to structural engineering and turnkey delivery — crafting lasting residential, villa, and commercial architecture rooted in local stone and craft.'}
                </motion.p>
              </div>

              <motion.div
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.34, ease: ARCH_EASE }}
                className="flex flex-wrap items-center gap-lg pt-sm"
              >
                <motion.button
                  type="button"
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.97 }}
                  transition={{ duration: 0.2, ease: ARCH_EASE }}
                  onClick={() => onNavigate('consultation')}
                  className="inline-flex items-center justify-center bg-light-primary text-light-on-primary hover:bg-bronze-hover transition-all duration-200 px-lg py-3 rounded-md whitespace-nowrap font-label text-label-lg shadow-sm dark:shadow-[0_12px_28px_-10px_rgba(200,162,82,0.38)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-bronze focus-visible:ring-offset-2 focus-visible:ring-offset-light-canvas"
                >
                  {lang === 'fa' ? 'رزرو جلسه مشاوره' : 'Book a Consultation'}
                </motion.button>

                <button
                  type="button"
                  onClick={() => scrollToId('projects')}
                  className="group inline-flex items-center gap-xs text-light-on-surface hover:text-bronze transition-colors duration-200 py-2 whitespace-nowrap font-label text-label-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-bronze rounded-md"
                >
                  <span>{lang === 'fa' ? 'مشاهده پروژه‌های منتخب' : 'View Selected Works'}</span>
                  <ArrowIcon
                    className={`w-5 h-5 transition-transform duration-300 ease-out ${
                      lang === 'fa' ? 'group-hover:-translate-x-1.5' : 'group-hover:translate-x-1.5'
                    }`}
                    aria-hidden="true"
                  />
                </button>
              </motion.div>
            </div>

            <div className="lg:col-span-6">
              <CurtainFrame
                src={IMAGES.heroVilla}
                alt={
                  lang === 'fa'
                    ? 'ویلای معاصر از سنگ تراورتن و بتن خام در نور طلایی غروب'
                    : 'Contemporary travertine stone and exposed concrete villa bathed in warm dusk light'
                }
                fallbackLabel={STUDIO_UI.brand[lang]}
                containerClassName="w-full h-full min-h-[380px] lg:min-h-[580px] rounded-lg border border-light-border bg-light-surface dark:shadow-[0_24px_60px_-24px_rgba(0,0,0,0.85)]"
                parallaxAmount={32}
                delay={0.12}
                eager
              />
            </div>
          </div>
        </div>
      </section>

      {/* 2. Studio Credentials KPI Strip with Animated Count-Up */}
      <section
        aria-label={lang === 'fa' ? 'شاخص‌های عملکرد استودیو' : 'Studio metrics'}
        className="bg-light-surface border-t border-b border-light-border"
      >
        <div className="max-w-[1280px] mx-auto px-md md:px-lg lg:px-xl">
          <div
            className={`grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-light-border ${
              lang === 'fa' ? 'lg:divide-x-reverse' : ''
            }`}
          >
            {kpis.map((kpi, idx) => (
              <ArchReveal
                key={kpi.label}
                delay={idx * 0.08}
                y={18}
                className={`py-lg lg:px-lg flex flex-col gap-xs ${
                  idx === 0 ? (lang === 'fa' ? 'lg:pr-0' : 'lg:pl-0') : ''
                } ${idx === 3 ? (lang === 'fa' ? 'lg:pl-0' : 'lg:pr-0') : ''}`}
              >
                <AnimatedCounter
                  value={kpi.value}
                  suffix={kpi.suffix}
                  formatComma={kpi.formatComma}
                  lang={lang}
                  className="font-headline text-headline-lg text-light-on-surface"
                />
                <span className="font-body text-label-sm text-light-muted">{kpi.label}</span>
              </ArchReveal>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Selected Works — Asymmetric Bento Showcase */}
      <section id="projects" className="bg-light-canvas py-2xl lg:py-3xl">
        <div className="max-w-[1280px] mx-auto px-md md:px-lg lg:px-xl flex flex-col gap-xl">
          <ArchReveal className="flex flex-col md:flex-row md:items-end justify-between gap-md">
            <div className="flex flex-col gap-xs">
              <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface">
                {lang === 'fa' ? 'پروژه‌های منتخب' : 'Selected Works'}
              </h2>
              <p className="font-body text-body-md text-light-muted max-w-prose">
                {lang === 'fa'
                  ? 'گزیده‌ای از آثار طراحی و اجراشده توسط استودیو سارنگ در سال‌های اخیر.'
                  : 'A curated selection of buildings designed and constructed by Sareng in recent years.'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('services', 'gallery')}
              className="group inline-flex items-center gap-xs font-label text-label-lg text-light-on-surface hover:text-bronze transition-colors duration-200 whitespace-nowrap w-fit"
            >
              <span>{lang === 'fa' ? 'مشاهده همه پروژه‌ها' : 'Explore All Projects'}</span>
              <ArrowIcon
                className={`w-5 h-5 transition-transform duration-300 ease-out ${
                  lang === 'fa' ? 'group-hover:-translate-x-1.5' : 'group-hover:translate-x-1.5'
                }`}
                aria-hidden="true"
              />
            </button>
          </ArchReveal>

          <HairlineRule lang={lang} className="bg-light-border -mt-sm" />

          <div className="grid grid-cols-1 md:grid-cols-12 gap-lg lg:gap-xl">
            {featuredProjects.map((project, idx) => (
              <motion.button
                key={project.id}
                type="button"
                initial={{ opacity: 0, y: 32 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 'some' }}
                transition={{ duration: 0.85, delay: (idx % 2) * 0.12, ease: ARCH_EASE }}
                onClick={() => setSelectedProject(project)}
                className={`${
                  project.homeSpan === 'wide' ? 'md:col-span-7' : 'md:col-span-5'
                } group flex flex-col gap-sm text-start transition-transform duration-300 hover:-translate-y-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-bronze focus-visible:ring-offset-2 focus-visible:ring-offset-light-canvas rounded-lg`}
              >
                <CurtainFrame
                  src={project.image}
                  alt={project.alt[lang]}
                  fallbackLabel={project.title[lang]}
                  containerClassName={`w-full rounded-lg border border-light-border group-hover:border-bronze/60 transition-colors duration-300 bg-light-surface dark:shadow-[0_18px_40px_-18px_rgba(0,0,0,0.72)] ${
                    project.homeSpan === 'wide' ? 'aspect-[16/10]' : 'aspect-[4/3]'
                  }`}
                  imgClassName="transition-transform duration-700 ease-out group-hover:scale-105"
                  parallaxAmount={20}
                  delay={(idx % 2) * 0.1}
                />
                <div className="flex flex-col gap-xs pt-xs">
                  <span className="font-label text-label-sm text-light-muted tabular-nums">
                    {project.meta[lang]}
                  </span>
                  <div className="flex items-center justify-between gap-sm">
                    <h3 className="font-headline text-headline-md text-light-on-surface group-hover:text-bronze transition-colors duration-200">
                      {project.title[lang]}
                    </h3>
                    <ArrowIcon
                      className={`w-5 h-5 text-bronze opacity-0 group-hover:opacity-100 transition-all duration-300 ease-out ${
                        lang === 'fa'
                          ? 'translate-x-2 group-hover:translate-x-0'
                          : '-translate-x-2 group-hover:translate-x-0'
                      }`}
                      aria-hidden="true"
                    />
                  </div>
                </div>
                <p className="font-body text-body-md text-light-muted text-pretty">
                  {project.description[lang]}
                </p>
              </motion.button>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Calm Editorial Marquee Divider (Dark Strip) */}
      <div
        className="bg-dark-canvas ambient-gold-band text-dark-muted h-16 flex items-center overflow-hidden border-t border-b border-dark-border marquee-container"
        aria-hidden="true"
      >
        <div
          className={`font-label text-label-lg whitespace-nowrap gap-lg ${
            lang === 'fa' ? 'marquee-track-rtl' : 'marquee-track-ltr'
          }`}
        >
          <span className="px-md">{marqueeText}</span>
          <span className="px-md">{marqueeText}</span>
          <span className="px-md">{marqueeText}</span>
        </div>
      </div>

      {/* 5. Core Services Preview (Editorial Numbered Rows 01–04) */}
      <section id="services" className="bg-light-canvas py-2xl lg:py-3xl">
        <div className="max-w-[1280px] mx-auto px-md md:px-lg lg:px-xl flex flex-col gap-xl">
          <ArchReveal className="flex flex-col md:flex-row md:items-end justify-between gap-md">
            <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface">
              {lang === 'fa' ? 'خدمات از کانسپت تا کلید' : 'Services from Concept to Key'}
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('services')}
              className="group inline-flex items-center gap-xs font-label text-label-lg text-light-on-surface hover:text-bronze transition-colors duration-200 whitespace-nowrap w-fit"
            >
              <span>{lang === 'fa' ? 'جزئیات خدمات' : 'All Services'}</span>
              <ArrowIcon
                className={`w-5 h-5 transition-transform duration-300 ease-out ${
                  lang === 'fa' ? 'group-hover:-translate-x-1.5' : 'group-hover:translate-x-1.5'
                }`}
                aria-hidden="true"
              />
            </button>
          </ArchReveal>

          <ul className="divide-y divide-light-border border-t border-b border-light-border">
            {DISCIPLINES.map((disc, idx) => (
              <motion.li
                key={disc.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 'some' }}
                transition={{ duration: 0.75, delay: idx * 0.08, ease: ARCH_EASE }}
              >
                <button
                  type="button"
                  onClick={() => onNavigate('services')}
                  className="w-full py-lg grid grid-cols-1 md:grid-cols-12 items-center gap-md text-start group hover:bg-light-surface/70 px-3 -mx-3 transition-colors duration-300 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-bronze"
                >
                  <span className="md:col-span-1 font-label text-label-lg text-bronze tabular-nums">
                    {disc.num[lang]}
                  </span>
                  <h3 className="md:col-span-4 font-headline text-title-md text-light-on-surface group-hover:text-bronze transition-colors duration-200">
                    {disc.title[lang]}
                  </h3>
                  <p className="md:col-span-5 font-body text-body-md text-light-muted text-pretty">
                    {disc.summary[lang]}
                  </p>
                  <div className="md:col-span-2 flex items-center md:justify-end gap-xs text-light-muted group-hover:text-bronze transition-colors duration-200">
                    <span className="font-label text-label-sm whitespace-nowrap">{disc.tag[lang]}</span>
                    <ArrowIcon
                      className={`w-5 h-5 transition-transform duration-300 ease-out ${
                        lang === 'fa'
                          ? 'group-hover:-translate-x-1.5'
                          : 'group-hover:translate-x-1.5'
                      }`}
                      aria-hidden="true"
                    />
                  </div>
                </button>
              </motion.li>
            ))}
          </ul>
        </div>
      </section>

      {/* 6. Design Philosophy & Materiality (Deep Obsidian Contrast Band) */}
      <section
        id="philosophy"
        className="bg-dark-canvas ambient-gold-band text-dark-on-surface border-t border-b border-dark-border py-2xl lg:py-3xl"
      >
        <div className="max-w-[1280px] mx-auto px-md md:px-lg lg:px-xl">
          <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch gap-xl">
            <ArchReveal className="lg:col-span-7 flex flex-col justify-between gap-xl py-sm">
              <div className="flex flex-col gap-md">
                <span className="font-label text-label-sm text-bronze">
                  {lang === 'fa' ? 'فلسفه طراحی' : 'Design Philosophy'}
                </span>
                <blockquote className="font-headline text-headline-lg-mobile lg:text-headline-lg text-dark-on-surface text-balance">
                  {lang === 'fa'
                    ? '«ما به معماری آرام و صادقانه باور داریم؛ جایی که سنگ، نور و سایه بدون هیچ تزیین اضافی سخن می‌گویند.»'
                    : '“We believe in quiet, honest architecture — where stone, daylight, and shadow speak without excess ornament.”'}
                </blockquote>
                <p className="font-body text-body-lg text-dark-muted max-w-prose text-pretty">
                  {lang === 'fa'
                    ? 'در استودیو سارنگ، هر پروژه از لمس مستقیم متریال و تحلیل مسیر خورشید آغاز می‌شود. هدف ما خلق فضاهایی است که کیفیت زندگی روزمره را ارتقا دهند و ارزش خود را در گذر دهه‌ها حفظ کنند.'
                    : 'At Sareng, every commission begins with tactile material samples and careful sun-path studies. Our aim is to elevate daily living and preserve architectural value across decades.'}
                </p>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-md pt-md border-t border-dark-border">
                <span className="font-label text-label-sm text-dark-muted">
                  {lang === 'fa'
                    ? 'مهدی کیانی · معمار و هم‌بنیان‌گذار سارنگ'
                    : 'Mehdi Kiani · Architect & Co-Founder'}
                </span>
                <motion.button
                  type="button"
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => onNavigate('about')}
                  className="inline-flex items-center justify-center border border-bronze/60 text-dark-on-surface hover:bg-bronze/15 hover:border-bronze transition-colors duration-200 px-md py-3 rounded-md whitespace-nowrap font-label text-label-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-bronze"
                >
                  {lang === 'fa' ? 'آشنایی با تیم و داستان ما' : 'Meet Our Studio & Team'}
                </motion.button>
              </div>
            </ArchReveal>

            <div className="lg:col-span-5">
              <CurtainFrame
                src={IMAGES.materialDetail}
                alt={
                  lang === 'fa'
                    ? 'جزئیات معماری از سنگ تراورتن تراش‌خورده، درز بتن خام و برنز گرم در نور عصرگاهی'
                    : 'Architectural close-up of honed travertine, raw concrete reveal, and patinated bronze in evening light'
                }
                containerClassName="w-full h-full min-h-[360px] rounded-lg border border-dark-border bg-dark-surface shadow-[0_24px_60px_-24px_rgba(0,0,0,0.82)]"
                parallaxAmount={28}
                delay={0.14}
              />
            </div>
          </div>
        </div>
      </section>

      {/* 7. Client Testimonials */}
      <section
        aria-label={lang === 'fa' ? 'تجربه کارفرمایان' : 'Client reflections'}
        className="bg-light-canvas py-2xl lg:py-3xl"
      >
        <div className="max-w-[1280px] mx-auto px-md md:px-lg lg:px-xl flex flex-col gap-xl">
          <ArchReveal>
            <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface">
              {lang === 'fa' ? 'تجربه کارفرمایان' : 'Client Reflections'}
            </h2>
          </ArchReveal>

          <div
            className={`grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-light-border border-t border-b border-light-border ${
              lang === 'fa' ? 'md:divide-x-reverse' : ''
            }`}
          >
            <ArchReveal
              delay={0.05}
              className={`py-xl flex flex-col justify-between gap-lg ${lang === 'fa' ? 'md:pl-xl' : 'md:pr-xl'}`}
            >
              <p className="font-body text-body-lg text-light-on-surface text-pretty">
                {lang === 'fa'
                  ? '«نظم اجرایی و دقت تیم سارنگ در انتخاب سنگ و جزئیات اتصالات باعث شد پروژه مسکونی ما دقیقاً دو هفته زودتر از زمان‌بندی و بدون هزینه پیش‌بینی‌نشده تحویل شود.»'
                  : '“Sareng’s site discipline and precision in stone selection and detailing allowed our residential building to be delivered two weeks ahead of schedule with zero cost overruns.”'}
              </p>
              <footer className="font-label text-label-sm text-light-muted">
                {lang === 'fa'
                  ? 'فرهاد نوری · کارفرمای ساختمان فرشته'
                  : 'Farhad Nouri · Client, Fereshteh Residence'}
              </footer>
            </ArchReveal>

            <ArchReveal
              delay={0.14}
              className={`py-xl flex flex-col justify-between gap-lg ${lang === 'fa' ? 'md:pr-xl' : 'md:pl-xl'}`}
            >
              <p className="font-body text-body-lg text-light-on-surface text-pretty">
                {lang === 'fa'
                  ? '«توانایی آن‌ها در درک هویت سازمانی ما و تبدیل آن به یک فضای اداری آرام و پرنور، کیفیت کار روزانه تیممان را به‌طور محسوسی تغییر داد.»'
                  : '“Their ability to read our company culture and shape it into a calm, sunlit workspace noticeably elevated how our team works every day.”'}
              </p>
              <footer className="font-label text-label-sm text-light-muted">
                {lang === 'fa'
                  ? 'سارا رادمهر · مدیرعامل گروه آوا'
                  : 'Sara Radmehr · CEO, Ava Group'}
              </footer>
            </ArchReveal>
          </div>
        </div>
      </section>

      {/* 8. Consultation Call-to-Action Band */}
      <section className="bg-light-surface ambient-gold-band border-t border-light-border py-2xl lg:py-3xl transition-colors duration-300">
        <div className="max-w-[1280px] mx-auto px-md md:px-lg lg:px-xl">
          <ArchReveal className="grid grid-cols-1 lg:grid-cols-12 items-center gap-xl">
            <div className="lg:col-span-8 flex flex-col gap-md">
              <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface text-balance">
                {lang === 'fa'
                  ? 'پروژه بعدی شما از یک گفت‌وگوی دقیق آغاز می‌شود'
                  : 'Your next building begins with a focused conversation'}
              </h2>
              <p className="font-body text-body-lg text-light-muted max-w-prose text-pretty">
                {lang === 'fa'
                  ? 'برای بررسی اولیه زمین، امکان‌سنجی فنی یا برآورد زمان و هزینه طراحی و اجرا، جلسه ۴۵ دقیقه‌ای رایگان با معماران ارشد ما رزرو کنید.'
                  : 'Schedule a complimentary 45-minute session with our principal architects to review site constraints, feasibility, and design-build budgets.'}
              </p>
            </div>

            <div className="lg:col-span-4 flex flex-col items-start lg:items-end gap-md">
              <motion.button
                type="button"
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => onNavigate('consultation')}
                className="inline-flex items-center justify-center bg-light-primary text-light-on-primary hover:bg-bronze-hover transition-all duration-200 px-lg py-3 rounded-md whitespace-nowrap font-label text-label-lg shadow-sm dark:shadow-[0_12px_28px_-10px_rgba(200,162,82,0.38)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-bronze focus-visible:ring-offset-2 focus-visible:ring-offset-light-surface"
              >
                {lang === 'fa' ? 'ثبت درخواست مشاوره' : 'Request Consultation'}
              </motion.button>
              <p className="font-label text-label-sm text-light-muted tabular-nums" dir={lang === 'en' ? 'ltr' : undefined}>
                {STUDIO_UI.footer.phone[lang]} · {STUDIO_UI.footer.email}
              </p>
            </div>
          </ArchReveal>
        </div>
      </section>

      <ProjectLightbox
        project={selectedProject}
        lang={lang}
        onClose={() => setSelectedProject(null)}
        onInquire={() => onNavigate('consultation')}
      />
    </>
  );
}
