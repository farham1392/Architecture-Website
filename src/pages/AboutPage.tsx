import { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import {
  AWARDS,
  IMAGES,
  MILESTONES,
  PRINCIPLES,
  TEAM_MEMBERS,
  type Lang,
  type Route,
  type TeamMember,
} from '../data/sarengData';
import { TeamProfileModal } from '../components/TeamProfileModal';
import {
  ARCH_EASE,
  AnimatedCounter,
  ArchReveal,
  CurtainFrame,
  HairlineRule,
} from '../components/MotionPrimitives';

interface AboutPageProps {
  lang: Lang;
  onNavigate: (route: Route) => void;
}

export function AboutPage({ lang, onNavigate }: AboutPageProps) {
  const [selectedMember, setSelectedMember] = useState<TeamMember | null>(null);
  const ArrowIcon = lang === 'fa' ? ArrowLeft : ArrowRight;

  const scaleStats =
    lang === 'fa'
      ? [
          { value: 14, suffix: '+', label: 'سال سابقه مستمر' },
          { value: 68, suffix: '', label: 'پروژه تحویل‌شده' },
          { value: 34, suffix: '', label: 'معمار و مهندس تمام‌وقت' },
          { value: 42000, suffix: '', formatComma: true, label: 'مترمربع فضای ساخته‌شده' },
        ]
      : [
          { value: 14, suffix: '+', label: 'Years in continuous practice' },
          { value: 68, suffix: '', label: 'Delivered projects' },
          { value: 34, suffix: '', label: 'Full-time architects & engineers' },
          { value: 42000, suffix: '', formatComma: true, label: 'Square meters constructed' },
        ];

  return (
    <>
      {/* 1. Editorial Page Hero */}
      <section id="hero" className="bg-light-canvas ambient-gold-hero pt-2xl pb-2xl lg:pt-3xl lg:pb-3xl transition-colors duration-300">
        <div className="max-w-[1280px] mx-auto px-md md:px-lg lg:px-xl flex flex-col gap-xl lg:gap-2xl">
          <div className="grid grid-cols-1 lg:grid-cols-12 items-end gap-lg lg:gap-xl">
            <div className="lg:col-span-7 flex flex-col gap-md">
              <motion.p
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.05, ease: ARCH_EASE }}
                className="font-label text-label-sm text-bronze tabular-nums"
              >
                {lang === 'fa'
                  ? 'درباره سارنگ · تاسیس ۱۳۹۰ در تهران'
                  : 'About Sareng · Founded 2011 in Tehran'}
              </motion.p>
              <motion.h1
                initial={{ opacity: 0, y: 26 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.9, delay: 0.14, ease: ARCH_EASE }}
                className="font-headline text-display-lg-mobile lg:text-display-lg text-light-on-surface text-balance"
              >
                {lang === 'fa'
                  ? 'معماری برای ما تنها ساختن فضا نیست؛ خلق کیفیت زیستن است'
                  : 'Architecture is not merely building space — it is shaping how people live'}
              </motion.h1>
            </div>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.85, delay: 0.24, ease: ARCH_EASE }}
              className="lg:col-span-5"
            >
              <p className="font-body text-body-lg text-light-muted max-w-prose text-pretty">
                {lang === 'fa'
                  ? 'استودیو سارنگ بیش از ۱۴ سال است که در نقطه‌ی تلاقی هنر معماری و دقت مهندسی سازه فعالیت می‌کند. ما از نخستین خط طراحی تا تحویل کلید، همراه کارفرمایان هستیم تا بناهایی اصیل، کارآمد و ماندگار خلق کنیم.'
                  : 'For over 14 years, Sareng has operated at the intersection of architectural craft and structural rigor. From first sketch through final handover, we partner closely with clients to deliver enduring, calm buildings.'}
              </p>
            </motion.div>
          </div>

          <figure className="flex flex-col gap-sm">
            <CurtainFrame
              src={IMAGES.studioInterior}
              alt={
                lang === 'fa'
                  ? 'فضای داخلی استودیو و کارگاه متریال سارنگ در تهران با میز بلوط، نمونه‌های سنگ تراورتن و ماکت چوبی'
                  : 'Sareng studio interior and material library in Tehran with oak worktable, travertine samples, and timber models'
              }
              containerClassName="w-full rounded-lg border border-light-border bg-light-surface aspect-[16/9] dark:shadow-[0_24px_60px_-24px_rgba(0,0,0,0.85)]"
              parallaxAmount={32}
              delay={0.18}
              eager
            />
            <figcaption className="font-label text-label-sm text-light-muted">
              {lang === 'fa'
                ? 'استودیو و کارگاه متریال سارنگ · خیابان فرشته، تهران'
                : 'Sareng Studio & Material Library · Fereshteh Street, Tehran'}
            </figcaption>
          </figure>
        </div>
      </section>

      {/* 2. Studio Story & Milestones Timeline */}
      <section
        aria-label={lang === 'fa' ? 'مسیر شکل‌گیری سارنگ' : 'Studio milestones'}
        className="bg-light-surface border-t border-b border-light-border py-2xl lg:py-3xl"
      >
        <div className="max-w-[1280px] mx-auto px-md md:px-lg lg:px-xl flex flex-col gap-xl">
          <ArchReveal>
            <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface">
              {lang === 'fa' ? 'مسیر شکل‌گیری سارنگ' : 'Our Timeline'}
            </h2>
          </ArchReveal>

          <ol className="divide-y divide-light-border border-t border-b border-light-border">
            {MILESTONES.map((item, idx) => (
              <motion.li
                key={item.year.en}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 'some' }}
                transition={{ duration: 0.75, delay: idx * 0.07, ease: ARCH_EASE }}
                className="py-lg grid grid-cols-1 md:grid-cols-12 items-center gap-md"
              >
                <span className="md:col-span-2 font-headline text-headline-md text-bronze tabular-nums">
                  {item.year[lang]}
                </span>
                <h3 className="md:col-span-4 font-headline text-title-md text-light-on-surface">
                  {item.title[lang]}
                </h3>
                <p className="md:col-span-6 font-body text-body-md text-light-muted text-pretty">
                  {item.description[lang]}
                </p>
              </motion.li>
            ))}
          </ol>
        </div>
      </section>

      {/* 3. Core Principles */}
      <section
        aria-label={lang === 'fa' ? 'اصول کار ما' : 'Core principles'}
        className="bg-light-canvas py-2xl lg:py-3xl"
      >
        <div className="max-w-[1280px] mx-auto px-md md:px-lg lg:px-xl flex flex-col gap-xl">
          <ArchReveal>
            <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface">
              {lang === 'fa' ? 'اصول کار ما' : 'Core Principles'}
            </h2>
          </ArchReveal>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-xl">
            {PRINCIPLES.map((p, idx) => (
              <div key={p.num.en} className="flex flex-col gap-sm">
                <HairlineRule lang={lang} delay={idx * 0.1} />
                <ArchReveal delay={idx * 0.1 + 0.08} className="pt-md flex flex-col gap-sm">
                  <span className="font-label text-label-lg text-bronze tabular-nums">{p.num[lang]}</span>
                  <h3 className="font-headline text-headline-md text-light-on-surface">
                    {p.title[lang]}
                  </h3>
                  <p className="font-body text-body-md text-light-muted text-pretty">
                    {p.description[lang]}
                  </p>
                </ArchReveal>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Studio Scale & Interdisciplinary Strength (Dark Band) */}
      <section
        aria-label={lang === 'fa' ? 'ساختار چندتخصصی استودیو' : 'Interdisciplinary scale'}
        className="bg-dark-canvas ambient-gold-band text-dark-on-surface border-t border-b border-dark-border py-2xl lg:py-3xl"
      >
        <div className="max-w-[1280px] mx-auto px-md md:px-lg lg:px-xl flex flex-col gap-2xl">
          <ArchReveal className="grid grid-cols-1 lg:grid-cols-12 items-start gap-lg lg:gap-xl">
            <div className="lg:col-span-6">
              <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-dark-on-surface text-balance">
                {lang === 'fa'
                  ? 'یک تیم چندتخصصی در کنار شما'
                  : 'One multidisciplinary practice under one roof'}
              </h2>
            </div>
            <div className="lg:col-span-6">
              <p className="font-body text-body-lg text-dark-muted max-w-prose text-pretty">
                {lang === 'fa'
                  ? 'همکاری روزانه معماران، مهندسان سازه، طراحان داخلی و تیم‌های اجرایی زیر یک سقف باعث می‌شود هیچ ایده طراحی در مرحله ساخت دچار افت کیفیت نشود.'
                  : 'Daily collaboration between architects, structural engineers, interior designers, and site managers ensures no design intention is diluted during construction.'}
              </p>
            </div>
          </ArchReveal>

          <div
            className={`grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-dark-border border-t border-b border-dark-border ${
              lang === 'fa' ? 'lg:divide-x-reverse' : ''
            }`}
          >
            {scaleStats.map((stat, idx) => (
              <ArchReveal
                key={stat.label}
                delay={idx * 0.08}
                className={`py-lg lg:px-lg flex flex-col gap-xs ${
                  idx === 0 ? (lang === 'fa' ? 'lg:pr-0' : 'lg:pl-0') : ''
                } ${idx === 3 ? (lang === 'fa' ? 'lg:pl-0' : 'lg:pr-0') : ''}`}
              >
                <AnimatedCounter
                  value={stat.value}
                  suffix={stat.suffix}
                  formatComma={stat.formatComma}
                  lang={lang}
                  className="font-headline text-headline-lg text-dark-on-surface"
                />
                <span className="font-body text-label-sm text-dark-muted">{stat.label}</span>
              </ArchReveal>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Leadership & Team */}
      <section id="team" className="bg-light-canvas py-2xl lg:py-3xl">
        <div className="max-w-[1280px] mx-auto px-md md:px-lg lg:px-xl flex flex-col gap-xl">
          <ArchReveal className="flex flex-col gap-xs">
            <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface">
              {lang === 'fa' ? 'رهبری و تیم تخصصی' : 'Leadership & Team'}
            </h2>
            <p className="font-body text-body-md text-light-muted max-w-prose">
              {lang === 'fa'
                ? 'ترکیبی از تجربه اجرایی و نگاه تازه در معماری معاصر ایران.'
                : 'A balance of seasoned field leadership and fresh perspective in contemporary architecture.'}
            </p>
          </ArchReveal>

          <HairlineRule lang={lang} className="bg-light-border -mt-sm" />

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-lg gap-y-xl">
            {TEAM_MEMBERS.map((member, idx) => (
              <motion.button
                key={member.id}
                type="button"
                initial={{ opacity: 0, y: 28 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 'some' }}
                transition={{ duration: 0.8, delay: (idx % 3) * 0.09, ease: ARCH_EASE }}
                onClick={() => setSelectedMember(member)}
                className="group text-start flex flex-col gap-sm transition-transform duration-300 hover:-translate-y-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-bronze focus-visible:ring-offset-2 focus-visible:ring-offset-light-canvas rounded-lg"
              >
                <div
                  className={`relative w-full overflow-hidden rounded-lg border border-light-border group-hover:border-bronze/60 aspect-[3/4] flex flex-col justify-between p-lg transition-all duration-500 ease-out dark:shadow-[0_18px_40px_-18px_rgba(0,0,0,0.72)] ${member.toneClass}`}
                >
                  <span className="font-label text-label-sm opacity-70 tabular-nums">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <span
                    className={`self-center select-none tracking-tight transition-transform duration-700 ease-out group-hover:scale-105 ${
                      lang === 'en'
                        ? 'font-display text-6xl lg:text-7xl font-semibold'
                        : 'font-headline text-5xl lg:text-6xl font-bold'
                    }`}
                  >
                    {member.initials[lang]}
                  </span>
                  <div className="h-px w-full bg-current opacity-20" />
                </div>
                <div className="flex flex-col gap-xs pt-xs">
                  <h3 className="font-headline text-title-md text-light-on-surface group-hover:text-bronze transition-colors duration-200">
                    {member.name[lang]}
                  </h3>
                  <p className="font-label text-label-sm text-light-muted tabular-nums">
                    {member.roleShort[lang]}
                  </p>
                  <span className="inline-flex items-center gap-xs font-label text-label-sm text-light-on-surface group-hover:text-bronze transition-colors duration-200 pt-1">
                    <span>{lang === 'fa' ? 'مشاهده پروفایل' : 'View Profile'}</span>
                    <ArrowIcon
                      className={`w-4 h-4 transition-transform duration-300 ease-out ${
                        lang === 'fa'
                          ? 'group-hover:-translate-x-1'
                          : 'group-hover:translate-x-1'
                      }`}
                      aria-hidden="true"
                    />
                  </span>
                </div>
              </motion.button>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Awards & Recognition */}
      <section
        aria-label={lang === 'fa' ? 'جوایز و افتخارات' : 'Awards and recognition'}
        className="bg-light-canvas border-t border-light-border py-2xl lg:py-3xl"
      >
        <div className="max-w-[1280px] mx-auto px-md md:px-lg lg:px-xl flex flex-col gap-xl">
          <ArchReveal>
            <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface">
              {lang === 'fa' ? 'جوایز و افتخارات' : 'Awards & Recognition'}
            </h2>
          </ArchReveal>

          <ArchReveal className="overflow-x-auto">
            <table className="w-full text-start border-collapse">
              <thead>
                <tr className="border-b border-light-border">
                  <th className="py-sm pe-md font-label text-label-sm text-light-muted font-normal text-start">
                    {lang === 'fa' ? 'سال' : 'Year'}
                  </th>
                  <th className="py-sm px-md font-label text-label-sm text-light-muted font-normal text-start">
                    {lang === 'fa' ? 'عنوان جایزه' : 'Recognition'}
                  </th>
                  <th className="py-sm px-md font-label text-label-sm text-light-muted font-normal text-start">
                    {lang === 'fa' ? 'پروژه' : 'Project'}
                  </th>
                  <th className="py-sm ps-md font-label text-label-sm text-light-muted font-normal text-start">
                    {lang === 'fa' ? 'بخش' : 'Category'}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-border border-b border-light-border">
                {AWARDS.map((award) => (
                  <tr
                    key={`${award.year.en}-${award.project.en}`}
                    className="hover:bg-light-surface/70 transition-colors duration-200"
                  >
                    <td className="py-lg pe-md font-label text-label-lg text-bronze tabular-nums whitespace-nowrap">
                      {award.year[lang]}
                    </td>
                    <td className="py-lg px-md font-headline text-title-md text-light-on-surface">
                      {award.title[lang]}
                    </td>
                    <td className="py-lg px-md font-body text-body-md text-light-on-surface">
                      {award.project[lang]}
                    </td>
                    <td className="py-lg ps-md font-body text-label-sm text-light-muted whitespace-nowrap">
                      {award.category[lang]}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </ArchReveal>

          <p className="font-label text-label-sm text-light-muted tabular-nums pt-sm">
            {lang === 'fa'
              ? 'عضو جامعه مهندسان معمار ایران · پروانه پایه یک طراحی و نظارت سازه · گواهی سیستم مدیریت کیفیت ISO 9001 · منطبق با استانداردهای BIM'
              : 'Member, Society of Iranian Architects · Grade-1 Structural Design & Supervision License · ISO 9001 Quality Management · BIM-Compliant Delivery'}
          </p>
        </div>
      </section>

      {/* 7. Visit Studio CTA Band */}
      <section className="bg-light-surface ambient-gold-band border-t border-light-border py-2xl lg:py-3xl transition-colors duration-300">
        <div className="max-w-[1280px] mx-auto px-md md:px-lg lg:px-xl">
          <ArchReveal className="grid grid-cols-1 lg:grid-cols-12 items-center gap-xl">
            <div className="lg:col-span-8 flex flex-col gap-md">
              <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface text-balance">
                {lang === 'fa' ? 'به استودیو سارنگ سر بزنید' : 'Visit the Sareng Studio'}
              </h2>
              <p className="font-body text-body-lg text-light-muted max-w-prose text-pretty">
                {lang === 'fa'
                  ? 'برای دیدن نمونه‌متریال‌ها، بررسی کارهای انجام‌شده و گفت‌وگو درباره پروژه خودتان، یک جلسه حضوری یا آنلاین با معماران ارشد ما رزرو کنید.'
                  : 'Explore our stone and timber sample library, review built dossiers, and discuss your site with our senior architects in person or online.'}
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
                {lang === 'fa' ? 'رزرو جلسه مشاوره' : 'Book a Consultation'}
              </motion.button>
              <p className="font-label text-label-sm text-light-muted tabular-nums">
                {lang === 'fa'
                  ? 'تهران، الهیه، خیابان فرشته، پلاک ۲۸ · ۰۲۱-۲۲۰۴۸۹۱۰'
                  : 'No. 28 Fereshteh St., Elahiyeh, Tehran · +98 21 2204 8910'}
              </p>
            </div>
          </ArchReveal>
        </div>
      </section>

      <TeamProfileModal
        member={selectedMember}
        lang={lang}
        onClose={() => setSelectedMember(null)}
      />
    </>
  );
}
