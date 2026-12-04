import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Users,
  Briefcase,
  ArrowRight,
  Sparkles,
  GraduationCap,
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
import { api } from '../../services/api';
import { HowItWorksSection } from '../../components/landing/HowItWorksSection';
import { ExploreProjectsSection } from '../../components/landing/ExploreProjectsSection';
import { JoinCtaSection } from '../../components/landing/JoinCtaSection';

const HERO_STAT_ITEMS = [
  { id: 'projects', icon: Briefcase, key: 'projects', decimals: 0, suffix: '', label: 'Projects' },
  { id: 'students', icon: Users, key: 'students', decimals: 0, suffix: '', label: 'Students' },
  { id: 'businesses', icon: Building2, key: 'businesses', decimals: 0, suffix: '', label: 'Businesses' },
  { id: 'rating', icon: Star, staticTarget: 4.8, decimals: 1, suffix: '/5', label: 'User Rating' },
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
  const [heroStats, setHeroStats] = useState({ projects: 0, students: 0, businesses: 0 });
  const [statsLoading, setStatsLoading] = useState(true);
  const [statsError, setStatsError] = useState(false);

  useEffect(() => {
    let isMounted = true;
    const fetchHeroStats = async () => {
      try {
        setStatsLoading(true);
        setStatsError(false);
        const res = await api.stats.getPublic();
        const data = res?.data;
        if (isMounted && data) {
          setHeroStats({
            projects: Number.isFinite(Number(data.projects)) ? Number(data.projects) : 0,
            students: Number.isFinite(Number(data.students)) ? Number(data.students) : 0,
            businesses: Number.isFinite(Number(data.businesses)) ? Number(data.businesses) : 0,
          });
        }
      } catch {
        if (isMounted) {
          setStatsError(true);
        }
      } finally {
        if (isMounted) {
          setStatsLoading(false);
        }
      }
    };
    fetchHeroStats();
    return () => {
      isMounted = false;
    };
  }, []);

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
      {/* Hero Section */}
      <MotionConfig reducedMotion="user">
        <motion.section
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.45, ease: 'easeOut' }}
          className="relative pt-8 pb-10 sm:pt-10 sm:pb-12 lg:pt-[clamp(2rem,3.5vh,3.25rem)] lg:pb-[clamp(2.25rem,4vh,3.75rem)] bg-[#F7F9FF] text-[#101B3C] overflow-hidden"
        >
          {/* Subtle Ambient Background Wash */}
          <div
            aria-hidden="true"
            className="absolute -top-32 -right-24 w-[680px] h-[680px] rounded-full bg-[radial-gradient(circle_at_center,rgba(23,105,245,0.10)_0%,rgba(49,88,237,0.04)_48%,transparent_72%)] pointer-events-none"
          />
          <div
            aria-hidden="true"
            className="absolute -bottom-32 -left-24 w-[520px] h-[420px] rounded-full bg-[radial-gradient(circle_at_center,rgba(23,105,245,0.07)_0%,transparent_70%)] pointer-events-none"
          />

          <div className="w-full max-w-[1400px] mx-auto px-5 sm:px-8 lg:px-10 xl:px-12 relative z-10">
            {/* Fluid Two-Column Hero Layout (~42–44% text / ~56–58% visual on laptop & desktop) */}
            <div className="grid grid-cols-1 lg:grid-cols-[minmax(380px,0.88fr)_minmax(480px,1.12fr)] xl:grid-cols-[minmax(440px,0.84fr)_minmax(560px,1.16fr)] gap-8 sm:gap-10 lg:gap-8 xl:gap-12 items-center">
              {/* Left Column: Headline, Supporting Copy, CTAs */}
              <div className="space-y-5 sm:space-y-6 text-left min-w-0">
                {/* Headline */}
                <h1 className="text-[clamp(2.2rem,3.9vw,3.75rem)] sm:text-[2.85rem] lg:text-[clamp(2.55rem,3.9vw,3.75rem)] font-extrabold tracking-[-0.025em] leading-[1.07] text-[#101B3C]">
                  {heroHeadlineLines.map((line, lineIdx) => (
                    <span key={lineIdx} className="block">
                      {line.words.map((word, wordIdx) => {
                        const globalIdx = lineIdx * 2 + wordIdx;
                        return (
                          <motion.span
                            key={`${lineIdx}-${word}`}
                            initial={{ opacity: 0, y: 16 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{
                              duration: 0.48,
                              delay: 0.06 + globalIdx * 0.055,
                              ease: [0.22, 1, 0.36, 1],
                            }}
                            className={`inline-block mr-[0.25em] last:mr-0 ${
                              line.gradient
                                ? 'bg-gradient-to-r from-[#1769F5] to-[#3158ED] bg-clip-text text-transparent'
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

                {/* Supporting Paragraph */}
                <motion.p
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.34, ease: [0.22, 1, 0.36, 1] }}
                  className="text-[clamp(0.95rem,1.15vw,1.08rem)] text-[#475569] leading-relaxed max-w-[470px] font-normal"
                >
                  InternBridge connects students with real-world projects from businesses, helping you build skills, gain experience and make a difference — together.
                </motion.p>

                {/* CTA Button: Desktop -> Explore Projects | Mobile/Tablet -> Get Started */}
                <motion.div
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.42, ease: [0.22, 1, 0.36, 1] }}
                  className="pt-1"
                >
                  <button
                    type="button"
                    onClick={() => navigate('/login')}
                    className="hidden lg:inline-flex items-center gap-2 px-6 py-3 rounded-full bg-gradient-to-r from-[#1769F5] to-[#3158ED] hover:from-[#1258D4] hover:to-[#2748D6] text-white text-sm font-semibold shadow-[0_10px_24px_-6px_rgba(23,105,245,0.45)] hover:shadow-[0_14px_28px_-6px_rgba(23,105,245,0.55)] transition-all duration-200 cursor-pointer hover:scale-[1.02] active:scale-[0.98]"
                  >
                    <span>Explore Projects</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>

                  <button
                    type="button"
                    onClick={() => navigate('/login')}
                    className="inline-flex lg:hidden items-center justify-center gap-2 px-7 py-3.5 rounded-full bg-gradient-to-r from-[#1769F5] to-[#3158ED] hover:from-[#1258D4] hover:to-[#2748D6] text-white text-sm sm:text-base font-semibold shadow-[0_10px_24px_-6px_rgba(23,105,245,0.45)] hover:shadow-[0_14px_28px_-6px_rgba(23,105,245,0.55)] transition-all duration-200 cursor-pointer hover:scale-[1.02] active:scale-[0.98]"
                  >
                    <span>Get Started</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </motion.div>
              </div>

              {/* Right Column: Seamless Organic Background Integration + Students Visual */}
              <div className="relative flex items-center justify-center lg:justify-end min-w-0">
                <div className="relative w-full max-w-[600px] sm:max-w-[640px] lg:max-w-none mx-auto">
                  {/* Soft Organic Ambient Blue Shapes Behind Visual */}
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 760 540"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    className="absolute -inset-x-6 -inset-y-6 w-[110%] h-[112%] pointer-events-none select-none"
                  >
                    <path
                      d="M150 96C236 22 398 14 514 68C632 122 728 214 708 334C688 454 544 510 388 504C232 498 86 430 62 316C38 202 64 170 150 96Z"
                      fill="#DCE8FF"
                      fillOpacity="0.45"
                    />
                    <path
                      d="M236 68C346 28 492 52 598 134C704 216 716 348 634 426C552 504 378 494 258 438C138 382 126 108 236 68Z"
                      fill="url(#heroOrganicBlue)"
                      fillOpacity="0.14"
                    />
                    <circle cx="92" cy="148" r="24" fill="#1769F5" fillOpacity="0.08" />
                    <circle cx="688" cy="408" r="18" fill="#3158ED" fillOpacity="0.10" />
                    <defs>
                      <linearGradient id="heroOrganicBlue" x1="180" y1="60" x2="650" y2="460" gradientUnits="userSpaceOnUse">
                        <stop stopColor="#1769F5" />
                        <stop offset="1" stopColor="#3158ED" />
                      </linearGradient>
                    </defs>
                  </svg>

                  {/* Seamless Edge-Blended Students Collaboration Visual (No Card/Border/Shadow) */}
                  <motion.div
                    initial={{ opacity: 0, scale: 0.96 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.65, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
                    className="relative z-10 w-full aspect-[16/9]"
                  >
                    <img
                      src={heroStudentsImg}
                      alt="Four college students collaborating around a laptop on InternBridge"
                      className="w-full h-full object-cover object-[50%_24%] select-none"
                      style={{
                        maskImage:
                          'radial-gradient(ellipse 50% 49% at 50% 50%, rgba(0,0,0,1) 52%, rgba(0,0,0,0.85) 68%, rgba(0,0,0,0.35) 84%, rgba(0,0,0,0) 99%)',
                        WebkitMaskImage:
                          'radial-gradient(ellipse 50% 49% at 50% 50%, rgba(0,0,0,1) 52%, rgba(0,0,0,0.85) 68%, rgba(0,0,0,0.35) 84%, rgba(0,0,0,0) 99%)',
                      }}
                      loading="eager"
                      decoding="async"
                    />
                  </motion.div>
                </div>
              </div>
            </div>

            {/* Bottom Statistics Row */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.48, ease: [0.22, 1, 0.36, 1] }}
              className="mt-6 sm:mt-8 lg:mt-[clamp(1.5rem,3vh,2.5rem)] pt-5 border-t border-blue-200/50"
            >
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-y-4 gap-x-4 sm:gap-0 sm:divide-x sm:divide-blue-200/70 max-w-3xl">
                {HERO_STAT_ITEMS.map((stat, idx) => {
                  const StatIcon = stat.icon;
                  const isDynamic = Boolean(stat.key);
                  const targetValue = isDynamic ? heroStats[stat.key] : stat.staticTarget;
                  return (
                    <div
                      key={stat.id}
                      className={`flex items-center gap-3 ${
                        idx === 0 ? 'sm:pr-6' : 'sm:px-6'
                      }`}
                    >
                      <StatIcon className="w-5 h-5 sm:w-[22px] sm:h-[22px] text-[#1769F5] shrink-0" />
                      <div className="min-w-0">
                        <div className="text-lg sm:text-xl font-extrabold text-[#101B3C] leading-tight">
                          {isDynamic && statsLoading ? (
                            <span
                              aria-label={`Loading ${stat.label}`}
                              className="inline-block h-6 w-12 rounded bg-blue-100/80 animate-pulse align-middle"
                            />
                          ) : isDynamic && statsError ? (
                            <span className="tabular-nums text-slate-400">&mdash;</span>
                          ) : (
                            <AnimatedStatNumber
                              target={targetValue}
                              decimals={stat.decimals}
                              suffix={stat.suffix}
                            />
                          )}
                        </div>
                        <div className="text-xs font-medium text-[#475569] truncate">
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
