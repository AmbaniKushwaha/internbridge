import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Users,
  Briefcase,
  ArrowRight,
  Sparkles,
  GraduationCap,
  PlayCircle,
  Rocket,
  CheckCircle2,
  Building2,
  Star,
  Code2,
  TrendingUp,
  FolderGit2,
  Target,
  Eye,
  Handshake,
} from 'lucide-react';
import { motion, MotionConfig, useInView, useReducedMotion, animate } from 'motion/react';
import heroStudentsImg from '../../assets/images/hero-students-collaboration.png';
import { HowItWorksSection } from '../../components/landing/HowItWorksSection';
import { ExploreProjectsSection } from '../../components/landing/ExploreProjectsSection';
import { JoinCtaSection } from '../../components/landing/JoinCtaSection';

const HERO_STATS = [
  { id: 'projects', icon: Briefcase, target: 500, decimals: 0, suffix: '+', label: 'Projects' },
  { id: 'students', icon: Users, target: 10000, decimals: 0, suffix: '+', label: 'Students' },
  { id: 'businesses', icon: Building2, target: 300, decimals: 0, suffix: '+', label: 'Businesses' },
  { id: 'rating', icon: Star, target: 4.8, decimals: 1, suffix: '/5', label: 'User Rating' },
];

const HERO_FLOATING_CARDS = [
  {
    id: 'real-projects',
    icon: Rocket,
    title: 'Real Projects',
    subtitle: 'Work on the business problems.',
    positionClass: 'md:absolute md:-top-5 md:right-4 lg:-top-6 lg:right-8 z-20',
    floatY: [-5, 5, -5],
    duration: 4.6,
    delay: 0.25,
  },
  {
    id: 'build-team',
    icon: Users,
    title: 'Build Your Team',
    subtitle: 'Find like-minded learners.',
    positionClass: 'md:absolute md:top-[56%] md:-left-4 lg:-left-8 z-20',
    floatY: [5, -5, 5],
    duration: 5.2,
    delay: 0.4,
  },
  {
    id: 'get-experience',
    icon: CheckCircle2,
    title: 'Get Experience',
    subtitle: 'Add real projects to your resume.',
    positionClass: 'md:absolute md:-bottom-5 md:right-4 lg:-bottom-6 lg:right-6 z-20',
    floatY: [-4, 6, -4],
    duration: 4.9,
    delay: 0.55,
  },
];

const WHY_INTERNBRIDGE_FEATURES = [
  {
    id: 'real-world-projects',
    icon: Code2,
    title: 'Real-World Projects',
    description: 'Work on practical projects and gain hands-on experience.',
    iconBg: 'bg-blue-50 text-[#1463E8] border-blue-100 group-hover:bg-[#1463E8] group-hover:text-white group-hover:border-[#1463E8]',
    glow: 'from-blue-500/8 to-indigo-500/5',
  },
  {
    id: 'industry-collaboration',
    icon: Building2,
    title: 'Industry Collaboration',
    description: 'Connect with professionals and industry experts.',
    iconBg: 'bg-indigo-50 text-indigo-600 border-indigo-100 group-hover:bg-indigo-600 group-hover:text-white group-hover:border-indigo-600',
    glow: 'from-indigo-500/8 to-blue-500/5',
  },
  {
    id: 'team-collaboration',
    icon: Users,
    title: 'Team Collaboration',
    description: 'Find teammates, share ideas and build projects together.',
    iconBg: 'bg-violet-50 text-violet-600 border-violet-100 group-hover:bg-violet-600 group-hover:text-white group-hover:border-violet-600',
    glow: 'from-violet-500/8 to-indigo-500/5',
  },
  {
    id: 'skill-development',
    icon: Sparkles,
    title: 'Skill Development',
    description: 'Improve technical and professional skills through real work.',
    iconBg: 'bg-emerald-50 text-emerald-600 border-emerald-100 group-hover:bg-emerald-600 group-hover:text-white group-hover:border-emerald-600',
    glow: 'from-emerald-500/8 to-teal-500/5',
  },
  {
    id: 'career-opportunities',
    icon: TrendingUp,
    title: 'Career Opportunities',
    description: 'Discover internships and opportunities to grow your career.',
    iconBg: 'bg-sky-50 text-sky-600 border-sky-100 group-hover:bg-sky-600 group-hover:text-white group-hover:border-sky-600',
    glow: 'from-sky-500/8 to-blue-500/5',
  },
  {
    id: 'portfolio-building',
    icon: FolderGit2,
    title: 'Portfolio Building',
    description: 'Showcase your projects and demonstrate your abilities.',
    iconBg: 'bg-amber-50 text-amber-600 border-amber-100 group-hover:bg-amber-600 group-hover:text-white group-hover:border-amber-600',
    glow: 'from-amber-500/8 to-orange-500/5',
  },
];

const AnimatedStatNumber = ({ target, decimals = 0, suffix = '' }) => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, amount: 0.3 });
  const shouldReduceMotion = useReducedMotion();
  const [displayValue, setDisplayValue] = useState(
    shouldReduceMotion
      ? decimals > 0
        ? target.toFixed(decimals)
        : target.toLocaleString('en-US')
      : '0'
  );

  useEffect(() => {
    if (shouldReduceMotion) {
      setDisplayValue(decimals > 0 ? target.toFixed(decimals) : target.toLocaleString('en-US'));
      return;
    }
    if (!isInView) return;

    const controls = animate(0, target, {
      duration: 1.35,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (latest) => {
        if (decimals > 0) {
          setDisplayValue(latest.toFixed(decimals));
        } else {
          setDisplayValue(Math.round(latest).toLocaleString('en-US'));
        }
      },
    });
    return () => controls.stop();
  }, [isInView, target, decimals, shouldReduceMotion]);

  return (
    <span ref={ref} className="tabular-nums">
      {displayValue}
      {suffix}
    </span>
  );
};

export const LandingPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    if (location.hash) {
      const targetId = location.hash.replace(/^#/, '');
      const timer = setTimeout(() => {
        const el = document.getElementById(targetId);
        if (el) {
          el.scrollIntoView({
            behavior: shouldReduceMotion ? 'auto' : 'smooth',
            block: 'start',
          });
        }
      }, 90);
      return () => clearTimeout(timer);
    }
  }, [location.hash, shouldReduceMotion]);

  const heroHeadlineLines = [
    { words: ['Real', 'Work.'], gradient: false },
    { words: ['Real', 'People.'], gradient: false },
    { words: ['Greater', 'Impact.'], gradient: true },
  ];

  return (
    <div className="bg-white text-slate-900 selection:bg-[#1463E8] selection:text-white">
      {/* Premium SaaS Hero Section */}
      <MotionConfig reducedMotion="user">
        <motion.section
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
          className="relative pt-10 pb-14 sm:pt-14 sm:pb-16 lg:pt-16 lg:pb-20 bg-gradient-to-br from-[#F4F8FF] via-[#F9FBFF] to-[#EAF1FF] text-slate-900 overflow-hidden border-b border-blue-100/80"
        >
          {/* Ambient Organic Background Shapes */}
          <motion.div
            aria-hidden="true"
            animate={!shouldReduceMotion ? { y: [0, -10, 0], x: [0, 6, 0] } : undefined}
            transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute -top-24 -right-20 w-[560px] h-[560px] rounded-full bg-gradient-to-br from-[#1463E8]/15 via-blue-200/35 to-indigo-200/30 blur-3xl pointer-events-none"
          />
          <motion.div
            aria-hidden="true"
            animate={!shouldReduceMotion ? { y: [0, 10, 0], x: [0, -6, 0] } : undefined}
            transition={{ duration: 9.5, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute -bottom-24 left-1/4 w-[460px] h-[300px] rounded-full bg-gradient-to-tr from-blue-100/60 via-indigo-100/40 to-sky-100/40 blur-3xl pointer-events-none"
          />

          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
            {/* Two-Column Main Hero Content (~42% text / ~58% image on desktop) */}
            <div className="grid grid-cols-1 lg:grid-cols-[42fr_58fr] gap-10 lg:gap-8 xl:gap-12 items-center">
              {/* Left Column */}
              <div className="space-y-5 sm:space-y-6 text-left">
                {/* Badge */}
                <motion.div
                  initial={{ opacity: 0, y: -14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                  className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/90 backdrop-blur-sm border border-blue-200/80 shadow-xs text-xs font-semibold text-slate-700"
                >
                  <GraduationCap className="w-4 h-4 text-[#1463E8] shrink-0" />
                  <span>Student &bull; Business &bull; Real Impact</span>
                </motion.div>

                {/* Staggered Word Headline */}
                <h1 className="text-4xl sm:text-5xl lg:text-[3.25rem] xl:text-[3.85rem] font-extrabold tracking-tight leading-[1.06] text-slate-900">
                  {heroHeadlineLines.map((line, lineIdx) => (
                    <span key={lineIdx} className="block">
                      {line.words.map((word, wordIdx) => {
                        const globalIdx = lineIdx * 2 + wordIdx;
                        return (
                          <motion.span
                            key={`${lineIdx}-${word}`}
                            initial={{ opacity: 0, y: 18 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{
                              duration: 0.5,
                              delay: 0.08 + globalIdx * 0.06,
                              ease: [0.22, 1, 0.36, 1],
                            }}
                            className={`inline-block mr-[0.26em] last:mr-0 ${
                              line.gradient
                                ? 'bg-gradient-to-r from-[#1463E8] via-blue-600 to-indigo-600 bg-clip-text text-transparent'
                                : ''
                            }`}
                          >
                            {word}
                          </motion.span>
                        );
                      })}
                    </span>
                  ))}
                </h1>

                {/* Description */}
                <motion.p
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.55, delay: 0.38, ease: [0.22, 1, 0.36, 1] }}
                  className="text-base sm:text-[17px] text-slate-600 leading-relaxed max-w-lg font-normal"
                >
                  InternBridge connects students with real-world projects from businesses, helping you build skills, gain experience and make a difference — together.
                </motion.p>

                {/* CTA Buttons */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.55, delay: 0.48, ease: [0.22, 1, 0.36, 1] }}
                  className="flex flex-wrap items-center gap-3.5 pt-1"
                >
                  <button
                    type="button"
                    onClick={() => navigate('/projects')}
                    className="px-6 py-3.5 rounded-full bg-gradient-to-r from-[#1463E8] via-blue-600 to-indigo-600 hover:from-blue-600 hover:to-indigo-500 text-white text-sm font-semibold inline-flex items-center gap-2.5 shadow-lg shadow-[#1463E8]/25 hover:shadow-xl hover:shadow-[#1463E8]/35 transition-all duration-200 cursor-pointer hover:scale-[1.03] active:scale-[0.98]"
                  >
                    <span>Explore Projects</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>

                  <button
                    type="button"
                    onClick={() => navigate('/how-it-works')}
                    className="px-6 py-3.5 rounded-full bg-white/95 hover:bg-blue-50/80 text-slate-800 border border-blue-200/90 hover:border-[#1463E8] text-sm font-semibold inline-flex items-center gap-2 shadow-xs hover:shadow-md transition-all duration-200 cursor-pointer hover:scale-[1.03] active:scale-[0.98]"
                  >
                    <PlayCircle className="w-4 h-4 text-[#1463E8]" />
                    <span>How It Works</span>
                  </button>
                </motion.div>
              </div>

              {/* Right Column: Curved Organic Blue Backdrop + Students Photo + Floating Glass Cards */}
              <div className="relative lg:pl-4 py-2 sm:py-4">
                <div className="relative mx-auto w-full max-w-xl lg:max-w-none">
                  {/* Organic Curved Blue Shapes Behind Image */}
                  <motion.div
                    aria-hidden="true"
                    animate={
                      !shouldReduceMotion
                        ? { y: [0, -8, 0], rotate: [0, 2, 0] }
                        : undefined
                    }
                    transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
                    className="absolute -inset-3 sm:-inset-5 rounded-[44%_56%_58%_42%/46%_42%_58%_54%] bg-gradient-to-tr from-[#1463E8]/22 via-blue-300/35 to-indigo-300/30 blur-xl pointer-events-none"
                  />
                  <motion.div
                    aria-hidden="true"
                    animate={
                      !shouldReduceMotion
                        ? { y: [0, 7, 0], rotate: [0, -1.5, 0] }
                        : undefined
                    }
                    transition={{ duration: 6.2, repeat: Infinity, ease: 'easeInOut' }}
                    className="absolute -top-3 right-6 w-4/5 h-4/5 rounded-[52%_48%_40%_60%/55%_45%_55%_45%] bg-gradient-to-bl from-[#1463E8]/18 via-sky-200/45 to-indigo-100/40 pointer-events-none"
                  />

                  {/* Main Students Collaboration Image */}
                  <motion.div
                    initial={{ opacity: 0, scale: 0.94 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.7, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
                    className="relative z-10 rounded-3xl overflow-hidden bg-white shadow-[0_24px_60px_-15px_rgba(20,99,232,0.20)] ring-1 ring-blue-100/90"
                  >
                    <div className="relative w-full aspect-[16/9]">
                      <img
                        src={heroStudentsImg}
                        alt="Four college students collaborating around a laptop on InternBridge"
                        className="w-full h-full object-cover object-[50%_28%] select-none"
                        loading="eager"
                        decoding="async"
                      />
                      {/* Soft bottom edge blend matching light hero aesthetic */}
                      <div
                        aria-hidden="true"
                        className="absolute inset-x-0 bottom-0 h-8 bg-gradient-to-t from-white/35 to-transparent pointer-events-none"
                      />
                    </div>
                  </motion.div>

                  {/* Floating Glassmorphism Cards: Floating around image on md+, clean grid below on mobile */}
                  <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-2.5 md:mt-0 md:block">
                    {HERO_FLOATING_CARDS.map((card) => {
                      const CardIcon = card.icon;
                      return (
                        <motion.div
                          key={card.id}
                          initial={{ opacity: 0, y: 14, scale: 0.95 }}
                          animate={
                            !shouldReduceMotion
                              ? {
                                  opacity: 1,
                                  scale: 1,
                                  y: card.floatY,
                                }
                              : { opacity: 1, y: 0, scale: 1 }
                          }
                          transition={{
                            opacity: { duration: 0.45, delay: card.delay },
                            scale: { duration: 0.45, delay: card.delay },
                            y: !shouldReduceMotion
                              ? {
                                  duration: card.duration,
                                  repeat: Infinity,
                                  ease: 'easeInOut',
                                  delay: card.delay,
                                }
                              : { duration: 0.45, delay: card.delay },
                          }}
                          className={`${card.positionClass} flex items-center gap-2.5 md:gap-2.5 lg:gap-3 px-3.5 py-2.5 md:px-3 md:py-2 lg:px-4 lg:py-2.5 rounded-2xl bg-white/85 backdrop-blur-md border border-white/95 shadow-[0_12px_30px_rgba(15,23,42,0.09)] ring-1 ring-blue-100/70 md:max-w-[215px] lg:max-w-[245px]`}
                        >
                          <div className="w-8 h-8 lg:w-9 lg:h-9 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center text-[#1463E8] shrink-0">
                            <CardIcon className="w-4 h-4 lg:w-[18px] lg:h-[18px]" />
                          </div>
                          <div className="min-w-0">
                            <div className="text-xs lg:text-[13px] font-bold text-slate-900 leading-tight truncate">
                              {card.title}
                            </div>
                            <div className="text-[11px] lg:text-xs text-slate-500 leading-snug mt-0.5">
                              {card.subtitle}
                            </div>
                          </div>
                        </motion.div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>

            {/* Statistics Row: 4 horizontal stats with subtle vertical separators (2x2 on mobile) */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.55, ease: [0.22, 1, 0.36, 1] }}
              className="mt-10 lg:mt-12 pt-7 border-t border-blue-200/60"
            >
              <div className="grid grid-cols-2 md:grid-cols-4 gap-y-5 gap-x-4 md:gap-0 md:divide-x md:divide-blue-200/70 max-w-4xl">
                {HERO_STATS.map((stat, idx) => {
                  const StatIcon = stat.icon;
                  return (
                    <div
                      key={stat.id}
                      className={`flex items-center gap-3 ${
                        idx === 0 ? 'md:pr-6' : 'md:px-6'
                      }`}
                    >
                      <div className="w-10 h-10 rounded-xl bg-white/90 border border-blue-100 shadow-2xs flex items-center justify-center text-[#1463E8] shrink-0">
                        <StatIcon className="w-[18px] h-[18px]" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-lg sm:text-xl font-extrabold text-slate-900 leading-tight">
                          <AnimatedStatNumber
                            target={stat.target}
                            decimals={stat.decimals}
                            suffix={stat.suffix}
                          />
                        </div>
                        <div className="text-xs font-medium text-slate-500 truncate">
                          {stat.label}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </motion.div>
          </div>
        </motion.section>
      </MotionConfig>

      {/* Why Choose InternBridge / Features Section */}
      <MotionConfig reducedMotion="user">
        <section
          aria-labelledby="why-internbridge-heading"
          className="relative py-20 sm:py-24 lg:py-28 bg-gradient-to-b from-white via-[#F7FAFF] to-[#F1F6FF] text-slate-900 border-b border-blue-100/80 overflow-hidden"
        >
          {/* Subtle Ambient Background Accents */}
          <div
            aria-hidden="true"
            className="absolute top-0 left-1/2 -translate-x-1/2 w-[780px] h-[280px] rounded-full bg-gradient-to-r from-blue-100/45 via-indigo-100/35 to-sky-100/45 blur-3xl pointer-events-none"
          />

          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
            {/* Section Header */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              className="max-w-2xl mx-auto text-center space-y-4 mb-14 sm:mb-16"
            >
              <span className="inline-flex items-center px-3.5 py-1.5 rounded-full bg-blue-50/90 border border-blue-200/75 text-[11px] font-bold uppercase tracking-[0.16em] text-[#1463E8]">
                WHY INTERNBRIDGE
              </span>

              <h2
                id="why-internbridge-heading"
                className="text-3xl sm:text-4xl lg:text-[2.75rem] font-extrabold tracking-tight text-slate-900 leading-[1.14]"
              >
                Everything You Need to{' '}
                <span className="bg-gradient-to-r from-[#1463E8] via-blue-600 to-indigo-600 bg-clip-text text-transparent">
                  Build Your Future
                </span>
              </h2>

              <p className="text-base sm:text-[17px] text-slate-600 leading-relaxed">
                InternBridge bridges the gap between campus learning and industry expectations—connecting you with real opportunities, collaborative squads, and practical experience that matters.
              </p>
            </motion.div>

            {/* 6-Card Responsive Grid: 3 cols desktop, 2 cols tablet, 1 col mobile */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
              {WHY_INTERNBRIDGE_FEATURES.map((feature, idx) => {
                const FeatureIcon = feature.icon;
                return (
                  <motion.div
                    key={feature.id}
                    initial={{ opacity: 0, y: 22 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.15 }}
                    transition={{
                      duration: 0.45,
                      delay: idx * 0.07,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    whileHover={shouldReduceMotion ? undefined : { y: -5 }}
                    className="group relative h-full rounded-2xl bg-white/90 backdrop-blur-sm border border-slate-200/80 hover:border-blue-300/90 p-6 sm:p-7 shadow-[0_4px_20px_rgba(15,23,42,0.03)] hover:shadow-[0_18px_38px_rgba(20,99,232,0.10)] transition-all duration-300 flex flex-col justify-between overflow-hidden"
                  >
                    {/* Subtle Hover Gradient Tint */}
                    <div
                      aria-hidden="true"
                      className={`absolute inset-0 bg-gradient-to-br ${feature.glow} opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none`}
                    />

                    <div className="relative z-10">
                      <div
                        className={`w-12 h-12 rounded-xl border flex items-center justify-center mb-5 transition-all duration-300 group-hover:scale-110 group-hover:-rotate-3 shadow-2xs ${feature.iconBg}`}
                      >
                        <FeatureIcon className="w-5 h-5" />
                      </div>

                      <h3 className="text-lg font-bold text-slate-900 tracking-tight group-hover:text-[#1463E8] transition-colors duration-200">
                        {feature.title}
                      </h3>

                      <p className="mt-2.5 text-sm text-slate-600 leading-relaxed">
                        {feature.description}
                      </p>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </section>
      </MotionConfig>

      {/* How InternBridge Works Interactive Journey */}
      <HowItWorksSection />

      {/* Explore Projects Discovery Showcase */}
      <ExploreProjectsSection />

      {/* About InternBridge Section */}
      <MotionConfig reducedMotion="user">
        <section
          id="about"
          className="scroll-mt-24 py-16 sm:py-20 bg-white border-t border-slate-100"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="max-w-3xl mx-auto text-center space-y-3"
            >
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 border border-blue-100 text-[11px] font-bold uppercase tracking-wider text-[#2563EB]">
                <Sparkles className="w-3.5 h-3.5" />
                <span>About InternBridge</span>
              </div>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-[#172033] tracking-tight">
                Bridging Campus Talent and Real-World Industry Impact
              </h2>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                InternBridge is a collaborative project marketplace built to connect ambitious college students with real businesses seeking fresh engineering, design, and digital execution.
              </p>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <motion.div
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.45, delay: 0.05 }}
                className="rounded-2xl bg-[#F7F9FD] border border-slate-200/80 p-6 sm:p-7 space-y-3"
              >
                <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-100 text-[#2563EB] flex items-center justify-center">
                  <GraduationCap className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-bold text-[#172033]">Why InternBridge Was Created</h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Too many students graduate with theoretical knowledge but struggle to prove real-world readiness, while growing startups and SMEs lack accessible, motivated talent for scoped projects. InternBridge closes that gap with structured, practical project briefs.
                </p>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.45, delay: 0.1 }}
                className="rounded-2xl bg-[#F7F9FD] border border-slate-200/80 p-6 sm:p-7 space-y-3"
              >
                <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-100 text-[#4F46E5] flex items-center justify-center">
                  <Handshake className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-bold text-[#172033]">How Students &amp; Businesses Connect</h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Businesses publish clear project briefs with deliverables and timelines. Students can apply individually or form multidisciplinary squads, collaborate with teammates, submit proposals, and earn verifiable portfolio proof upon completion.
                </p>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.45, delay: 0.15 }}
                className="rounded-2xl bg-white border border-slate-200/80 p-6 sm:p-7 shadow-2xs space-y-3"
              >
                <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-100 text-[#2563EB] flex items-center justify-center">
                  <Target className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-bold text-[#172033]">Our Mission</h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Empower every student to graduate with real industry experience, teamwork confidence, and a portfolio backed by genuine business outcomes rather than generic sample projects.
                </p>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.45, delay: 0.2 }}
                className="rounded-2xl bg-white border border-slate-200/80 p-6 sm:p-7 shadow-2xs space-y-3"
              >
                <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-100 text-[#4F46E5] flex items-center justify-center">
                  <Eye className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-bold text-[#172033]">Our Vision</h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Become the trusted launchpad where college talent, peer squads, and forward-thinking companies collaborate seamlessly to build meaningful products and launch careers.
                </p>
              </motion.div>
            </div>
          </div>
        </section>
      </MotionConfig>

      {/* Join InternBridge Call-to-Action Section */}
      <JoinCtaSection />
    </div>
  );
};
