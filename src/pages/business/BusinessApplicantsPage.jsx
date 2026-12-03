import React, { useState, useMemo, useRef, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion, AnimatePresence, MotionConfig } from 'motion/react';
import { useApp } from '../../context/AppContext';
import {
  ArrowLeft,
  Users,
  CheckCircle2,
  Sparkles,
  ExternalLink,
  Bookmark,
  BookmarkCheck,
  Search,
  SlidersHorizontal,
  Clock,
  XCircle,
  Eye,
  Check,
  X,
  ChevronDown,
  RefreshCw,
  AlertCircle,
  Calendar,
} from 'lucide-react';
import { Modal } from '../../components/common/Modal';
import { Avatar } from '../../components/ui/Avatar';
import { AnimatedCounter } from '../../components/ui/AnimatedCounter';

const STATUS_TABS = [
  { id: 'All', label: 'All' },
  { id: 'Pending', label: 'Pending' },
  { id: 'Shortlisted', label: 'Shortlisted' },
  { id: 'Selected', label: 'Accepted / Selected' },
  { id: 'Rejected', label: 'Rejected' },
];

const cardVariants = {
  hidden: { opacity: 0, y: 12 },
  visible: (i) => ({
    opacity: 1,
    y: 0,
    transition: {
      delay: Math.min(i * 0.04, 0.25),
      duration: 0.3,
      ease: [0.16, 1, 0.3, 1],
    },
  }),
};

const getStatusBadgeStyle = (status) => {
  switch (status) {
    case 'Shortlisted':
      return 'bg-violet-50 text-[#7138E8] border-violet-200/80';
    case 'Selected':
    case 'Accepted':
      return 'bg-emerald-50 text-emerald-700 border-emerald-200/80';
    case 'Rejected':
      return 'bg-rose-50 text-rose-700 border-rose-200/80';
    default:
      return 'bg-amber-50 text-amber-800 border-amber-200/80';
  }
};

export const BusinessApplicantsPage = () => {
  const { projectId } = useParams();
  const {
    currentBusiness,
    businesses,
    currentUser,
    projects,
    applications,
    students,
    updateApplicationStatus,
    savedApplicantIds,
    toggleSaveApplicant,
    refreshData,
  } = useApp();

  const [statusFilter, setStatusFilter] = useState('All');
  const [typeFilter, setTypeFilter] = useState('All');
  const [sortOrder, setSortOrder] = useState('match');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterMenuOpen, setFilterMenuOpen] = useState(false);
  const [selectedApp, setSelectedApp] = useState(null);
  const [confirmSelectModalApp, setConfirmSelectModalApp] = useState(null);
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

  const business = currentBusiness || businesses[0];
  const project = projectId
    ? projects.find((p) => p.id === projectId || p._id === projectId)
    : null;

  const myProjects = useMemo(() => {
    return projects.filter(
      (p) =>
        p.businessId === business?.id ||
        p.businessId === business?._id ||
        p.businessId === business?.userId ||
        (currentUser && (p.businessUser === currentUser.id || p.businessUser === currentUser._id))
    );
  }, [projects, business, currentUser]);

  const myProjectIds = useMemo(
    () => new Set(myProjects.map((p) => p.id || p._id)),
    [myProjects]
  );

  // All applications for this project (or all business projects when no projectId)
  const allProjectApplications = useMemo(() => {
    if (projectId) {
      return applications.filter(
        (a) =>
          a.projectId === projectId ||
          (project && (a.projectId === project.id || a.projectId === project._id))
      );
    }
    return applications.filter(
      (a) =>
        a.businessId === business?.id ||
        a.businessId === business?._id ||
        myProjectIds.has(a.projectId)
    );
  }, [applications, projectId, project, business, myProjectIds]);

  const getAppProjectTitle = (app) => {
    if (project) return project.title;
    const found = projects.find((p) => p.id === app.projectId || p._id === app.projectId);
    return found?.title || app.projectTitle || 'Project Brief';
  };

  // Statistics from actual backend/context data
  const stats = useMemo(() => {
    const total = allProjectApplications.length;
    const pending = allProjectApplications.filter(
      (a) => a.status === 'Pending' || a.status === 'Under Review' || !a.status
    ).length;
    const shortlisted = allProjectApplications.filter((a) => a.status === 'Shortlisted').length;
    const rejected = allProjectApplications.filter((a) => a.status === 'Rejected').length;
    return { total, pending, shortlisted, rejected };
  }, [allProjectApplications]);

  const tabCounts = useMemo(() => {
    return {
      All: allProjectApplications.length,
      Pending: allProjectApplications.filter(
        (a) => a.status === 'Pending' || a.status === 'Under Review'
      ).length,
      Shortlisted: allProjectApplications.filter((a) => a.status === 'Shortlisted').length,
      Selected: allProjectApplications.filter(
        (a) => a.status === 'Selected' || a.status === 'Accepted'
      ).length,
      Rejected: allProjectApplications.filter((a) => a.status === 'Rejected').length,
    };
  }, [allProjectApplications]);

  const getStudentProfile = (app) => {
    if (app.applicantType === 'team') return null;
    return students.find(
      (s) => s.id === app.studentId || s._id === app.studentId || s.userId === app.studentId
    );
  };

  // Combined filters + search + sort
  const filteredApplications = useMemo(() => {
    return allProjectApplications
      .filter((a) => {
        if (statusFilter !== 'All') {
          if (statusFilter === 'Selected') {
            if (a.status !== 'Selected' && a.status !== 'Accepted') return false;
          } else if (statusFilter === 'Pending') {
            if (a.status !== 'Pending' && a.status !== 'Under Review') return false;
          } else if (a.status !== statusFilter) {
            return false;
          }
        }

        if (typeFilter !== 'All' && a.applicantType !== typeFilter) return false;

        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          const studentProfile = getStudentProfile(a);
          const name = (a.applicantType === 'team' ? a.teamName : a.studentName) || '';
          const course = studentProfile?.course || '';
          const skills = (a.relevantSkills || []).join(' ');
          const proposal = a.proposalText || '';
          if (
            !name.toLowerCase().includes(q) &&
            !course.toLowerCase().includes(q) &&
            !skills.toLowerCase().includes(q) &&
            !proposal.toLowerCase().includes(q)
          ) {
            return false;
          }
        }

        return true;
      })
      .sort((a, b) => {
        if (sortOrder === 'newest') {
          return new Date(b.appliedDate || 0).getTime() - new Date(a.appliedDate || 0).getTime();
        }
        if (sortOrder === 'oldest') {
          return new Date(a.appliedDate || 0).getTime() - new Date(b.appliedDate || 0).getTime();
        }
        return (b.matchScore || 80) - (a.matchScore || 80);
      });
  }, [allProjectApplications, statusFilter, typeFilter, searchQuery, sortOrder, students]);

  const handleRetry = async () => {
    setApiError('');
    setIsLoading(true);
    try {
      if (typeof refreshData === 'function') {
        await refreshData();
      }
    } catch (err) {
      setApiError(err?.message || 'Unable to load applicants right now.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleConfirmSelect = () => {
    if (confirmSelectModalApp) {
      updateApplicationStatus(confirmSelectModalApp.id, 'Selected');
      if (selectedApp?.id === confirmSelectModalApp.id) {
        setSelectedApp((prev) => (prev ? { ...prev, status: 'Selected' } : null));
      }
      setConfirmSelectModalApp(null);
    }
  };

  const clearFilters = () => {
    setStatusFilter('All');
    setTypeFilter('All');
    setSortOrder('match');
    setSearchQuery('');
  };

  const hasActiveFilters =
    statusFilter !== 'All' || typeFilter !== 'All' || sortOrder !== 'match' || searchQuery.trim() !== '';

  if (projectId && !project) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center space-y-4">
        <h2 className="text-xl font-bold text-[#111827]">Project Not Found</h2>
        <Link
          to="/business/projects"
          className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-gradient-to-r from-[#1769F5] to-[#7138E8] text-white text-xs font-semibold rounded-xl shadow-sm"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Active Projects</span>
        </Link>
      </div>
    );
  }

  return (
    <MotionConfig reducedMotion="user">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
        className="max-w-[1440px] mx-auto space-y-6"
      >
        {/* Page Header */}
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <Link
              to="/business/projects"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#64748B] hover:text-[#3158ED] transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Active Projects</span>
            </Link>

            <div className="flex items-center gap-2 flex-wrap">
              <span className="px-2.5 py-1 rounded-full bg-indigo-50 text-[#5942E8] border border-indigo-200/70 text-[11px] font-bold">
                {project ? project.category : `${myProjects.length} Active Brief(s)`}
              </span>
              {project && (
                <span className="px-2.5 py-1 rounded-full bg-white text-[#111827] border border-slate-200 text-[11px] font-semibold">
                  Status: {project.status || 'Open'}
                </span>
              )}
            </div>
          </div>

          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-3 flex-wrap">
                <h1 className="text-xl sm:text-2xl font-extrabold text-[#111827] tracking-tight">
                  Manage Applicants
                </h1>
                <span className="px-2.5 py-1 rounded-full bg-gradient-to-r from-[#1769F5]/10 to-[#7138E8]/10 text-[#3158ED] border border-indigo-200/70 text-xs font-bold tabular-nums">
                  {allProjectApplications.length} total
                </span>
              </div>
              <p className="text-xs sm:text-sm text-[#64748B]">
                Discover talented students and find the right people for your projects.
              </p>
              <div className="text-xs font-semibold text-[#111827] pt-0.5">
                Project:{' '}
                <span className="text-[#3158ED]">
                  {project ? project.title : 'All Posted Projects'}
                </span>
              </div>
            </div>

            {/* Search & Filter Dropdown */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 shrink-0">
              <div className="relative min-w-[240px] sm:w-64">
                <Search className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search applicants, skills..."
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
                  <span>Filters</span>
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
                          Applicant Type
                        </label>
                        <select
                          value={typeFilter}
                          onChange={(e) => setTypeFilter(e.target.value)}
                          className="w-full p-2 rounded-xl border border-slate-200 bg-[#F7F9FF] text-xs font-medium text-[#111827]"
                        >
                          <option value="All">All Types (Solo &amp; Squads)</option>
                          <option value="individual">Individual Students</option>
                          <option value="team">Student Squads</option>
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
                          <option value="match">Highest Match Score</option>
                          <option value="newest">Newest First</option>
                          <option value="oldest">Oldest First</option>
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
            </div>
          </div>
        </div>

        {/* 4 Compact Statistics Cards */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              label: 'Total Applicants',
              value: stats.total,
              icon: Users,
              iconBg: 'from-[#1769F5]/15 to-[#3158ED]/15 text-[#1769F5]',
            },
            {
              label: 'Pending Review',
              value: stats.pending,
              icon: Clock,
              iconBg: 'from-amber-500/15 to-orange-500/15 text-amber-600',
            },
            {
              label: 'Shortlisted',
              value: stats.shortlisted,
              icon: Sparkles,
              iconBg: 'from-[#5942E8]/15 to-[#7138E8]/15 text-[#7138E8]',
            },
            {
              label: 'Rejected',
              value: stats.rejected,
              icon: XCircle,
              iconBg: 'from-rose-500/15 to-red-500/15 text-rose-600',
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
                whileHover={{ y: -2 }}
                className="bg-white rounded-2xl border border-slate-200/85 p-4 sm:p-5 shadow-2xs hover:border-indigo-200 transition-all"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#64748B]">{stat.label}</span>
                  <div
                    className={`w-8 h-8 rounded-xl bg-gradient-to-br flex items-center justify-center ${stat.iconBg}`}
                  >
                    <StatIcon className="w-4 h-4" />
                  </div>
                </div>
                <div className="mt-2 text-2xl font-extrabold text-[#111827]">
                  <AnimatedCounter value={stat.value} />
                </div>
              </motion.div>
            );
          })}
        </section>

        {/* Status Filter Tabs (Horizontally scrollable on mobile) */}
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
                      layoutId="applicantsStatusTab"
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

        {/* Error Banner */}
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

        {/* Loading / Empty / Table & Mobile Cards */}
        {isLoading ? (
          <div className="bg-white rounded-2xl border border-slate-200/85 p-6 space-y-4 animate-pulse">
            {[1, 2, 3].map((i) => (
              <div key={i} className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-full bg-slate-200 shrink-0" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-slate-200 rounded w-1/3" />
                  <div className="h-3 bg-slate-100 rounded w-1/2" />
                </div>
              </div>
            ))}
          </div>
        ) : filteredApplications.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200/85 p-10 sm:p-12 text-center space-y-3.5 shadow-2xs">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#1769F5]/10 to-[#7138E8]/15 text-[#3158ED] border border-indigo-100 flex items-center justify-center mx-auto">
              <Users className="w-7 h-7" />
            </div>
            <div className="space-y-1">
              <h3 className="text-base font-bold text-[#111827]">No applicants found</h3>
              <p className="text-xs sm:text-sm text-[#64748B] max-w-md mx-auto">
                {hasActiveFilters
                  ? 'No candidates match your current search or filter criteria.'
                  : 'Students and squads have not applied to this project brief yet.'}
              </p>
            </div>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-gradient-to-r from-[#1769F5] to-[#7138E8] text-white text-xs font-bold rounded-xl shadow-sm cursor-pointer"
              >
                Clear All Filters
              </button>
            )}
          </div>
        ) : (
          <>
            {/* Desktop & Tablet Table View */}
            <div className="hidden md:block bg-white rounded-2xl border border-slate-200/85 shadow-2xs overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-[#F7F9FF] border-b border-slate-200/80 text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
                      <th className="py-3.5 px-5">Student</th>
                      <th className="py-3.5 px-4">Project Applied</th>
                      <th className="py-3.5 px-4">Skills</th>
                      <th className="py-3.5 px-4">Applied Date</th>
                      <th className="py-3.5 px-4">Application Status</th>
                      <th className="py-3.5 px-5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs">
                    {filteredApplications.map((app) => {
                      const isSquad = app.applicantType === 'team';
                      const applicantName = isSquad
                        ? app.teamName || 'Squad'
                        : app.studentName || 'Student';
                      const applicantAvatar = isSquad ? app.teamAvatar : app.studentAvatar;
                      const studentProfile = getStudentProfile(app);
                      const skills = app.relevantSkills || [];
                      const isSelected = app.status === 'Selected' || app.status === 'Accepted';
                      const isShortlisted = app.status === 'Shortlisted';
                      const isRejected = app.status === 'Rejected';
                      const isSaved = savedApplicantIds.includes(app.id);

                      return (
                        <tr
                          key={app.id}
                          className="hover:bg-[#F7F9FF]/70 transition-colors"
                        >
                          {/* Student */}
                          <td className="py-4 px-5">
                            <div className="flex items-center gap-3 min-w-[200px]">
                              <Avatar
                                src={applicantAvatar}
                                name={applicantName}
                                size="sm"
                                rounded={isSquad ? 'rounded-xl' : 'rounded-full'}
                              />
                              <div className="min-w-0">
                                <button
                                  type="button"
                                  onClick={() => setSelectedApp(app)}
                                  className="font-bold text-[#111827] hover:text-[#3158ED] truncate block text-left cursor-pointer"
                                >
                                  {applicantName}
                                </button>
                                <div className="text-[11px] text-[#64748B] truncate">
                                  {isSquad
                                    ? 'Assembled Squad'
                                    : studentProfile?.course || 'Individual Student'}
                                  {app.matchScore ? ` · ${app.matchScore}% Match` : ''}
                                </div>
                              </div>
                            </div>
                          </td>

                          {/* Project Applied */}
                          <td className="py-4 px-4">
                            <div className="font-medium text-[#111827] max-w-[180px] truncate">
                              {getAppProjectTitle(app)}
                            </div>
                          </td>

                          {/* Skills */}
                          <td className="py-4 px-4">
                            <div className="flex flex-wrap gap-1 max-w-[210px]">
                              {skills.slice(0, 3).map((sk) => (
                                <span
                                  key={sk}
                                  className="px-2 py-0.5 rounded-md bg-[#F7F9FF] text-[#111827] border border-slate-200/80 text-[11px] font-medium"
                                >
                                  {sk}
                                </span>
                              ))}
                              {skills.length > 3 && (
                                <span className="px-1.5 py-0.5 rounded-md bg-indigo-50 text-[#5942E8] text-[10px] font-bold">
                                  +{skills.length - 3}
                                </span>
                              )}
                            </div>
                          </td>

                          {/* Applied Date */}
                          <td className="py-4 px-4 text-[#64748B] whitespace-nowrap">
                            {app.appliedDate
                              ? new Date(app.appliedDate).toLocaleDateString('en-IN', {
                                  day: 'numeric',
                                  month: 'short',
                                  year: 'numeric',
                                })
                              : 'Recent'}
                          </td>

                          {/* Application Status */}
                          <td className="py-4 px-4 whitespace-nowrap">
                            <span
                              className={`inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-semibold border ${getStatusBadgeStyle(
                                app.status
                              )}`}
                            >
                              {app.status || 'Pending'}
                            </span>
                          </td>

                          {/* Actions */}
                          <td className="py-4 px-5">
                            <div className="flex items-center justify-end gap-1.5">
                              <button
                                type="button"
                                onClick={() => setSelectedApp(app)}
                                title="View Application Details"
                                className="px-2.5 py-1.5 rounded-lg bg-[#F7F9FF] hover:bg-indigo-50 text-[#111827] hover:text-[#3158ED] border border-slate-200/80 font-semibold inline-flex items-center gap-1 cursor-pointer transition-colors"
                              >
                                <Eye className="w-3.5 h-3.5" />
                                <span>View</span>
                              </button>

                              <button
                                type="button"
                                onClick={() => updateApplicationStatus(app.id, 'Shortlisted')}
                                disabled={isShortlisted || isSelected}
                                title="Shortlist applicant"
                                className="px-2.5 py-1.5 rounded-lg bg-violet-50 hover:bg-violet-100 disabled:opacity-45 text-[#7138E8] font-semibold cursor-pointer disabled:cursor-default transition-colors"
                              >
                                Shortlist
                              </button>

                              <button
                                type="button"
                                onClick={() => setConfirmSelectModalApp(app)}
                                disabled={isSelected}
                                title="Accept / Select applicant"
                                className="px-2.5 py-1.5 rounded-lg bg-gradient-to-r from-[#1769F5] to-[#5942E8] hover:from-[#155EE0] hover:to-[#4B36D1] disabled:opacity-45 text-white font-semibold cursor-pointer disabled:cursor-default transition-all"
                              >
                                {isSelected ? 'Selected' : 'Accept'}
                              </button>

                              <button
                                type="button"
                                onClick={() => updateApplicationStatus(app.id, 'Rejected')}
                                disabled={isRejected || isSelected}
                                title="Reject applicant"
                                className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 disabled:opacity-40 cursor-pointer disabled:cursor-default transition-colors"
                                aria-label={`Reject ${applicantName}`}
                              >
                                <X className="w-4 h-4" />
                              </button>

                              <button
                                type="button"
                                onClick={() => toggleSaveApplicant(app.id)}
                                title={isSaved ? 'Remove bookmark' : 'Bookmark applicant'}
                                className="p-1.5 rounded-lg text-slate-400 hover:text-[#3158ED] hover:bg-blue-50 cursor-pointer transition-colors"
                                aria-label="Bookmark applicant"
                              >
                                {isSaved ? (
                                  <BookmarkCheck className="w-4 h-4 text-[#3158ED]" />
                                ) : (
                                  <Bookmark className="w-4 h-4" />
                                )}
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Mobile Stacked Cards */}
            <div className="md:hidden space-y-4">
              {filteredApplications.map((app, idx) => {
                const isSquad = app.applicantType === 'team';
                const applicantName = isSquad
                  ? app.teamName || 'Squad'
                  : app.studentName || 'Student';
                const applicantAvatar = isSquad ? app.teamAvatar : app.studentAvatar;
                const studentProfile = getStudentProfile(app);
                const skills = app.relevantSkills || [];
                const isSelected = app.status === 'Selected' || app.status === 'Accepted';
                const isShortlisted = app.status === 'Shortlisted';
                const isRejected = app.status === 'Rejected';

                return (
                  <motion.div
                    key={app.id}
                    custom={idx}
                    initial="hidden"
                    animate="visible"
                    variants={cardVariants}
                    className="bg-white rounded-2xl border border-slate-200/85 p-4 shadow-2xs space-y-3.5"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <Avatar
                          src={applicantAvatar}
                          name={applicantName}
                          size="md"
                          rounded={isSquad ? 'rounded-xl' : 'rounded-full'}
                        />
                        <div className="min-w-0">
                          <button
                            type="button"
                            onClick={() => setSelectedApp(app)}
                            className="text-sm font-bold text-[#111827] hover:text-[#3158ED] truncate block text-left"
                          >
                            {applicantName}
                          </button>
                          <div className="text-[11px] text-[#64748B] truncate">
                            {isSquad
                              ? 'Assembled Squad'
                              : studentProfile?.course || 'Individual Student'}
                          </div>
                        </div>
                      </div>

                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border shrink-0 ${getStatusBadgeStyle(
                          app.status
                        )}`}
                      >
                        {app.status || 'Pending'}
                      </span>
                    </div>

                    <div className="text-xs text-[#64748B]">
                      Project: <strong className="text-[#111827]">{getAppProjectTitle(app)}</strong>
                    </div>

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
                      </div>
                    )}

                    <div className="text-[11px] text-[#64748B] flex items-center justify-between">
                      <span>
                        Applied{' '}
                        {app.appliedDate
                          ? new Date(app.appliedDate).toLocaleDateString('en-IN', {
                              day: 'numeric',
                              month: 'short',
                              year: 'numeric',
                            })
                          : 'Recent'}
                      </span>
                      {app.matchScore && (
                        <span className="font-bold text-emerald-700">{app.matchScore}% Match</span>
                      )}
                    </div>

                    <div className="pt-3 border-t border-slate-100 grid grid-cols-2 gap-2 text-xs">
                      <button
                        type="button"
                        onClick={() => setSelectedApp(app)}
                        className="py-2 px-3 rounded-xl bg-[#F7F9FF] border border-slate-200 text-[#111827] font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>View Details</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setConfirmSelectModalApp(app)}
                        disabled={isSelected}
                        className="py-2 px-3 rounded-xl bg-gradient-to-r from-[#1769F5] to-[#5942E8] disabled:opacity-45 text-white font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>{isSelected ? 'Selected' : 'Accept'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => updateApplicationStatus(app.id, 'Shortlisted')}
                        disabled={isShortlisted || isSelected}
                        className="py-2 px-3 rounded-xl bg-violet-50 disabled:opacity-45 text-[#7138E8] font-semibold cursor-pointer"
                      >
                        Shortlist
                      </button>

                      <button
                        type="button"
                        onClick={() => updateApplicationStatus(app.id, 'Rejected')}
                        disabled={isRejected || isSelected}
                        className="py-2 px-3 rounded-xl bg-rose-50 disabled:opacity-45 text-rose-700 font-semibold cursor-pointer"
                      >
                        Reject
                      </button>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </>
        )}

        {/* Application Details Modal */}
        <Modal
          isOpen={!!selectedApp}
          onClose={() => setSelectedApp(null)}
          title={
            selectedApp
              ? selectedApp.applicantType === 'team'
                ? selectedApp.teamName || 'Squad Application'
                : selectedApp.studentName || 'Student Application'
              : 'Application Details'
          }
          description={selectedApp ? `Project: ${getAppProjectTitle(selectedApp)}` : ''}
          maxWidth="2xl"
        >
          {selectedApp && (() => {
            const isSquad = selectedApp.applicantType === 'team';
            const studentProfile = getStudentProfile(selectedApp);
            const isSelected =
              selectedApp.status === 'Selected' || selectedApp.status === 'Accepted';
            const isShortlisted = selectedApp.status === 'Shortlisted';
            const isRejected = selectedApp.status === 'Rejected';

            return (
              <div className="space-y-5 text-xs">
                {/* Student / Squad Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-2xl bg-[#F7F9FF] border border-slate-200/80">
                  <div className="flex items-center gap-3.5 min-w-0">
                    <Avatar
                      src={isSquad ? selectedApp.teamAvatar : selectedApp.studentAvatar}
                      name={isSquad ? selectedApp.teamName : selectedApp.studentName}
                      size="lg"
                      rounded={isSquad ? 'rounded-2xl' : 'rounded-full'}
                    />
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="text-sm font-bold text-[#111827]">
                          {isSquad ? selectedApp.teamName : selectedApp.studentName}
                        </h3>
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${getStatusBadgeStyle(
                            selectedApp.status
                          )}`}
                        >
                          {selectedApp.status || 'Pending'}
                        </span>
                      </div>
                      <div className="text-xs text-[#64748B] mt-0.5">
                        {isSquad
                          ? 'Assembled Squad'
                          : [studentProfile?.course, studentProfile?.college]
                              .filter(Boolean)
                              .join(' · ') || 'Individual Student'}
                      </div>
                      <div className="text-[11px] text-[#64748B] mt-1 inline-flex items-center gap-1">
                        <Calendar className="w-3 h-3 text-[#3158ED]" />
                        <span>
                          Applied{' '}
                          {selectedApp.appliedDate
                            ? new Date(selectedApp.appliedDate).toLocaleDateString('en-IN', {
                                day: 'numeric',
                                month: 'short',
                                year: 'numeric',
                              })
                            : 'Recent'}
                        </span>
                      </div>
                    </div>
                  </div>

                  {selectedApp.matchScore && (
                    <div className="px-3 py-2 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 font-bold text-xs inline-flex items-center gap-1.5 self-start sm:self-auto">
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>{selectedApp.matchScore}% Match</span>
                    </div>
                  )}
                </div>

                {/* Squad Members if Team */}
                {isSquad && selectedApp.teamMembers?.length > 0 && (
                  <div className="space-y-2">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
                      Squad Members ({selectedApp.teamMembers.length})
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {selectedApp.teamMembers.map((m) => (
                        <div
                          key={m.studentId}
                          className="flex items-center gap-2.5 p-2.5 rounded-xl border border-slate-200/80 bg-white"
                        >
                          <Avatar src={m.avatar} name={m.name} size="xs" rounded="rounded-full" />
                          <div className="min-w-0">
                            <div className="font-bold text-[#111827] truncate">{m.name}</div>
                            <div className="text-[11px] text-[#64748B] truncate">{m.role}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Proposal */}
                <div className="space-y-1.5">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
                    Submitted Proposal
                  </div>
                  <p className="text-xs sm:text-sm text-[#111827] leading-relaxed bg-[#F7F9FF] p-4 rounded-xl border border-slate-200/80">
                    {selectedApp.proposalText || 'No proposal text provided.'}
                  </p>
                </div>

                {/* Meta Details */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {selectedApp.estimatedTimeline && (
                    <div className="p-3 rounded-xl bg-[#F7F9FF] border border-slate-200/80">
                      <div className="text-[10px] font-bold uppercase text-[#64748B]">
                        Estimated Timeline
                      </div>
                      <div className="font-semibold text-[#111827] mt-0.5">
                        {selectedApp.estimatedTimeline}
                      </div>
                    </div>
                  )}
                  {selectedApp.availability && (
                    <div className="p-3 rounded-xl bg-[#F7F9FF] border border-slate-200/80">
                      <div className="text-[10px] font-bold uppercase text-[#64748B]">
                        Availability
                      </div>
                      <div className="font-semibold text-[#111827] mt-0.5">
                        {selectedApp.availability}
                      </div>
                    </div>
                  )}
                </div>

                {/* Skills & Portfolio */}
                {(selectedApp.relevantSkills || []).length > 0 && (
                  <div className="space-y-1.5">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
                      Relevant Skills
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {selectedApp.relevantSkills.map((sk) => (
                        <span
                          key={sk}
                          className="px-2.5 py-1 rounded-lg bg-indigo-50 text-[#5942E8] border border-indigo-100 text-[11px] font-semibold"
                        >
                          {sk}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {selectedApp.highlightedPortfolioProject && (
                  <div className="text-xs">
                    <span className="font-semibold text-[#111827]">Highlighted Portfolio Work: </span>
                    <span className="text-[#3158ED] font-medium">
                      {selectedApp.highlightedPortfolioProject}
                    </span>
                  </div>
                )}

                {selectedApp.matchReasons?.length > 0 && (
                  <div className="p-3.5 rounded-xl bg-emerald-50/70 border border-emerald-200/80 space-y-1.5">
                    <div className="font-bold text-emerald-900">Why this applicant matches</div>
                    <ul className="space-y-1 text-[11px] text-emerald-800">
                      {selectedApp.matchReasons.map((reason, idx) => (
                        <li key={idx} className="flex items-start gap-1.5">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                          <span>{reason}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Modal Actions */}
                <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                  <Link
                    to={isSquad ? `/teams/${selectedApp.teamId}` : `/students/${selectedApp.studentId}`}
                    className="text-xs font-semibold text-[#3158ED] hover:text-[#7138E8] inline-flex items-center gap-1"
                  >
                    <span>{isSquad ? 'View Squad Profile' : 'View Student Portfolio'}</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </Link>

                  <div className="flex items-center gap-2 flex-wrap">
                    <button
                      type="button"
                      onClick={() => {
                        updateApplicationStatus(selectedApp.id, 'Shortlisted');
                        setSelectedApp((prev) => (prev ? { ...prev, status: 'Shortlisted' } : null));
                      }}
                      disabled={isShortlisted || isSelected}
                      className="px-3.5 py-2 rounded-xl bg-violet-50 hover:bg-violet-100 disabled:opacity-45 text-[#7138E8] font-semibold cursor-pointer"
                    >
                      {isShortlisted ? 'Shortlisted' : 'Shortlist'}
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        updateApplicationStatus(selectedApp.id, 'Rejected');
                        setSelectedApp((prev) => (prev ? { ...prev, status: 'Rejected' } : null));
                      }}
                      disabled={isRejected || isSelected}
                      className="px-3.5 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 disabled:opacity-45 text-rose-700 font-semibold cursor-pointer"
                    >
                      {isRejected ? 'Rejected' : 'Reject'}
                    </button>

                    <button
                      type="button"
                      onClick={() => setConfirmSelectModalApp(selectedApp)}
                      disabled={isSelected}
                      className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#1769F5] to-[#5942E8] disabled:opacity-45 text-white font-bold cursor-pointer"
                    >
                      {isSelected ? 'Selected Finalist' : 'Accept / Select'}
                    </button>
                  </div>
                </div>
              </div>
            );
          })()}
        </Modal>

        {/* Confirmation Modal to Select Applicant */}
        <Modal
          isOpen={!!confirmSelectModalApp}
          onClose={() => setConfirmSelectModalApp(null)}
          title="Confirm Applicant Selection"
          description={
            confirmSelectModalApp ? `Project: "${getAppProjectTitle(confirmSelectModalApp)}"` : ''
          }
        >
          {confirmSelectModalApp && (
            <div className="space-y-4 text-xs">
              <p className="text-[#64748B] leading-relaxed">
                Are you sure you want to select{' '}
                <strong className="text-[#111827]">
                  {confirmSelectModalApp.applicantType === 'team'
                    ? confirmSelectModalApp.teamName
                    : confirmSelectModalApp.studentName}
                </strong>{' '}
                for this project?
              </p>

              <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-xl space-y-1 text-emerald-900">
                <div className="font-bold">What happens next:</div>
                <ul className="list-disc list-inside space-y-0.5 text-[11px] text-emerald-800">
                  <li>
                    Application status updates to <strong>Selected</strong>.
                  </li>
                  <li>
                    Project status transitions to <strong>Selected</strong>.
                  </li>
                  <li>
                    The candidate will receive an immediate notification to begin milestone collaboration.
                  </li>
                </ul>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setConfirmSelectModalApp(null)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleConfirmSelect}
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold shadow-xs cursor-pointer"
                >
                  Confirm &amp; Select Candidate
                </button>
              </div>
            </div>
          )}
        </Modal>
      </motion.div>
    </MotionConfig>
  );
};
