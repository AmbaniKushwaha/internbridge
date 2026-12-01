import React from 'react';
import { Link } from 'react-router-dom';
import { motion, MotionConfig } from 'motion/react';
import { Layers, ArrowUpRight } from 'lucide-react';

const FOOTER_COLUMNS = [
  {
    title: 'Platform',
    links: [
      { label: 'Explore Projects', to: '/projects' },
      { label: 'How It Works', to: '/how-it-works' },
      { label: 'About Us', to: '/how-it-works' },
      { label: 'Opportunities', to: '/projects' },
    ],
  },
  {
    title: 'For Students',
    links: [
      { label: 'Create Profile', to: '/register' },
      { label: 'Find Projects', to: '/projects' },
      { label: 'Build Your Portfolio', to: '/student/portfolio' },
      { label: 'Find Teammates', to: '/student/find-teammates' },
    ],
  },
  {
    title: 'Resources',
    links: [
      { label: 'Help Center', to: '/how-it-works' },
      { label: 'Post a Project', to: '/business/projects/new' },
      { label: 'Sign In', to: '/login' },
      { label: 'Demo Admin', to: '/admin/dashboard' },
    ],
  },
];

export const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <MotionConfig reducedMotion="user">
      <footer className="relative mt-auto bg-gradient-to-b from-[#0B1120] via-[#0D1426] to-[#080D1A] text-slate-300 border-t border-indigo-500/20 overflow-hidden">
        {/* Minimal Ambient Background Glow */}
        <div
          aria-hidden="true"
          className="absolute -top-32 left-1/2 -translate-x-1/2 w-[640px] h-[220px] rounded-full bg-gradient-to-r from-[#1463E8]/15 via-indigo-500/12 to-sky-400/10 blur-3xl pointer-events-none"
        />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-10 sm:pt-16 sm:pb-12 relative z-10">
          {/* 4-Column Responsive Grid: 4 cols desktop, 2 cols tablet, 1 col mobile */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8">
            {/* Column 1 – Brand */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="sm:col-span-2 lg:col-span-4 space-y-4"
            >
              <Link
                to="/"
                className="inline-flex items-center gap-2.5 group focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 rounded-xl"
              >
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#1463E8] via-blue-600 to-indigo-600 flex items-center justify-center text-white shadow-lg shadow-blue-600/25 ring-1 ring-white/20 transition-transform duration-300 group-hover:scale-105 group-hover:-rotate-3">
                  <Layers className="w-[18px] h-[18px] text-white" />
                </div>
                <span className="text-xl font-extrabold tracking-tight text-white">
                  Intern<span className="text-blue-400">Bridge</span>
                </span>
              </Link>

              <p className="text-sm text-slate-400 leading-relaxed max-w-sm">
                Connecting ambitious students with real-world projects, meaningful collaboration and opportunities to grow.
              </p>
            </motion.div>

            {/* Columns 2–4 – Navigation */}
            <div className="sm:col-span-2 lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 sm:gap-10 lg:gap-8">
              {FOOTER_COLUMNS.map((col, idx) => (
                <motion.div
                  key={col.title}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{
                    duration: 0.45,
                    delay: 0.08 * (idx + 1),
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="space-y-4"
                >
                  <h4 className="text-xs font-bold uppercase tracking-[0.14em] text-white">
                    {col.title}
                  </h4>
                  <ul className="space-y-2.5">
                    {col.links.map((item) => (
                      <li key={item.label}>
                        <Link
                          to={item.to}
                          className="group inline-flex items-center gap-1 text-sm text-slate-400 hover:text-white transition-colors duration-200"
                        >
                          <span className="group-hover:translate-x-0.5 transition-transform duration-200">
                            {item.label}
                          </span>
                          <ArrowUpRight className="w-3.5 h-3.5 text-blue-400 opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-200" />
                        </Link>
                      </li>
                    ))}
                  </ul>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Subtle Divider & Bottom Copyright Bar */}
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.45, delay: 0.2 }}
            className="mt-12 pt-7 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-400 text-center sm:text-left"
          >
            <div>
              &copy; {currentYear}{' '}
              <span className="font-semibold text-white">InternBridge</span>. All rights reserved.
            </div>

            <div className="text-slate-400 font-medium">
              Made for students, built for opportunities.
            </div>
          </motion.div>
        </div>
      </footer>
    </MotionConfig>
  );
};
