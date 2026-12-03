import React, { useState, useMemo, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence, MotionConfig } from 'motion/react';
import { useApp } from '../../context/AppContext';
import { formatINR } from '../../utils/matching';
import { AnimatedCounter } from '../../components/ui/AnimatedCounter';
import { Modal } from '../../components/common/Modal';
import {
  Briefcase,
  Users,
  PlusCircle,
  Search,
  SlidersHorizontal,
  ChevronDown,
  Clock,
  CheckCircle2,
  FolderKanban,
  Calendar,
  ExternalLink,
  Sparkles,
  RefreshCw,
  AlertCircle,
  Lock,
  Unlock,
} from 'lucide-react';

const STATUS_TABS = [
  { id: 'All', label: 'All Projects' },
  { id: 'Open', label: 'Active' },
  { id: 'Under Review', label: 'Pending' },
  { id: 'Selected', label: 'Completed' },
  { id: 'Closed', label: 'Closed' },
];

const cardVariants = {
  hidden: { opacity: 0, y: 14 },
  visible: (i) => ({
    opacity: 1,
    y: 0,
    transition: {
      delay: Math.min(i * 0.05, 0.3),
      duration: 0.35,
      ease: [0.16, 1, 0.3, 1],
    },
  }),
};

const getStatusBadgeStyle = (status) => {
  switch (status) {
    case 'Open':
      return 'bg-emerald-50 text-emerald-700 border-emerald-200/80';
    case 'Under Review':
      return 'bg-amber-50 text-amber-800 border-amber-200/80';
    case 'Selected':
    case 'Completed':
      return 'bg-indigo-50 text-[#5942E8] border-indigo-200/80';
    case 'Closed':
      return 'bg-slate-100 text-slate-600 border-slate-200/80';
    default:
      return 'bg-blue-50 text-[#1769F5] border-blue-200/80';
  }
};

export const BusinessProjectsPage = () => {
  const { currentBusiness, businesses, projects, updateProjectStatus, currentUser, refreshData } =
    useApp();
  const business = currentBusiness || businesses[0];

  const [statusFilter, setStatusFilter] = useState('All');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [sortOrder, setSortOrder] = useState('newest');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterMenuOpen, setFilterMenuOpen] = useState(false);
  const [confirmCloseProject, setConfirmCloseProject] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [apiError, setApiError] = useState('');

  const filterMenuRef = useRef(null);

  useEffect(() => {
    const handleOutside = (e) => {
      if (filterMenuRef.current && !filterMenuRef.current.contains(e.target)) {
        setFilterMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const myProjects = useMemo(() => {
    return projects.filter(
      (p) =>
        p.businessId === business?.id ||
        p.businessId === business?._id ||
        p.businessId === business?.userId ||
        (currentUser && (p.businessUser === currentUser.id || p.businessUser === currentUser._id))
    );
  }, [projects, business, currentUser]);

  const categories = useMemo(() => {
    const set = new Set();
    myProjects.forEach((p) => {
      if (p.category) set.add(p.category);
    });
    return Array.from(set).sort();
  }, [myProjects]);

  const stats = useMemo(() => {
    const total = myProjects.length;
    const active = myProjects.filter((p) => p.status === 'Open').length;
    const pending = myProjects.filter((p) => p.status === 'Under Review').length;
    const completed = myProjects.filter(
      (p) => p.status === 'Selected' || p.status === 'Completed'
    ).length;
    return { total, active, pending, completed };
  }, [myProjects]);

  const tabCounts = useMemo(() => {
    return {
      All: myProjects.length,
      Open: myProjects.filter((p) => p.status === 'Open').length,
      'Under Review': myProjects.filter((p) => p.status === 'Under Review').length,
      Selected: myProjects.filter((p) => p.status === 'Selected' || p.status === 'Completed').length,
      Closed: myProjects.filter((p) => p.status === 'Closed').length,
    };
  }, [myProjects]);

  const filteredProjects = useMemo(() => {
    return myProjects
      .filter((p) => {
        if (statusFilter !== 'All') {
          if (statusFilter === 'Selected') {
            if (p.status !== 'Selected' && p.status !== 'Completed') return false;
          } else if (p.status !== statusFilter) {
            return false;
          }
        }

        if (categoryFilter !== 'All' && p.category !== categoryFilter) {
          return false;
        }

        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          const inTitle = (p.title || '').toLowerCase().includes(q);
          const inDesc = (p.shortDescription || '').toLowerCase().includes(q);
          const inCat = (p.category || '').toLowerCase().includes(q);
          const inSkills = (p.requiredSkills || []).some((s) => s.toLowerCase().includes(q));
          if (!inTitle && !inDesc && !inCat && !inSkills) return false;
        }

        return true;
      })
      .sort((a, b) => {
        if (sortOrder === 'oldest') {
          return new Date(a.createdAt || 0).getTime() - new Date(b.createdAt || 0).getTime();
        }
        if (sortOrder === 'applicants') {
          return (b.applicantCount || 0) - (a.applicantCount || 0);
        }
        if (sortOrder === 'budget') {
          return (Number(b.budgetAmount) || 0) - (Number(a.budgetAmount) || 0);
        }
        return new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime();
      });
  }, [myProjects, statusFilter, categoryFilter, searchQuery, sortOrder]);

  const handleToggleStatus = (project) => {
    if (project.status === 'Closed') {
      updateProjectStatus(project.id, 'Open');
    } else {
      setConfirmCloseProject(project);
    }
  };

  const handleConfirmClose = () => {
    if (confirmCloseProject) {
      updateProjectStatus(confirmCloseProject.id, 'Closed');
      setConfirmCloseProject(null);
    }
  };

  const handleRetry = async () => {
    setApiError('');
    setIsLoading(true);
    try {
      if (typeof refreshData === 'function') {
        await refreshData();
      }
    } catch (err) {
      setApiError(err?.message || 'Unable to load projects right now.');
    } finally {
      setIsLoading(false);
    }
  };

  const clearFilters = () => {
    setStatusFilter('All');
    setCategoryFilter('All');
    setSortOrder('newest');
    setSearchQuery('');
  };

  const hasActiveFilters =
    statusFilter !== 'All' ||
    categoryFilter !== 'All' ||
    sortOrder !== 'newest' ||
    searchQuery.trim() !== '';

  return (
    <MotionConfig reducedMotion="user">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
        className="max-w-[1440px] mx-auto space-y-6"
      >
        {/* Page Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-3 flex-wrap">
              <h1 className="text-xl sm:text-2xl font-extrabold text-[#111827] tracking-tight">
                My Projects
              </h1>
              <span className="px-2.5 py-1 rounded-full bg-gradient-to-r from-[#1769F5]/10 to-[#7138E8]/10 text-[#3158ED] border border-indigo-200/70 text-xs font-bold tabular-nums">
                {myProjects.length} total
              </span>
            </div>
            <p className="text-xs sm:text-sm text-[#64748B]">
              Manage your projects, track applications and discover talented students.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 shrink-0">
            <div className="relative sm:w-60">
              <Search className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search projects, skills..."
                className="w-full pl-9 pr-4 py-2.5 text-xs rounded-xl bg-white border border-slate-200 text-[#111827] placeholder:text-[#64748B]/75 focus:outline-none focus:border-[#5942E8] focus:ring-4 focus:ring-indigo-500/10 transition-all"
              />
            </div>

            <div className="relative" ref={filterMenuRef}>
              <button
                type="button"
                onClick={() => setFilterMenuOpen((prev) => !prev)}
                className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-white border border-slate-200 hover:border-indigo-300 text-xs font-semibold text-[#111827] inline-flex items-center justify-center gap-2 cursor-pointer transition-colors shadow-2xs"
              >
                <SlidersHorizontal className="w-3.5 h-3.5 text-[#3158ED]" />
                <span>Filter</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 text-[#64748B] transition-transform ${
                    filterMenuOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              <AnimatePresence>
                {filterMenuOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 8, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 6, scale: 0.97 }}
                    transition={{ duration: 0.16 }}
                    className="absolute right-0 mt-2 w-64 bg-white rounded-2xl shadow-xl border border-slate-200 p-4 z-40 space-y-3 text-xs"
                  >
                    <div>
                      <label className="block text-[11px] font-bold text-[#64748B] uppercase tracking-wider mb-1.5">
                        Category
                      </label>
                      <select
                        value={categoryFilter}
                        onChange={(e) => setCategoryFilter(e.target.value)}
                        className="w-full p-2 rounded-xl border border-slate-200 bg-[#F7F9FF] text-xs font-medium text-[#111827]"
                      >
                        <option value="All">All Categories</option>
                        {categories.map((cat) => (
                          <option key={cat} value={cat}>
                            {cat}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-[#64748B] uppercase tracking-wider mb-1.5">
                        Sort By
                      </label>
                      <select
                        value={sortOrder}
                        onChange={(e) => setSortOrder(e.target.value)}
                        className="w-full p-2 rounded-xl border border-slate-200 bg-[#F7F9FF] text-xs font-medium text-[#111827]"
                      >
                        <option value="newest">Newest First</option>
                        <option value="oldest">Oldest First</option>
                        <option value="applicants">Most Applicants</option>
                        <option value="budget">Highest Budget</option>
                      </select>
                    </div>

                    {hasActiveFilters && (
                      <button
                        type="button"
                        onClick={() => {
                          clearFilters();
                          setFilterMenuOpen(false);
                        }}
                        className="w-full py-2 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-[#3158ED] font-semibold cursor-pointer transition-colors"
                      >
                        Reset All Filters
                      </button>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <motion.div whileHover={{ y: -1.5, scale: 1.01 }} whileTap={{ scale: 0.98 }}>
              <Link
                to="/business/projects/new"
                className="w-full sm:w-auto px-4 py-2.5 bg-gradient-to-r from-[#1769F5] via-[#3158ED] to-[#7138E8] hover:from-[#155EE0] hover:to-[#632CD9] text-white rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5 shadow-md shadow-indigo-600/20 transition-all whitespace-nowrap"
              >
                <PlusCircle className="w-4 h-4" />
                <span>+ Post New Project</span>
              </Link>
            </motion.div>
          </div>
        </div>

        {/* 4 Project Statistics Cards */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              label: 'Total Projects',
              value: stats.total,
              desc: 'All posted project briefs',
              icon: FolderKanban,
              iconBg: 'from-[#1769F5]/15 to-[#3158ED]/15 text-[#1769F5]',
            },
            {
              label: 'Active Projects',
              value: stats.active,
              desc: 'Open for student applications',
              icon: Briefcase,
              iconBg: 'from-[#3158ED]/15 to-[#5942E8]/15 text-[#3158ED]',
            },
            {
              label: 'Pending Review',
              value: stats.pending,
              desc: 'Shortlisting & evaluation',
              icon: Clock,
              iconBg: 'from-[#5942E8]/15 to-[#7138E8]/15 text-[#5942E8]',
            },
            {
              label: 'Completed Projects',
              value: stats.completed,
              desc: 'Selected & completed briefs',
              icon: CheckCircle2,
              iconBg: 'from-emerald-500/15 to-teal-500/15 text-emerald-600',
            },
          ].map((stat, idx) => {
            const StatIcon = stat.icon;
            return (
              <motion.div
                key={stat.label}
                custom={idx}
                initial="hidden"
                animate="visible"
                variants={cardVariants}
                whileHover={{ y: -3 }}
                className="bg-white rounded-2xl border border-slate-200/85 p-5 shadow-2xs hover:border-indigo-200 hover:shadow-[0_12px_28px_rgba(49,88,237,0.08)] transition-all space-y-2"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#64748B]">{stat.label}</span>
                  <div
                    className={`w-9 h-9 rounded-xl bg-gradient-to-br flex items-center justify-center ${stat.iconBg}`}
                  >
                    <StatIcon className="w-4 h-4" />
                  </div>
                </div>
                <div className="text-2xl font-extrabold text-[#111827]">
                  <AnimatedCounter value={stat.value} />
                </div>
                <p className="text-[11px] text-[#64748B]">{stat.desc}</p>
              </motion.div>
            );
          })}
        </section>

        {/* Project Filter Tabs */}
        <div className="bg-white p-2 rounded-2xl border border-slate-200/85 shadow-2xs overflow-x-auto">
          <div className="flex items-center gap-1.5 min-w-max">
            {STATUS_TABS.map((tab) => {
              const isActive = statusFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setStatusFilter(tab.id)}
                  className={`relative px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer inline-flex items-center gap-1.5 ${
                    isActive ? 'text-white' : 'text-[#64748B] hover:text-[#111827]'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="businessProjectsTab"
                      transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                      className="absolute inset-0 rounded-xl bg-gradient-to-r from-[#1769F5] via-[#3158ED] to-[#7138E8] shadow-xs"
                    />
                  )}
                  <span className="relative z-10">{tab.label}</span>
                  <span
                    className={`relative z-10 px-1.5 py-0.2 rounded-full text-[10px] font-bold tabular-nums ${
                      isActive ? 'bg-white/20 text-white' : 'bg-slate-100 text-[#64748B]'
                    }`}
                  >
                    {tabCounts[tab.id] || 0}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Error State */}
        {apiError && (
          <div className="bg-rose-50 border border-rose-200 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 text-xs text-rose-800">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
              <span>{apiError}</span>
            </div>
            <button
              type="button"
              onClick={handleRetry}
              className="px-3.5 py-1.5 bg-white border border-rose-200 text-rose-700 hover:bg-rose-100 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer self-start sm:self-auto"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Retry</span>
            </button>
          </div>
        )}

        {/* Loading / Empty / Responsive 3-Col Project Grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="bg-white rounded-2xl border border-slate-200/85 p-6 space-y-4 animate-pulse"
              >
                <div className="h-4 bg-slate-200 rounded w-1/3" />
                <div className="h-5 bg-slate-200 rounded w-3/4" />
                <div className="h-3 bg-slate-100 rounded w-full" />
                <div className="h-3 bg-slate-100 rounded w-2/3" />
              </div>
            ))}
          </div>
        ) : myProjects.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200/85 p-10 sm:p-12 text-center space-y-4 shadow-2xs">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#1769F5]/10 to-[#7138E8]/15 text-[#3158ED] border border-indigo-100 flex items-center justify-center mx-auto">
              <Sparkles className="w-7 h-7" />
            </div>
            <div className="space-y-1.5">
              <h3 className="text-base sm:text-lg font-extrabold text-[#111827]">
                Your next great project starts here.
              </h3>
              <p className="text-xs sm:text-sm text-[#64748B] max-w-md mx-auto leading-relaxed">
                Post your first project brief to connect with skilled student builders and squads ready to deliver real results.
              </p>
            </div>
            <Link
              to="/business/projects/new"
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-[#1769F5] via-[#3158ED] to-[#7138E8] hover:from-[#155EE0] hover:to-[#632CD9] text-white rounded-xl text-xs font-bold shadow-md shadow-indigo-600/20 transition-all hover:-translate-y-0.5"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Post Your First Project</span>
            </Link>
          </div>
        ) : filteredProjects.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200/85 p-10 text-center space-y-3 shadow-2xs">
            <Briefcase className="w-10 h-10 text-slate-300 mx-auto" />
            <h3 className="text-sm font-bold text-[#111827]">No matching projects found</h3>
            <p className="text-xs text-[#64748B] max-w-sm mx-auto">
              Try clearing your search or switching status filters to view your posted briefs.
            </p>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#1769F5] to-[#7138E8] text-white text-xs font-semibold cursor-pointer"
              >
                Clear All Filters
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {filteredProjects.map((project, idx) => {
              const isClosed = project.status === 'Closed';
              const skills = project.requiredSkills || [];

              return (
                <motion.article
                  key={project.id}
                  custom={idx}
                  initial="hidden"
                  animate="visible"
                  variants={cardVariants}
                  whileHover={{ y: -3 }}
                  className="bg-white rounded-2xl border border-slate-200/85 p-5 sm:p-6 shadow-2xs hover:border-indigo-300 hover:shadow-[0_14px_32px_rgba(49,88,237,0.08)] flex flex-col justify-between space-y-5 transition-all"
                >
                  <div className="space-y-3.5">
                    {/* Top Category & Status Row */}
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <span className="px-2.5 py-0.5 rounded-full bg-indigo-50 text-[#5942E8] border border-indigo-100 text-[11px] font-bold">
                        {project.category}
                      </span>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${getStatusBadgeStyle(
                          project.status
                        )}`}
                      >
                        {project.status || 'Open'}
                      </span>
                    </div>

                    {/* Title & Description */}
                    <div className="space-y-1.5">
                      <Link
                        to={`/projects/${project.id}`}
                        className="text-base font-bold text-[#111827] hover:text-[#3158ED] transition-colors block line-clamp-1"
                      >
                        {project.title}
                      </Link>
                      <p className="text-xs text-[#64748B] line-clamp-2 leading-relaxed">
                        {project.shortDescription}
                      </p>
                    </div>

                    {/* Skills Tags */}
                    {skills.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {skills.slice(0, 4).map((sk) => (
                          <span
                            key={sk}
                            className="px-2 py-0.5 rounded-md bg-[#F7F9FF] text-[#111827] border border-slate-200/80 text-[11px] font-medium"
                          >
                            {sk}
                          </span>
                        ))}
                        {skills.length > 4 && (
                          <span className="px-2 py-0.5 rounded-md bg-indigo-50 text-[#5942E8] text-[10px] font-bold">
                            +{skills.length - 4}
                          </span>
                        )}
                      </div>
                    )}

                    {/* Meta Info */}
                    <div className="pt-2 border-t border-slate-100 space-y-1.5 text-xs text-[#64748B]">
                      <div className="flex items-center justify-between">
                        <span>
                          Budget:{' '}
                          <strong className="text-[#111827] tabular-nums">
                            {formatINR(project.budgetAmount)}
                          </strong>
                        </span>
                        <span className="font-semibold text-[#3158ED] tabular-nums inline-flex items-center gap-1">
                          <Users className="w-3.5 h-3.5" />
                          {project.applicantCount || 0} applicants
                        </span>
                      </div>

                      <div className="flex items-center justify-between text-[11px]">
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="w-3 h-3 text-slate-400" />
                          Posted{' '}
                          {project.createdAt
                            ? new Date(project.createdAt).toLocaleDateString('en-IN', {
                                day: 'numeric',
                                month: 'short',
                                year: 'numeric',
                              })
                            : 'Recent'}
                        </span>
                        {project.applicationDeadline && (
                          <span>Deadline: {project.applicationDeadline}</span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Card Actions */}
                  <div className="pt-3.5 border-t border-slate-100 flex items-center justify-between gap-2 flex-wrap text-xs">
                    <Link
                      to={`/projects/${project.id}`}
                      className="px-3 py-2 rounded-xl bg-[#F7F9FF] hover:bg-indigo-50 text-[#111827] hover:text-[#3158ED] border border-slate-200/80 font-semibold inline-flex items-center gap-1 transition-colors"
                    >
                      <span>View Details</span>
                      <ExternalLink className="w-3 h-3" />
                    </Link>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleToggleStatus(project)}
                        title={isClosed ? 'Re-open project' : 'Close project'}
                        className="p-2 rounded-xl border border-slate-200 hover:border-slate-300 text-[#64748B] hover:text-[#111827] cursor-pointer transition-colors"
                        aria-label={isClosed ? `Re-open ${project.title}` : `Close ${project.title}`}
                      >
                        {isClosed ? <Unlock className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
                      </button>

                      <Link
                        to={`/business/projects/${project.id}/applicants`}
                        className="px-3.5 py-2 bg-gradient-to-r from-[#1769F5] to-[#5942E8] hover:from-[#155EE0] hover:to-[#4B36D1] text-white rounded-xl font-semibold inline-flex items-center gap-1.5 shadow-2xs transition-all"
                      >
                        <Users className="w-3.5 h-3.5" />
                        <span>Manage</span>
                      </Link>
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </div>
        )}

        {/* Confirmation Modal for Closing a Project */}
        <Modal
          isOpen={!!confirmCloseProject}
          onClose={() => setConfirmCloseProject(null)}
          title="Close Project Brief"
          description={confirmCloseProject ? `Project: "${confirmCloseProject.title}"` : ''}
        >
          {confirmCloseProject && (
            <div className="space-y-4 text-xs">
              <p className="text-[#64748B] leading-relaxed">
                Are you sure you want to close{' '}
                <strong className="text-[#111827]">{confirmCloseProject.title}</strong>? Closed
                projects stop accepting new student applications until re-opened.
              </p>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setConfirmCloseProject(null)}
                  className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleConfirmClose}
                  className="px-5 py-2 rounded-xl bg-gradient-to-r from-[#1769F5] to-[#7138E8] text-white font-bold shadow-xs cursor-pointer"
                >
                  Confirm &amp; Close
                </button>
              </div>
            </div>
          )}
        </Modal>
      </motion.div>
    </MotionConfig>
  );
};
