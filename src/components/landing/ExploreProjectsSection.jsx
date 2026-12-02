import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence, MotionConfig, useReducedMotion } from 'motion/react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { formatINR } from '../../utils/matching';
import { Avatar } from '../ui/Avatar';
import {
  ArrowRight,
  Compass,
  Clock,
  MapPin,
  Users,
  FolderOpen,
} from 'lucide-react';

const getCategoryTone = (category = '') => {
  const lower = category.toLowerCase();
  if (lower.includes('mobile')) {
    return 'bg-sky-50 text-sky-700 border-sky-200/80';
  }
  if (lower.includes('design') || lower.includes('branding')) {
    return 'bg-violet-50 text-violet-700 border-violet-200/80';
  }
  if (lower.includes('data') || lower.includes('dashboard')) {
    return 'bg-emerald-50 text-emerald-700 border-emerald-200/80';
  }
  if (lower.includes('content') || lower.includes('marketing')) {
    return 'bg-amber-50 text-amber-700 border-amber-200/80';
  }
  return 'bg-blue-50 text-[#1463E8] border-blue-200/80';
};

const getStatusStyle = (status = 'Open') => {
  if (status === 'Open') {
    return {
      pill: 'bg-emerald-50 text-emerald-700 border-emerald-200/80',
      dot: 'bg-emerald-500',
    };
  }
  return {
    pill: 'bg-slate-100 text-slate-600 border-slate-200/80',
    dot: 'bg-slate-400',
  };
};

export const ExploreProjectsSection = () => {
  const { projects = [] } = useApp();
  const navigate = useNavigate();
  const shouldReduceMotion = useReducedMotion();
  const [selectedCategory, setSelectedCategory] = useState('All');

  // Derive available categories from real project data
  const categories = useMemo(() => {
    const unique = Array.from(
      new Set(projects.map((p) => p.category).filter(Boolean))
    );
    return ['All', ...unique.slice(0, 5)];
  }, [projects]);

  // Filter real projects by selected category and show up to 3 balanced preview cards
  const visibleProjects = useMemo(() => {
    const base =
      selectedCategory === 'All'
        ? projects
        : projects.filter((p) => p.category === selectedCategory);
    return base.slice(0, 3);
  }, [projects, selectedCategory]);

  return (
    <MotionConfig reducedMotion="user">
      <section
        id="explore-projects"
        aria-labelledby="explore-projects-heading"
        className="scroll-mt-24 relative py-20 sm:py-24 lg:py-28 bg-gradient-to-b from-[#F5F9FF] via-[#F9FBFF] to-white text-slate-900 border-b border-blue-100/80 overflow-hidden"
      >
        {/* Subtle Ambient Background Decoration */}
        <div
          aria-hidden="true"
          className="absolute top-12 right-0 w-[440px] h-[340px] rounded-full bg-gradient-to-bl from-blue-100/50 via-indigo-100/30 to-transparent blur-3xl pointer-events-none"
        />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-10 sm:space-y-12">
          {/* Section Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col lg:flex-row lg:items-end justify-between gap-6"
          >
            <div className="space-y-3.5 max-w-2xl">
              <span className="inline-flex items-center px-3.5 py-1.5 rounded-full bg-blue-50/90 border border-blue-200/75 text-[11px] font-bold uppercase tracking-[0.16em] text-[#1463E8]">
                EXPLORE OPPORTUNITIES
              </span>

              <h2
                id="explore-projects-heading"
                className="text-3xl sm:text-4xl lg:text-[2.75rem] font-extrabold tracking-tight text-slate-900 leading-[1.14]"
              >
                Discover Projects.{' '}
                <span className="bg-gradient-to-r from-[#1463E8] via-blue-600 to-indigo-600 bg-clip-text text-transparent">
                  Build Something Real.
                </span>
              </h2>

              <p className="text-base sm:text-[17px] text-slate-600 leading-relaxed">
                Explore exciting projects, collaborate with talented people and turn your ideas into real-world experiences.
              </p>
            </div>

            <div className="shrink-0">
              <button
                type="button"
                onClick={() => navigate('/projects')}
                className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-full bg-gradient-to-r from-[#1463E8] to-indigo-600 hover:from-blue-600 hover:to-indigo-500 text-white text-sm font-semibold shadow-lg shadow-[#1463E8]/20 hover:shadow-xl hover:shadow-[#1463E8]/30 transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0 cursor-pointer"
              >
                <Compass className="w-4 h-4" />
                <span>Explore All Projects</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </motion.div>

          {/* Interactive Category Filter Tabs */}
          {categories.length > 1 && (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.45, delay: 0.08 }}
              className="flex items-center gap-2 flex-wrap"
              role="tablist"
              aria-label="Filter projects by category"
            >
              {categories.map((cat) => {
                const active = selectedCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setSelectedCategory(cat)}
                    className={`relative px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-colors duration-200 cursor-pointer ${
                      active
                        ? 'text-white'
                        : 'text-slate-600 bg-white/80 border border-slate-200/80 hover:border-blue-200 hover:text-[#1463E8]'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="explore-category-pill"
                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                        className="absolute inset-0 rounded-full bg-gradient-to-r from-[#1463E8] to-indigo-600 shadow-sm shadow-[#1463E8]/25"
                      />
                    )}
                    <span className="relative z-10">{cat}</span>
                  </button>
                );
              })}
            </motion.div>
          )}

          {/* Project Showcase Grid or Empty Fallback */}
          {visibleProjects.length === 0 ? (
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-3xl bg-white/90 border border-blue-100 p-10 sm:p-14 text-center max-w-2xl mx-auto shadow-sm space-y-4"
            >
              <div className="w-14 h-14 rounded-2xl bg-blue-50 border border-blue-100 text-[#1463E8] flex items-center justify-center mx-auto">
                <FolderOpen className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-slate-900">
                No project briefs available right now
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed max-w-md mx-auto">
                {selectedCategory !== 'All'
                  ? `No active briefs matched the "${selectedCategory}" category.`
                  : 'New business project briefs are added regularly. Check the full discovery feed to see upcoming opportunities.'}
              </p>
              <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
                {selectedCategory !== 'All' && (
                  <button
                    type="button"
                    onClick={() => setSelectedCategory('All')}
                    className="px-5 py-2.5 rounded-full border border-blue-200 bg-white text-sm font-semibold text-[#1463E8] hover:bg-blue-50 transition-colors cursor-pointer"
                  >
                    Show All Categories
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => navigate('/projects')}
                  className="px-5 py-2.5 rounded-full bg-gradient-to-r from-[#1463E8] to-indigo-600 text-white text-sm font-semibold shadow-sm hover:shadow-md transition-all cursor-pointer"
                >
                  Open Projects Feed
                </button>
              </div>
            </motion.div>
          ) : (
            <AnimatePresence mode="wait">
              <motion.div
                key={selectedCategory}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.25 }}
                className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
              >
                {visibleProjects.map((project, idx) => {
                  const statusStyle = getStatusStyle(project.status);
                  const categoryTone = getCategoryTone(project.category);
                  const skills = Array.isArray(project.requiredSkills)
                    ? project.requiredSkills
                    : [];
                  const extraSkills = Math.max(0, skills.length - 3);

                  return (
                    <motion.article
                      key={project.id}
                      initial={{ opacity: 0, y: 20 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.15 }}
                      transition={{
                        duration: 0.45,
                        delay: idx * 0.08,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                      whileHover={shouldReduceMotion ? undefined : { y: -5 }}
                      className="group relative h-full rounded-2xl bg-white/95 backdrop-blur-sm border border-slate-200/85 hover:border-blue-300/90 p-6 shadow-[0_4px_20px_rgba(15,23,42,0.03)] hover:shadow-[0_18px_40px_rgba(20,99,232,0.10)] transition-all duration-300 flex flex-col justify-between overflow-hidden"
                    >
                      {/* Subtle Decorative Top Accent */}
                      <div
                        aria-hidden="true"
                        className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#1463E8] via-indigo-500 to-sky-400 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                      />

                      <div className="space-y-4">
                        {/* Category & Status Header */}
                        <div className="flex items-center justify-between gap-2 flex-wrap">
                          <span
                            className={`px-3 py-1 rounded-full text-[11px] font-semibold border ${categoryTone}`}
                          >
                            {project.category}
                          </span>

                          <span
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold border ${statusStyle.pill}`}
                          >
                            <span className={`w-1.5 h-1.5 rounded-full ${statusStyle.dot}`} />
                            {project.status || 'Open'}
                          </span>
                        </div>

                        {/* Business & Collaboration Info */}
                        <div className="flex items-center gap-3 pt-1">
                          <Avatar
                            src={project.businessLogo}
                            name={project.businessName}
                            size="sm"
                            rounded="rounded-xl"
                          />
                          <div className="min-w-0 flex-1">
                            <div className="text-xs font-bold text-slate-900 truncate">
                              {project.businessName}
                            </div>
                            <div className="text-[11px] text-slate-500 flex items-center gap-2 truncate">
                              <span className="inline-flex items-center gap-1 truncate">
                                <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
                                {project.arrangement || 'Remote'}
                              </span>
                              <span className="text-slate-300">&bull;</span>
                              <span className="inline-flex items-center gap-1 shrink-0">
                                <Users className="w-3 h-3 text-[#1463E8]" />
                                {typeof project.applicantCount === 'number' && project.applicantCount > 0
                                  ? `${project.applicantCount} applied`
                                  : 'Squads & Solo'}
                              </span>
                            </div>
                          </div>
                          <span className="text-xs font-bold text-slate-900 bg-slate-100/90 px-2.5 py-1 rounded-lg shrink-0">
                            {formatINR(project.budgetAmount)}
                          </span>
                        </div>

                        {/* Title & Description */}
                        <div className="space-y-2">
                          <h3 className="text-lg font-bold text-slate-900 leading-snug line-clamp-2 group-hover:text-[#1463E8] transition-colors">
                            {project.title}
                          </h3>
                          <p className="text-sm text-slate-600 line-clamp-3 leading-relaxed">
                            {project.shortDescription}
                          </p>
                        </div>

                        {/* Required Skills / Technologies */}
                        {skills.length > 0 && (
                          <div className="flex flex-wrap gap-1.5 pt-1">
                            {skills.slice(0, 3).map((skill) => (
                              <span
                                key={skill}
                                className="px-2.5 py-1 rounded-lg bg-slate-50 text-slate-700 text-xs font-medium border border-slate-200/75"
                              >
                                {skill}
                              </span>
                            ))}
                            {extraSkills > 0 && (
                              <span className="px-2.5 py-1 rounded-lg bg-blue-50/70 text-[#1463E8] text-xs font-semibold border border-blue-100">
                                +{extraSkills}
                              </span>
                            )}
                          </div>
                        )}
                      </div>

                      {/* Card Footer */}
                      <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500">
                          <Clock className="w-3.5 h-3.5 text-slate-400" />
                          <span>{project.durationWeeks} weeks</span>
                        </span>

                        <button
                          type="button"
                          onClick={() => navigate(`/projects/${project.id}`)}
                          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1463E8] hover:text-indigo-700 transition-colors cursor-pointer"
                        >
                          <span>View Project</span>
                          <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-1" />
                        </button>
                      </div>
                    </motion.article>
                  );
                })}
              </motion.div>
            </AnimatePresence>
          )}
        </div>
      </section>
    </MotionConfig>
  );
};
