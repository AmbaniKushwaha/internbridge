import React from 'react';
import { motion, MotionConfig, useReducedMotion } from 'motion/react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Compass,
  Layers,
  Users,
  Briefcase,
  GraduationCap,
  Sparkles,
} from 'lucide-react';

export const JoinCtaSection = () => {
  const navigate = useNavigate();
  const shouldReduceMotion = useReducedMotion();

  return (
    <MotionConfig reducedMotion="user">
      <section
        id="join-internbridge"
        aria-labelledby="join-cta-heading"
        className="relative py-16 sm:py-20 lg:py-24 bg-gradient-to-b from-white to-[#F4F8FF] overflow-hidden"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="relative rounded-[28px] sm:rounded-[36px] bg-gradient-to-br from-[#1463E8] via-blue-600 to-indigo-700 text-white px-6 py-12 sm:px-10 sm:py-16 lg:px-14 lg:py-16 shadow-[0_28px_70px_-16px_rgba(20,99,232,0.42)] ring-1 ring-white/20 overflow-hidden"
          >
            {/* Subtle Ambient Background Shapes & Soft Glows */}
            <motion.div
              aria-hidden="true"
              animate={
                !shouldReduceMotion
                  ? { scale: [1, 1.08, 1], x: [0, 12, 0], y: [0, -8, 0] }
                  : undefined
              }
              transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
              className="absolute -top-28 -right-24 w-[420px] h-[420px] rounded-full bg-sky-300/25 blur-3xl pointer-events-none"
            />
            <motion.div
              aria-hidden="true"
              animate={
                !shouldReduceMotion
                  ? { scale: [1, 1.06, 1], x: [0, -10, 0], y: [0, 10, 0] }
                  : undefined
              }
              transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }}
              className="absolute -bottom-32 -left-24 w-[380px] h-[380px] rounded-full bg-indigo-900/35 blur-3xl pointer-events-none"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-[radial-gradient(rgba(255,255,255,0.12)_1px,transparent_1px)] [background-size:24px_24px] opacity-30 pointer-events-none"
            />

            <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
              {/* Left Column: Copy & CTAs */}
              <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
                <motion.div
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.3 }}
                  transition={{ duration: 0.45, delay: 0.05 }}
                  className="inline-flex items-center gap-2 px-3 sm:px-3.5 py-1.5 rounded-full bg-white/15 backdrop-blur-md border border-white/25 text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.11em] sm:tracking-[0.16em] text-blue-50 whitespace-nowrap"
                >
                  <Sparkles className="w-3.5 h-3.5 text-sky-200" />
                  <span>YOUR NEXT CHAPTER STARTS HERE</span>
                </motion.div>

                <motion.h2
                  id="join-cta-heading"
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.3 }}
                  transition={{ duration: 0.5, delay: 0.12 }}
                  className="text-3xl sm:text-4xl lg:text-[2.85rem] font-extrabold tracking-tight leading-[1.12] text-white"
                >
                  Your Ideas Deserve to Become{' '}
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-sky-200 via-white to-blue-100">
                    Something Real.
                  </span>
                </motion.h2>

                <motion.p
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.3 }}
                  transition={{ duration: 0.5, delay: 0.2 }}
                  className="text-base sm:text-lg text-blue-100/90 leading-relaxed max-w-xl mx-auto lg:mx-0"
                >
                  Connect with passionate people, work on meaningful projects and build experiences that move your future forward.
                </motion.p>

                <motion.div
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.3 }}
                  transition={{ duration: 0.5, delay: 0.28 }}
                  className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3.5 pt-2"
                >
                  <button
                    type="button"
                    onClick={() => navigate('/register')}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-full bg-white hover:bg-blue-50 text-[#1463E8] text-sm font-bold shadow-lg shadow-indigo-950/20 hover:shadow-xl transition-all duration-200 hover:scale-[1.03] active:scale-[0.98] cursor-pointer"
                  >
                    <span>Get Started</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>

                  <button
                    type="button"
                    onClick={() => navigate('/projects')}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-full bg-white/10 hover:bg-white/20 text-white border border-white/30 hover:border-white/50 backdrop-blur-md text-sm font-semibold transition-all duration-200 hover:scale-[1.03] active:scale-[0.98] cursor-pointer"
                  >
                    <Compass className="w-4 h-4 text-sky-200" />
                    <span>Explore Projects</span>
                  </button>
                </motion.div>
              </div>

              {/* Right Column: Connected Collaboration Network Visual */}
              <div className="lg:col-span-5 flex items-center justify-center">
                <div className="relative w-full max-w-[340px] sm:max-w-[380px] aspect-square flex items-center justify-center">
                  {/* Concentric Orbital Rings */}
                  <div
                    aria-hidden="true"
                    className="absolute inset-4 rounded-full border border-white/15 bg-white/[0.03]"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-12 rounded-full border border-dashed border-white/20"
                  />

                  {/* Subtle SVG Network Connection Lines */}
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 300 300"
                    className="absolute inset-0 w-full h-full pointer-events-none"
                    fill="none"
                  >
                    <path
                      d="M150 150 L62 76 M150 150 L240 82 M150 150 L226 226 M150 150 L74 222"
                      stroke="rgba(255,255,255,0.28)"
                      strokeWidth="1.5"
                      strokeDasharray="4 4"
                    />
                  </svg>

                  {/* Center Hub: InternBridge Core */}
                  <motion.div
                    whileHover={shouldReduceMotion ? undefined : { scale: 1.06 }}
                    transition={{ type: 'spring', stiffness: 320, damping: 20 }}
                    className="relative z-10 w-20 h-20 sm:w-24 sm:h-24 rounded-3xl bg-white text-[#1463E8] shadow-2xl shadow-indigo-950/30 flex flex-col items-center justify-center ring-8 ring-white/15"
                  >
                    <Layers className="w-8 h-8 sm:w-9 sm:h-9" />
                    <span className="text-[10px] font-extrabold tracking-tight text-slate-900 mt-1">
                      InternBridge
                    </span>
                  </motion.div>

                  {/* Top-Left Node: Students */}
                  <motion.div
                    animate={!shouldReduceMotion ? { y: [-4, 4, -4] } : undefined}
                    transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
                    className="absolute top-3 left-0 sm:top-6 sm:left-3 px-2.5 py-2 sm:px-3.5 sm:py-2.5 rounded-2xl bg-white/15 backdrop-blur-md border border-white/25 shadow-lg flex items-center gap-2 sm:gap-2.5"
                  >
                    <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-white text-[#1463E8] flex items-center justify-center shrink-0">
                      <GraduationCap className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                    </div>
                    <div className="text-left">
                      <div className="text-[11px] sm:text-xs font-bold text-white leading-tight">Students</div>
                      <div className="text-[9px] sm:text-[10px] text-blue-100">Talent &amp; Builders</div>
                    </div>
                  </motion.div>

                  {/* Top-Right Node: Squads */}
                  <motion.div
                    animate={!shouldReduceMotion ? { y: [4, -4, 4] } : undefined}
                    transition={{ duration: 5.2, repeat: Infinity, ease: 'easeInOut', delay: 0.4 }}
                    className="absolute top-14 right-0 sm:top-8 sm:right-3 px-2.5 py-2 sm:px-3.5 sm:py-2.5 rounded-2xl bg-white/15 backdrop-blur-md border border-white/25 shadow-lg flex items-center gap-2 sm:gap-2.5"
                  >
                    <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-sky-200 text-indigo-800 flex items-center justify-center shrink-0">
                      <Users className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                    </div>
                    <div className="text-left">
                      <div className="text-[11px] sm:text-xs font-bold text-white leading-tight">Squads</div>
                      <div className="text-[9px] sm:text-[10px] text-blue-100">Team Synergy</div>
                    </div>
                  </motion.div>

                  {/* Bottom-Right Node: Businesses */}
                  <motion.div
                    animate={!shouldReduceMotion ? { y: [-3, 5, -3] } : undefined}
                    transition={{ duration: 4.8, repeat: Infinity, ease: 'easeInOut', delay: 0.8 }}
                    className="absolute bottom-3 right-0 sm:bottom-6 sm:right-4 px-2.5 py-2 sm:px-3.5 sm:py-2.5 rounded-2xl bg-white/15 backdrop-blur-md border border-white/25 shadow-lg flex items-center gap-2 sm:gap-2.5"
                  >
                    <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-indigo-100 text-[#1463E8] flex items-center justify-center shrink-0">
                      <Briefcase className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                    </div>
                    <div className="text-left">
                      <div className="text-[11px] sm:text-xs font-bold text-white leading-tight">Businesses</div>
                      <div className="text-[9px] sm:text-[10px] text-blue-100">Real Briefs</div>
                    </div>
                  </motion.div>

                  {/* Bottom-Left Subtle Floating Pill */}
                  <motion.div
                    animate={!shouldReduceMotion ? { y: [3, -4, 3] } : undefined}
                    transition={{ duration: 5.6, repeat: Infinity, ease: 'easeInOut', delay: 0.2 }}
                    className="absolute bottom-12 left-0 sm:bottom-8 sm:left-4 px-2.5 py-1.5 sm:px-3 sm:py-1.5 rounded-full bg-white/15 backdrop-blur-md border border-white/25 text-[10px] sm:text-[11px] font-semibold text-white shadow-md"
                  >
                    Portfolio-First
                  </motion.div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>
    </MotionConfig>
  );
};
