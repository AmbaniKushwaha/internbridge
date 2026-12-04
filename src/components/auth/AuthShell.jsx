import React from 'react';
import { Link } from 'react-router-dom';
import { motion, MotionConfig, useReducedMotion } from 'motion/react';
import { Layers, Sparkles, Users, Briefcase, GraduationCap, FolderGit2 } from 'lucide-react';

export const AuthShell = ({
  badgeText,
  welcomeTitle,
  welcomeSubtitle,
  highlights = [],
  children,
}) => {
  const shouldReduceMotion = useReducedMotion();

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-[calc(100vh-68px)] bg-gradient-to-br from-[#F4F8FF] via-[#F9FBFF] to-[#ECF3FF] py-8 sm:py-12 lg:py-16 px-4 sm:px-6 lg:px-8 overflow-hidden">
        {/* Subtle Ambient Background Blobs */}
        <div
          aria-hidden="true"
          className="absolute -top-24 -left-24 w-[420px] h-[420px] rounded-full bg-blue-200/35 blur-3xl pointer-events-none"
        />
        <div
          aria-hidden="true"
          className="absolute -bottom-24 -right-24 w-[420px] h-[420px] rounded-full bg-indigo-200/35 blur-3xl pointer-events-none"
        />

        <div className="max-w-6xl mx-auto relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
            {/* Left Column: Brand Welcome & Abstract Collaboration Visual (Desktop) */}
            <motion.aside
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              className="hidden lg:flex lg:col-span-5 relative rounded-[28px] bg-gradient-to-br from-[#1463E8] via-blue-600 to-indigo-700 text-white p-9 xl:p-10 flex-col justify-between shadow-[0_28px_70px_-16px_rgba(20,99,232,0.38)] ring-1 ring-white/20 overflow-hidden"
            >
              {/* Ambient Shapes */}
              <motion.div
                aria-hidden="true"
                animate={
                  !shouldReduceMotion
                    ? { scale: [1, 1.08, 1], y: [0, -10, 0] }
                    : undefined
                }
                transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }}
                className="absolute -top-20 -right-20 w-72 h-72 rounded-full bg-sky-300/25 blur-3xl pointer-events-none"
              />
              <motion.div
                aria-hidden="true"
                animate={
                  !shouldReduceMotion
                    ? { scale: [1, 1.06, 1], y: [0, 10, 0] }
                    : undefined
                }
                transition={{ duration: 11, repeat: Infinity, ease: 'easeInOut' }}
                className="absolute -bottom-24 -left-20 w-72 h-72 rounded-full bg-indigo-950/35 blur-3xl pointer-events-none"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-[radial-gradient(rgba(255,255,255,0.12)_1px,transparent_1px)] [background-size:22px_22px] opacity-30 pointer-events-none"
              />

              {/* Top Copy */}
              <div className="relative z-10 space-y-5">
                <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/15 backdrop-blur-md border border-white/25 text-[11px] font-bold uppercase tracking-[0.14em] text-blue-50">
                  <Sparkles className="w-3.5 h-3.5 text-sky-200" />
                  <span>{badgeText}</span>
                </span>

                <h2 className="text-3xl xl:text-[2.35rem] font-extrabold tracking-tight leading-[1.14] text-white">
                  {welcomeTitle}
                </h2>

                <p className="text-sm xl:text-base text-blue-100/90 leading-relaxed">
                  {welcomeSubtitle}
                </p>
              </div>

              {/* Middle Abstract Collaboration Network Visual */}
              <div className="relative z-10 my-8 flex items-center justify-center">
                <div className="relative w-64 h-48 flex items-center justify-center">
                  <div
                    aria-hidden="true"
                    className="absolute inset-4 rounded-full border border-white/15 bg-white/[0.04]"
                  />
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 240 180"
                    className="absolute inset-0 w-full h-full pointer-events-none"
                    fill="none"
                  >
                    <path
                      d="M120 90 L46 42 M120 90 L194 42 M120 90 L54 142 M120 90 L186 142"
                      stroke="rgba(255,255,255,0.32)"
                      strokeWidth="1.5"
                      strokeDasharray="4 4"
                    />
                  </svg>

                  {/* Center Hub */}
                  <div className="relative z-10 w-14 h-14 rounded-2xl bg-white text-[#1463E8] shadow-xl flex items-center justify-center ring-4 ring-white/20">
                    <Layers className="w-7 h-7" />
                  </div>

                  {/* Floating Nodes */}
                  <motion.div
                    animate={!shouldReduceMotion ? { y: [-3, 4, -3] } : undefined}
                    transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
                    className="absolute top-2 left-0 px-3 py-1.5 rounded-xl bg-white/15 backdrop-blur-md border border-white/25 text-xs font-semibold flex items-center gap-1.5 shadow-md"
                  >
                    <GraduationCap className="w-3.5 h-3.5 text-sky-200" />
                    <span>Students</span>
                  </motion.div>

                  <motion.div
                    animate={!shouldReduceMotion ? { y: [4, -3, 4] } : undefined}
                    transition={{ duration: 5.1, repeat: Infinity, ease: 'easeInOut', delay: 0.3 }}
                    className="absolute top-2 right-0 px-3 py-1.5 rounded-xl bg-white/15 backdrop-blur-md border border-white/25 text-xs font-semibold flex items-center gap-1.5 shadow-md"
                  >
                    <Users className="w-3.5 h-3.5 text-sky-200" />
                    <span>Squads</span>
                  </motion.div>

                  <motion.div
                    animate={!shouldReduceMotion ? { y: [3, -3, 3] } : undefined}
                    transition={{ duration: 4.9, repeat: Infinity, ease: 'easeInOut', delay: 0.45 }}
                    className="absolute bottom-1 left-2 px-3 py-1.5 rounded-xl bg-white/15 backdrop-blur-md border border-white/25 text-xs font-semibold flex items-center gap-1.5 shadow-md"
                    title="Real-World Work"
                  >
                    <FolderGit2 className="w-3.5 h-3.5 text-sky-200" />
                    <span>Projects</span>
                  </motion.div>

                  <motion.div
                    animate={!shouldReduceMotion ? { y: [-3, 3, -3] } : undefined}
                    transition={{ duration: 4.8, repeat: Infinity, ease: 'easeInOut', delay: 0.6 }}
                    className="absolute bottom-1 right-2 px-3 py-1.5 rounded-xl bg-white/15 backdrop-blur-md border border-white/25 text-xs font-semibold flex items-center gap-1.5 shadow-md"
                  >
                    <Briefcase className="w-3.5 h-3.5 text-sky-200" />
                    <span>Businesses</span>
                  </motion.div>
                </div>
              </div>

              {/* Bottom Highlights */}
              {highlights.length > 0 && (
                <div className="relative z-10 space-y-2.5 pt-5 border-t border-white/15">
                  {highlights.map((item) => (
                    <div
                      key={item}
                      className="flex items-center gap-2.5 text-xs xl:text-[13px] text-blue-50/95 font-medium"
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-sky-300 shrink-0" />
                      <span>{item}</span>
                    </div>
                  ))}
                </div>
              )}
            </motion.aside>

            {/* Right Column: Auth Form Card */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-7 flex flex-col justify-center"
            >
              <div className="bg-white/95 backdrop-blur-xl rounded-[28px] border border-blue-100/90 shadow-[0_24px_60px_-15px_rgba(20,99,232,0.12)] p-6 sm:p-8 lg:p-10">
                {/* Brand Logo Header */}
                <div className="mb-6">
                  <Link
                    to="/"
                    className="inline-flex items-center gap-2.5 group focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1463E8] rounded-xl"
                  >
                    <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#1463E8] via-blue-600 to-indigo-600 flex items-center justify-center text-white shadow-md shadow-blue-600/20 transition-transform duration-300 group-hover:scale-105 group-hover:-rotate-3">
                      <Layers className="w-[18px] h-[18px] text-white" />
                    </div>
                    <span className="text-xl font-extrabold tracking-tight text-slate-900">
                      Intern<span className="text-[#1463E8]">Bridge</span>
                    </span>
                  </Link>
                </div>

                {children}
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </MotionConfig>
  );
};
