import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import {
  Compass,
  Users,
  Briefcase,
  ArrowRight,
  Sparkles,
  ChevronRight,
  FileCheck2,
  Award,
  Search,
  Check,
  GraduationCap,
  PlayCircle,
  Rocket,
  CheckCircle2,
  Building2,
  Star,
} from 'lucide-react';
import { formatINR } from '../../utils/matching';
import { motion, AnimatePresence, MotionConfig, useInView, useReducedMotion, animate } from 'motion/react';
import { Button } from '../../components/ui/Button';
import { AvatarGroup } from '../../components/ui/AvatarGroup';
import heroStudentsImg from '../../assets/images/hero-students-collaboration.png';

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
  const { projects } = useApp();
  const navigate = useNavigate();
  const shouldReduceMotion = useReducedMotion();

  const [activeWorkflowStep, setActiveWorkflowStep] = useState(0);

  const workflowSteps = [
    {
      step: '01',
      title: 'Discover Projects',
      desc: 'Browse active briefs posted by businesses seeking student teams and individual talent for practical engineering and design tasks.',
      badge: 'Step 1: Discovery',
      highlight: 'Real-World Briefs',
      preview: {
        headline: 'Verified Business Briefs with Clear Scopes',
        sub: 'Filter by tech stack, project duration, and remote requirements without vague or unpaid assignments.',
        icon: Search,
        tags: ['React Storefront', 'UI/UX Design', 'API Integration', 'Mobile App'],
      },
    },
    {
      step: '02',
      title: 'Form a Team',
      desc: 'Connect with peers across disciplines—combining developers, designers, and strategists to build balanced project squads.',
      badge: 'Step 2: Team Building',
      highlight: 'Cross-Disciplinary Squads',
      preview: {
        headline: 'Collaborative Squad Formation',
        sub: 'Invite teammates, align on project goals, and present a unified front to business founders.',
        icon: Users,
        tags: ['Full-Stack Lead', 'UI Designer', 'Product Strategist', 'Shared Portfolio'],
      },
    },
    {
      step: '03',
      title: 'Apply with Your Portfolio',
      desc: 'Submit transparent portfolio links, GitHub repositories, and design prototypes rather than traditional paper resumes.',
      badge: 'Step 3: Application',
      highlight: 'Portfolio-First',
      preview: {
        headline: 'Proof Over Paper Resumes',
        sub: 'Businesses review real deliverables, past project contributions, and technical proof directly.',
        icon: FileCheck2,
        tags: ['GitHub Linked', 'Figma Wireframes', 'Code Samples', 'Verified Profile'],
      },
    },
    {
      step: '04',
      title: 'Collaborate & Deliver',
      desc: 'Work side-by-side with business founders, deliver working software or design artifacts, and build verified experience.',
      badge: 'Step 4: Collaboration',
      highlight: 'Direct Founder Mentorship',
      preview: {
        headline: 'Direct Mentorship & Real Experience',
        sub: 'Gain hands-on industry exposure, milestone feedback, and verifiable project credentials for your resume.',
        icon: Award,
        tags: ['Direct Access', 'Milestone Reviews', 'Production Deliverables', 'Verified Experience'],
      },
    },
  ];

  const featuredProjects = projects.slice(0, 3);
  const heroHeadlineLines = [
    { words: ['Real', 'Work.'], gradient: false },
    { words: ['Real', 'People.'], gradient: false },
    { words: ['Greater', 'Impact.'], gradient: true },
  ];

  return (
    <div className="bg-[#141414] text-[#F4F0E8] selection:bg-indigo-600 selection:text-white">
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

      {/* Editorial Section: Warm Ivory Surface */}
      <section className="py-28 bg-[#F4F0E8] text-[#141414] relative">
        <div className="max-w-7xl mx-auto px-6 sm:px-8 space-y-20">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 border-b border-[#141414]/15 pb-12">
            <div className="space-y-4 max-w-2xl">
              <span className="text-xs font-mono uppercase tracking-widest text-indigo-700 bg-indigo-500/10 border border-indigo-500/20 px-3.5 py-1.5 rounded-full">
                How InternBridge Works
              </span>
              <h2 className="text-4xl sm:text-6xl font-display font-bold tracking-tight text-[#141414]">
                From discovery to real-world collaboration.
              </h2>
            </div>
            <p className="text-base text-[#141414]/70 max-w-sm leading-relaxed">
              A transparent four-step workflow designed to connect ambitious student talent directly with growing businesses.
            </p>
          </div>

          {/* Workflow Interactive Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            {/* Left: Interactive Tabs */}
            <div className="lg:col-span-5 space-y-4">
              {workflowSteps.map((item, idx) => {
                const isActive = activeWorkflowStep === idx;
                return (
                  <button
                    key={item.step}
                    onClick={() => setActiveWorkflowStep(idx)}
                    className={`w-full text-left p-6 rounded-2xl transition-all duration-300 cursor-pointer border flex items-start gap-5 ${
                      isActive
                        ? 'bg-white border-[#141414] shadow-xl shadow-black/5 scale-[1.01]'
                        : 'bg-[#F4F0E8] border-[#141414]/15 hover:bg-white/60 hover:border-[#141414]/30'
                    }`}
                  >
                    <div className={`w-11 h-11 rounded-xl flex items-center justify-center font-display font-bold text-sm shrink-0 transition-colors ${
                      isActive ? 'bg-[#141414] text-white' : 'bg-[#141414]/5 text-[#141414]/70'
                    }`}>
                      {item.step}
                    </div>
                    <div className="space-y-1.5">
                      <div className="text-xs font-mono uppercase tracking-wider text-indigo-700 font-semibold">{item.badge}</div>
                      <h3 className="font-display font-bold text-xl text-[#141414]">{item.title}</h3>
                      <p className="text-xs sm:text-sm text-[#141414]/70 leading-relaxed">{item.desc}</p>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Right: Dynamic Step Preview */}
            <div className="lg:col-span-7">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeWorkflowStep}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                  transition={{ duration: 0.3 }}
                  className="bg-white border border-[#141414]/15 rounded-3xl p-8 sm:p-12 shadow-2xl shadow-black/5 space-y-8 relative overflow-hidden"
                >
                  <div className="flex items-center justify-between">
                    <div className="w-14 h-14 rounded-2xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600">
                      {React.createElement(workflowSteps[activeWorkflowStep].preview.icon, { className: 'w-7 h-7' })}
                    </div>
                    <span className="px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 font-mono font-bold text-xs border border-indigo-200">
                      {workflowSteps[activeWorkflowStep].highlight}
                    </span>
                  </div>

                  <div className="space-y-3">
                    <h3 className="text-2xl sm:text-4xl font-display font-bold text-[#141414]">
                      {workflowSteps[activeWorkflowStep].preview.headline}
                    </h3>
                    <p className="text-[#141414]/70 text-base leading-relaxed">
                      {workflowSteps[activeWorkflowStep].preview.sub}
                    </p>
                  </div>

                  <div className="space-y-3 pt-4 border-t border-[#141414]/10">
                    <div className="text-xs font-mono font-bold uppercase tracking-wider text-[#141414]/50">Key Deliverables</div>
                    <div className="flex flex-wrap gap-2">
                      {workflowSteps[activeWorkflowStep].preview.tags.map((tag) => (
                        <div key={tag} className="px-3.5 py-2 rounded-xl bg-[#F4F0E8] border border-[#141414]/10 text-[#141414] text-xs font-mono font-semibold flex items-center gap-2">
                          <Check className="w-3.5 h-3.5 text-indigo-600" />
                          <span>{tag}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="pt-2">
                    <button
                      onClick={() => navigate('/projects')}
                      className="px-7 py-3.5 rounded-xl bg-[#141414] hover:bg-black text-white font-semibold text-sm flex items-center gap-2.5 transition-all cursor-pointer"
                    >
                      <span>Explore Active Projects</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Projects Portfolio Index (Warm Ivory Surface continued) */}
      <section className="py-28 bg-[#F4F0E8] border-t border-[#141414]/15">
        <div className="max-w-7xl mx-auto px-6 sm:px-8 space-y-16">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-8">
            <div className="space-y-4 max-w-2xl">
              <span className="text-xs font-mono uppercase tracking-widest text-indigo-700 bg-indigo-500/10 border border-indigo-500/20 px-3.5 py-1.5 rounded-full">
                Curated Opportunities
              </span>
              <h2 className="text-4xl sm:text-6xl font-display font-bold tracking-tight text-[#141414]">
                Featured real-world projects.
              </h2>
              <p className="text-[#141414]/70 text-base sm:text-lg">
                Browse active project briefs posted by businesses seeking individual student talent and cross-functional teams.
              </p>
            </div>
            <button
              onClick={() => navigate('/projects')}
              className="px-6 py-3.5 rounded-xl bg-white hover:bg-white/80 text-[#141414] border border-[#141414]/15 font-semibold text-sm flex items-center gap-2 transition-all cursor-pointer shadow-sm"
            >
              <Compass className="w-4 h-4 text-indigo-600" />
              <span>View All Projects</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {featuredProjects.map((project) => (
              <motion.div
                key={project.id}
                whileHover={{ y: -4 }}
                transition={{ duration: 0.2 }}
                className="bg-white border border-[#141414]/15 rounded-3xl p-8 shadow-sm hover:shadow-xl hover:border-[#141414] transition-all flex flex-col justify-between space-y-8"
              >
                <div className="space-y-5">
                  <div className="flex items-center justify-between">
                    <span className="px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 font-mono text-xs font-semibold border border-indigo-100">
                      {project.category}
                    </span>
                    <span className="text-xs font-mono font-bold text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
                      {formatINR(project.budgetAmount)}
                    </span>
                  </div>

                  <div className="space-y-2.5">
                    <h3 className="font-display font-bold text-2xl text-[#141414] hover:text-indigo-600 transition-colors">
                      {project.title}
                    </h3>
                    <p className="text-xs font-mono text-[#141414]/60">
                      {project.businessName} • {project.arrangement}
                    </p>
                    <p className="text-sm text-[#141414]/70 line-clamp-3 leading-relaxed pt-1">
                      {project.shortDescription}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-1.5 pt-2">
                    {project.requiredSkills.slice(0, 3).map((skill) => (
                      <span key={skill} className="px-3 py-1 rounded-lg bg-[#F4F0E8] text-[#141414]/80 text-xs font-mono border border-[#141414]/10">
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="pt-6 border-t border-[#141414]/10 flex items-center justify-between">
                  <span className="text-xs font-mono text-[#141414]/60">{project.durationWeeks} weeks duration</span>
                  <button
                    onClick={() => navigate(`/projects/${project.id}`)}
                    className="text-xs font-mono font-bold text-indigo-700 hover:text-indigo-800 flex items-center gap-1 cursor-pointer"
                  >
                    <span>View Brief</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Cinematic Closing Section (Ink Black) */}
      <section className="py-28 bg-[#141414] text-[#F4F0E8] relative overflow-hidden border-t border-white/10">
        <div className="absolute inset-0 bg-noise opacity-20 pointer-events-none" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[350px] bg-indigo-600/15 blur-[120px] pointer-events-none rounded-full" />

        <div className="max-w-5xl mx-auto px-6 sm:px-8 text-center space-y-10 relative z-10">
          <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-indigo-400 bg-white/5 border border-white/10 px-4 py-2 rounded-full">
            <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
            <span>Begin Your Journey</span>
          </div>

          <h2 className="text-4xl sm:text-6xl font-display font-bold tracking-tight text-white">
            Ready to build your real-world portfolio?
          </h2>

          <p className="text-[#141414]/70 text-base sm:text-xl max-w-2xl mx-auto text-[#F4F0E8]/70">
            Connect with forward-thinking businesses, form high-performing student squads, and showcase your engineering or design capabilities.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-5 pt-6">
            <button
              onClick={() => navigate('/register')}
              className="px-8 py-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold flex items-center gap-3 shadow-xl shadow-indigo-600/30 transition-all cursor-pointer hover:scale-105"
            >
              <span>Get Started as Student</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              onClick={() => navigate('/business/projects/new')}
              className="px-8 py-4 rounded-xl bg-white/5 hover:bg-white/10 text-white border border-white/15 font-semibold flex items-center gap-3 transition-all cursor-pointer hover:border-white/30"
            >
              <Briefcase className="w-4 h-4 text-indigo-400" />
              <span>Post a Project as Business</span>
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
