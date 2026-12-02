import React, { useState } from 'react';
import { motion, MotionConfig, useReducedMotion } from 'motion/react';
import { Link } from 'react-router-dom';
import {
  UserPlus,
  Compass,
  Users,
  Award,
  ArrowRight,
} from 'lucide-react';

const JOURNEY_STEPS = [
  {
    number: '01',
    title: 'Create Your Profile',
    description:
      'Build your professional profile, highlight your skills and showcase what you are passionate about.',
    icon: UserPlus,
    tag: 'Identity & Skills',
    accentRing: 'ring-blue-100 group-hover:ring-blue-200',
    iconGradient: 'from-[#1463E8] to-blue-600',
    badgeBg: 'bg-blue-50 text-[#1463E8] border-blue-200/80',
    glowColor: 'shadow-blue-500/20',
    desktopOffset: 'lg:mt-0',
  },
  {
    number: '02',
    title: 'Discover Opportunities',
    description:
      'Explore exciting projects, internships and opportunities that match your interests.',
    icon: Compass,
    tag: 'Matched Briefs',
    accentRing: 'ring-indigo-100 group-hover:ring-indigo-200',
    iconGradient: 'from-blue-600 to-indigo-600',
    badgeBg: 'bg-indigo-50 text-indigo-600 border-indigo-200/80',
    glowColor: 'shadow-indigo-500/20',
    desktopOffset: 'lg:mt-8',
  },
  {
    number: '03',
    title: 'Collaborate & Build',
    description:
      'Connect with talented teammates, exchange ideas and work together on meaningful projects.',
    icon: Users,
    tag: 'Squads & Mentors',
    accentRing: 'ring-violet-100 group-hover:ring-violet-200',
    iconGradient: 'from-indigo-600 to-violet-600',
    badgeBg: 'bg-violet-50 text-violet-600 border-violet-200/80',
    glowColor: 'shadow-violet-500/20',
    desktopOffset: 'lg:mt-0',
  },
  {
    number: '04',
    title: 'Showcase Your Growth',
    description:
      'Present your completed projects, demonstrate your skills and move closer to your career goals.',
    icon: Award,
    tag: 'Verified Portfolio',
    accentRing: 'ring-sky-100 group-hover:ring-sky-200',
    iconGradient: 'from-sky-500 to-[#1463E8]',
    badgeBg: 'bg-sky-50 text-sky-700 border-sky-200/80',
    glowColor: 'shadow-sky-500/20',
    desktopOffset: 'lg:mt-8',
  },
];

export const HowItWorksSection = () => {
  const [activeStep, setActiveStep] = useState(0);
  const shouldReduceMotion = useReducedMotion();

  return (
    <MotionConfig reducedMotion="user">
      <section
        id="how-it-works"
        aria-labelledby="how-it-works-heading"
        className="scroll-mt-24 relative py-20 sm:py-24 lg:py-28 bg-white text-slate-900 border-b border-blue-100/80 overflow-hidden"
      >
        {/* Subtle Ambient Background Decorations */}
        <div
          aria-hidden="true"
          className="absolute -top-28 right-0 w-[420px] h-[420px] rounded-full bg-gradient-to-bl from-blue-100/50 via-indigo-50/40 to-transparent blur-3xl pointer-events-none"
        />
        <div
          aria-hidden="true"
          className="absolute -bottom-24 left-0 w-[380px] h-[380px] rounded-full bg-gradient-to-tr from-indigo-100/40 via-sky-50/40 to-transparent blur-3xl pointer-events-none"
        />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          {/* Section Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="max-w-2xl mx-auto text-center space-y-4 mb-14 sm:mb-16 lg:mb-20"
          >
            <span className="inline-flex items-center px-3.5 py-1.5 rounded-full bg-blue-50/90 border border-blue-200/75 text-[11px] font-bold uppercase tracking-[0.16em] text-[#1463E8]">
              HOW IT WORKS
            </span>

            <h2
              id="how-it-works-heading"
              className="text-3xl sm:text-4xl lg:text-[2.75rem] font-extrabold tracking-tight text-slate-900 leading-[1.14]"
            >
              Your Journey from{' '}
              <span className="bg-gradient-to-r from-[#1463E8] via-blue-600 to-indigo-600 bg-clip-text text-transparent">
                Learning to Building
              </span>{' '}
              Starts Here
            </h2>

            <p className="text-base sm:text-[17px] text-slate-600 leading-relaxed">
              A simple path to connect, collaborate, gain experience and turn your ideas into real-world impact.
            </p>
          </motion.div>

          {/* Desktop Horizontal Timeline (lg+) & Tablet 2-Col Grid (sm-md) */}
          <div className="hidden sm:block relative">
            {/* Desktop Animated Connecting Progress Line */}
            <div
              aria-hidden="true"
              className="hidden lg:block absolute top-[34px] left-[12.5%] right-[12.5%] h-[3px] rounded-full bg-blue-100/90 overflow-hidden z-0"
            >
              <motion.div
                initial={{ scaleX: 0 }}
                whileInView={{ scaleX: 1 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 1.0, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
                className="w-full h-full origin-left bg-gradient-to-r from-[#1463E8] via-indigo-500 to-sky-500 rounded-full"
              />
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-6 xl:gap-8 relative z-10">
              {JOURNEY_STEPS.map((step, idx) => {
                const StepIcon = step.icon;
                const isActive = activeStep === idx;

                return (
                  <motion.div
                    key={step.number}
                    initial={{ opacity: 0, y: 24 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{
                      duration: 0.5,
                      delay: idx * 0.12,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    onMouseEnter={() => setActiveStep(idx)}
                    onClick={() => setActiveStep(idx)}
                    className="group relative flex flex-col items-center text-center cursor-pointer focus:outline-none"
                  >
                    {/* Circular / Softly Rounded Icon Node on the Timeline Rail */}
                    <div className="relative mb-6 lg:mb-5">
                      <motion.div
                        whileHover={shouldReduceMotion ? undefined : { scale: 1.08, y: -3 }}
                        transition={{ type: 'spring', stiffness: 360, damping: 20 }}
                        className={`w-[68px] h-[68px] rounded-2xl bg-gradient-to-br ${step.iconGradient} text-white flex items-center justify-center shadow-lg ${step.glowColor} ring-[6px] ring-white outline outline-1 ${
                          isActive ? 'outline-blue-300' : 'outline-blue-100/70'
                        } transition-all duration-300`}
                      >
                        <StepIcon className="w-7 h-7 transition-transform duration-300 group-hover:scale-110" />
                      </motion.div>

                      {/* Numbered Pill Label */}
                      <span
                        className={`absolute -top-2 -right-3 px-2 py-0.5 rounded-full text-[11px] font-bold border shadow-xs ${step.badgeBg}`}
                      >
                        {step.number}
                      </span>
                    </div>

                    {/* Step Content Block with Subtle Alternating Depth on Desktop */}
                    <div
                      className={`w-full rounded-2xl p-5 sm:p-6 transition-all duration-300 border ${step.desktopOffset} ${
                        isActive
                          ? 'bg-gradient-to-b from-blue-50/75 to-white border-blue-200/90 shadow-[0_14px_34px_rgba(20,99,232,0.08)]'
                          : 'bg-[#FAFBFD] border-slate-200/75 hover:bg-white hover:border-blue-200/80 hover:shadow-[0_12px_28px_rgba(15,23,42,0.05)]'
                      }`}
                    >
                      <div className="text-[11px] font-bold uppercase tracking-wider text-[#1463E8] mb-1.5">
                        {step.tag}
                      </div>
                      <h3 className="text-lg font-bold text-slate-900 tracking-tight group-hover:text-[#1463E8] transition-colors">
                        {step.title}
                      </h3>
                      <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                        {step.description}
                      </p>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>

          {/* Mobile Vertical Journey Timeline (< sm) */}
          <div className="sm:hidden relative pl-1">
            {/* Vertical Connecting Line */}
            <div
              aria-hidden="true"
              className="absolute left-[27px] top-7 bottom-10 w-[2px] bg-blue-100 overflow-hidden rounded-full"
            >
              <motion.div
                initial={{ scaleY: 0 }}
                whileInView={{ scaleY: 1 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.9, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
                className="w-full h-full origin-top bg-gradient-to-b from-[#1463E8] via-indigo-500 to-sky-500"
              />
            </div>

            <div className="space-y-6 relative z-10">
              {JOURNEY_STEPS.map((step, idx) => {
                const StepIcon = step.icon;
                return (
                  <motion.div
                    key={step.number}
                    initial={{ opacity: 0, y: 18 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{
                      duration: 0.45,
                      delay: idx * 0.08,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className="flex items-start gap-4"
                  >
                    {/* Left Node */}
                    <div className="relative shrink-0">
                      <div
                        className={`w-[54px] h-[54px] rounded-2xl bg-gradient-to-br ${step.iconGradient} text-white flex items-center justify-center shadow-md ${step.glowColor} ring-4 ring-white`}
                      >
                        <StepIcon className="w-5 h-5" />
                      </div>
                      <span
                        className={`absolute -top-1.5 -right-1.5 px-1.5 py-0.5 rounded-full text-[10px] font-bold border shadow-2xs ${step.badgeBg}`}
                      >
                        {step.number}
                      </span>
                    </div>

                    {/* Right Content */}
                    <div className="flex-1 min-w-0 rounded-2xl bg-[#FAFBFD] border border-slate-200/80 p-4 shadow-2xs">
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-[#1463E8]">
                          Step {step.number} &bull; {step.tag}
                        </span>
                      </div>
                      <h3 className="text-base font-bold text-slate-900 leading-snug">
                        {step.title}
                      </h3>
                      <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
                        {step.description}
                      </p>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>

          {/* Subtle Bottom Journey CTA */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.45, delay: 0.35 }}
            className="mt-12 sm:mt-14 lg:mt-16 text-center"
          >
            <Link
              to="/projects"
              className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full bg-gradient-to-r from-[#1463E8] to-indigo-600 hover:from-blue-600 hover:to-indigo-500 text-white text-sm font-semibold shadow-lg shadow-[#1463E8]/20 hover:shadow-xl hover:shadow-[#1463E8]/30 transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0"
            >
              <span>Start Your Journey</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </motion.div>
        </div>
      </section>
    </MotionConfig>
  );
};
