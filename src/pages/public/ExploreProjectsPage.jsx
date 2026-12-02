import React, { useState, useMemo, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { motion, MotionConfig } from 'motion/react';
import { useApp } from '../../context/AppContext';
import { formatINR } from '../../utils/matching';
import {
  Search,
  Bookmark,
  BookmarkCheck,
  Compass,
  X,
  PlusCircle,
  Clock,
  MapPin,
  ArrowRight,
  SlidersHorizontal,
} from 'lucide-react';
import { ApplicationModal } from '../../components/project/ApplicationModal';
import { Avatar } from '../../components/ui/Avatar';

const CATEGORIES = [
  'Website / E-commerce',
  'Mobile Application',
  'Graphic Design & Branding',
  'Video Editing & Media',
  'Data & Dashboards',
  'Automation & Tools',
  'Content & Marketing',
];

const PAGE_SIZE = 9;

export const ExploreProjectsPage = () => {
  const {
    projects,
    savedProjectIds,
    toggleSaveProject,
    currentUser,
    currentBusiness,
    currentStudent,
    applications,
    addToast,
  } = useApp();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  // Search & Filter State
  const [searchQuery, setSearchQuery] = useState(() => searchParams.get('q') || '');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedArrangement, setSelectedArrangement] = useState('All');
  const [selectedCompensation, setSelectedCompensation] = useState('All');
  const [sortBy, setSortBy] = useState('newest');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [isInitialHydrating, setIsInitialHydrating] = useState(projects.length === 0);

  // Application Modal state
  const [applyingProject, setApplyingProject] = useState(null);

  useEffect(() => {
    const q = searchParams.get('q');
    if (q !== null) {
      setSearchQuery(q);
      setVisibleCount(PAGE_SIZE);
    }
  }, [searchParams]);

  useEffect(() => {
    if (projects.length > 0) {
      setIsInitialHydrating(false);
      return;
    }
    const timer = setTimeout(() => setIsInitialHydrating(false), 450);
    return () => clearTimeout(timer);
  }, [projects.length]);

  // Filter & Sort Logic
  const filteredProjects = useMemo(() => {
    return projects
      .filter((project) => {
        if (searchQuery.trim()) {
          const query = searchQuery.toLowerCase();
          const matchesTitle = (project.title || '').toLowerCase().includes(query);
          const matchesDesc = (project.shortDescription || '').toLowerCase().includes(query);
          const matchesBiz = (project.businessName || '').toLowerCase().includes(query);
          const matchesSkills = (project.requiredSkills || []).some((s) =>
            s.toLowerCase().includes(query)
          );
          if (!matchesTitle && !matchesDesc && !matchesBiz && !matchesSkills) return false;
        }

        if (selectedCategory !== 'All' && project.category !== selectedCategory) {
          return false;
        }

        if (selectedArrangement !== 'All' && project.arrangement !== selectedArrangement) {
          return false;
        }

        if (selectedCompensation === 'Paid' && (!project.budgetAmount || project.budgetAmount === 0)) {
          return false;
        }
        if (selectedCompensation === 'Voluntary' && project.compensationType !== 'Unpaid / Voluntary') {
          return false;
        }

        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'newest') {
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        }
        if (sortBy === 'budget_high') {
          return (b.budgetAmount || 0) - (a.budgetAmount || 0);
        }
        if (sortBy === 'duration_short') {
          return a.durationWeeks - b.durationWeeks;
        }
        if (sortBy === 'applicants') {
          return b.applicantCount - a.applicantCount;
        }
        return 0;
      });
  }, [projects, searchQuery, selectedCategory, selectedArrangement, selectedCompensation, sortBy]);

  const displayedProjects = filteredProjects.slice(0, visibleCount);
  const hasMore = filteredProjects.length > visibleCount;

  const handleApplyClick = (project) => {
    if (!currentUser) {
      addToast('Sign In Required', 'Please sign in to apply to this project.', 'info');
      navigate('/login');
      return;
    }
    if (currentUser.role !== 'student') {
      addToast('Role Restriction', 'Only students can apply to project briefs.', 'warning');
      return;
    }
    setApplyingProject(project);
  };

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    selectedCategory !== 'All' ||
    selectedArrangement !== 'All' ||
    selectedCompensation !== 'All';

  const clearAllFilters = () => {
    setSearchQuery('');
    setSelectedCategory('All');
    setSelectedArrangement('All');
    setSelectedCompensation('All');
    setVisibleCount(PAGE_SIZE);
  };

  const isStudentWorkspace = currentUser?.role === 'student';

  return (
    <MotionConfig reducedMotion="user">
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
        className={
          isStudentWorkspace
            ? 'space-y-5'
            : 'max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6'
        }
      >
        {/* Page Heading */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-1">
            <span className="inline-flex items-center px-3 py-1 rounded-full bg-blue-50 border border-blue-200/75 text-[11px] font-bold text-[#3048D8] uppercase tracking-wider">
              Discovery Feed
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Explore Business Projects
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 max-w-2xl leading-relaxed">
              Browse real-world client requirements, compare deliverables, and apply individually or with your student team.
            </p>
          </div>

          <div className="flex items-center gap-3 flex-wrap shrink-0">
            {currentUser?.role === 'business' && (
              <Link
                to="/business/projects/new"
                className="px-4 py-2 bg-teal-700 hover:bg-teal-800 text-white text-xs font-bold rounded-xl transition-all shadow-xs flex items-center gap-1.5"
              >
                <PlusCircle className="w-4 h-4" />
                <span>Post New Brief</span>
              </Link>
            )}
            <div className="px-3.5 py-1.5 rounded-full bg-white border border-slate-200/90 text-xs text-slate-600 font-medium tabular-nums shadow-2xs">
              Showing <strong className="text-slate-900">{filteredProjects.length}</strong> of{' '}
              <strong className="text-slate-900">{projects.length}</strong> opportunities
            </div>
          </div>
        </div>

        {/* Compact Search & Filter Container */}
        <div className="bg-white p-3.5 sm:p-4 rounded-2xl border border-slate-200/85 shadow-[0_2px_10px_rgba(15,23,42,0.03)] space-y-3">
          <div className="flex flex-col lg:flex-row gap-3">
            {/* Search Input */}
            <div className="relative flex-1">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setVisibleCount(PAGE_SIZE);
                }}
                placeholder="Search by title, business, or skill (e.g. React, Figma, Python)..."
                className="w-full pl-10 pr-8 py-2 text-xs sm:text-sm rounded-xl border border-slate-200 bg-[#F7F9FD] focus:bg-white focus:outline-none focus:border-[#3048D8] focus:ring-2 focus:ring-blue-500/10 transition-all"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearAllFilters}
                className="px-3.5 py-2 rounded-xl border border-blue-200 bg-blue-50/70 hover:bg-blue-100 text-[#3048D8] text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer shrink-0 transition-colors"
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                <span>Clear Filters</span>
              </button>
            )}
          </div>

          {/* Filter Dropdowns */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 text-xs">
            <div>
              <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                Project Category
              </label>
              <select
                value={selectedCategory}
                onChange={(e) => {
                  setSelectedCategory(e.target.value);
                  setVisibleCount(PAGE_SIZE);
                }}
                className="w-full p-2 rounded-xl border border-slate-200 bg-[#F7F9FD] focus:bg-white focus:outline-none focus:border-[#3048D8] text-xs font-medium text-slate-800"
              >
                <option value="All">All Categories</option>
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                Arrangement
              </label>
              <select
                value={selectedArrangement}
                onChange={(e) => {
                  setSelectedArrangement(e.target.value);
                  setVisibleCount(PAGE_SIZE);
                }}
                className="w-full p-2 rounded-xl border border-slate-200 bg-[#F7F9FD] focus:bg-white focus:outline-none focus:border-[#3048D8] text-xs font-medium text-slate-800"
              >
                <option value="All">All Arrangements</option>
                <option value="Remote">Remote</option>
                <option value="Hybrid">Hybrid</option>
                <option value="On-site">On-site</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                Compensation
              </label>
              <select
                value={selectedCompensation}
                onChange={(e) => {
                  setSelectedCompensation(e.target.value);
                  setVisibleCount(PAGE_SIZE);
                }}
                className="w-full p-2 rounded-xl border border-slate-200 bg-[#F7F9FD] focus:bg-white focus:outline-none focus:border-[#3048D8] text-xs font-medium text-slate-800"
              >
                <option value="All">All Compensation</option>
                <option value="Paid">Paid Only (INR)</option>
                <option value="Voluntary">Unpaid / Voluntary</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                Sort Results
              </label>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="w-full p-2 rounded-xl border border-slate-200 bg-[#F7F9FD] focus:bg-white focus:outline-none focus:border-[#3048D8] text-xs font-medium text-slate-800"
              >
                <option value="newest">Newest First</option>
                <option value="budget_high">Highest Budget</option>
                <option value="duration_short">Shortest Duration</option>
                <option value="applicants">Most Applicants</option>
              </select>
            </div>
          </div>
        </div>

        {/* Loading Skeletons / Empty State / 3-Column Project Grid */}
        {isInitialHydrating ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div
                key={n}
                className="bg-white rounded-2xl border border-slate-200/85 overflow-hidden p-5 space-y-4 animate-pulse"
              >
                <div className="-mx-5 -mt-5 h-40 bg-slate-200/70" />
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-slate-200/80" />
                  <div className="flex-1 space-y-1.5">
                    <div className="h-3 bg-slate-200/80 rounded w-1/2" />
                    <div className="h-4 bg-slate-200/80 rounded w-4/5" />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <div className="h-3 bg-slate-100 rounded w-full" />
                  <div className="h-3 bg-slate-100 rounded w-5/6" />
                </div>
                <div className="flex gap-2 pt-2">
                  <div className="h-6 w-14 bg-slate-100 rounded-md" />
                  <div className="h-6 w-16 bg-slate-100 rounded-md" />
                </div>
              </div>
            ))}
          </div>
        ) : filteredProjects.length === 0 ? (
          <div className="bg-white rounded-2xl border border-dashed border-slate-200/90 p-10 text-center space-y-3 shadow-2xs">
            <div className="w-12 h-12 rounded-2xl bg-blue-50 border border-blue-100 text-[#3048D8] flex items-center justify-center mx-auto">
              <Compass className="w-6 h-6" />
            </div>
            <h3 className="text-sm sm:text-base font-bold text-slate-900">
              No matching projects found
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 max-w-md mx-auto">
              Try adjusting your search keywords or clearing filters to explore all available business briefs.
            </p>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearAllFilters}
                className="px-5 py-2 text-xs font-semibold text-white bg-[#3048D8] hover:bg-blue-700 rounded-xl cursor-pointer transition-colors"
              >
                Clear All Filters
              </button>
            )}
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {displayedProjects.map((project) => {
                const isSaved = savedProjectIds.includes(project.id);
                const skills = project.requiredSkills || [];
                const extraSkills = Math.max(0, skills.length - 3);
                const alreadyApplied = applications.some(
                  (a) =>
                    a.projectId === project.id &&
                    (a.studentId === currentStudent?.id ||
                      a.teamMembers?.some((m) => m.studentId === currentStudent?.id))
                );

                return (
                  <article
                    key={project.id}
                    className="bg-white rounded-2xl border border-slate-200/85 hover:border-blue-300 shadow-[0_2px_10px_rgba(15,23,42,0.03)] hover:shadow-[0_12px_28px_rgba(48,72,216,0.09)] flex flex-col justify-between transition-all overflow-hidden group h-full"
                  >
                    <div>
                      {/* Larger Project Thumbnail */}
                      <div className="h-40 overflow-hidden relative border-b border-slate-100 bg-gradient-to-br from-blue-50 to-indigo-100">
                        {project.imageUrl ? (
                          <img
                            src={project.imageUrl}
                            alt={project.title}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-[#3048D8]/30">
                            <Compass className="w-10 h-10" />
                          </div>
                        )}

                        <span className="absolute top-3 left-3 bg-white/95 backdrop-blur-xs px-2.5 py-1 rounded-full text-[11px] font-bold text-slate-800 border border-slate-200/80 shadow-2xs">
                          {project.category}
                        </span>

                        <button
                          type="button"
                          onClick={() => toggleSaveProject(project.id)}
                          title={isSaved ? 'Remove from saved' : 'Save project'}
                          aria-label={isSaved ? 'Remove from saved' : 'Save project'}
                          className="absolute top-3 right-3 p-2 rounded-full bg-white/95 backdrop-blur-xs text-slate-500 hover:text-[#3048D8] border border-slate-200/80 shadow-2xs cursor-pointer transition-colors"
                        >
                          {isSaved ? (
                            <BookmarkCheck className="w-4 h-4 text-[#3048D8]" />
                          ) : (
                            <Bookmark className="w-4 h-4" />
                          )}
                        </button>
                      </div>

                      {/* Card Body */}
                      <div className="p-5 space-y-3">
                        {/* Business & Location */}
                        <div className="flex items-center gap-2.5 min-w-0">
                          <Avatar
                            src={project.businessLogo}
                            name={project.businessName}
                            size="sm"
                            rounded="rounded-lg"
                          />
                          <div className="min-w-0">
                            <div className="text-xs font-bold text-slate-900 truncate">
                              {project.businessName}
                            </div>
                            <div className="text-[11px] text-slate-500 flex items-center gap-1 truncate">
                              <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
                              <span className="truncate">{project.businessLocation}</span>
                            </div>
                          </div>
                        </div>

                        {/* Title & Description */}
                        <div>
                          <Link to={`/projects/${project.id}`} className="block">
                            <h3 className="text-sm sm:text-[15px] font-bold text-slate-900 group-hover:text-[#3048D8] transition-colors line-clamp-2 leading-snug">
                              {project.title}
                            </h3>
                          </Link>
                          <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed mt-1.5">
                            {project.shortDescription}
                          </p>
                        </div>

                        {/* Arrangement & Duration */}
                        <div className="text-[11px] font-medium text-slate-500 flex items-center gap-2 flex-wrap">
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="w-3 h-3 text-[#3048D8]" />
                            {project.arrangement}
                          </span>
                          <span aria-hidden="true">&middot;</span>
                          <span className="inline-flex items-center gap-1">
                            <Clock className="w-3 h-3 text-[#3048D8]" />
                            {project.durationWeeks} weeks
                          </span>
                        </div>

                        {/* Skill Badges */}
                        {skills.length > 0 && (
                          <div className="flex flex-wrap gap-1.5 pt-0.5">
                            {skills.slice(0, 3).map((skill) => (
                              <span
                                key={skill}
                                className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[11px] font-medium"
                              >
                                {skill}
                              </span>
                            ))}
                            {extraSkills > 0 && (
                              <span className="px-2 py-0.5 rounded-md bg-blue-50 text-[#3048D8] text-[11px] font-semibold">
                                +{extraSkills}
                              </span>
                            )}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Card Footer */}
                    <div className="px-5 py-3.5 border-t border-slate-100 bg-[#F7F9FD]/50 flex items-center justify-between gap-2">
                      <div>
                        <div className="text-[10px] font-medium text-slate-400 uppercase tracking-wider">
                          Compensation
                        </div>
                        <div className="text-xs font-extrabold text-slate-900 tabular-nums">
                          {formatINR(project.budgetAmount)}
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <Link
                          to={`/projects/${project.id}`}
                          className="px-3 py-1.5 text-xs font-semibold text-slate-700 hover:text-[#3048D8] hover:bg-blue-50/70 rounded-xl transition-colors"
                        >
                          View Details
                        </Link>

                        {currentUser?.role === 'business' ? (
                          project.businessId === currentBusiness?.id ||
                          project.businessId === currentUser.id ? (
                            <Link
                              to={`/business/projects/${project.id}/applicants`}
                              className="px-3 py-1.5 text-xs font-bold text-white bg-teal-700 hover:bg-teal-800 rounded-xl transition-colors shadow-2xs"
                            >
                              Applicants ({project.applicantCount})
                            </Link>
                          ) : null
                        ) : currentUser?.role === 'admin' ? (
                          <Link
                            to={`/projects/${project.id}`}
                            className="px-3 py-1.5 text-xs font-semibold text-amber-800 bg-amber-50 hover:bg-amber-100 rounded-xl transition-colors"
                          >
                            Moderate
                          </Link>
                        ) : alreadyApplied ? (
                          <Link
                            to="/student/applications"
                            className="px-3 py-1.5 text-xs font-bold text-[#3048D8] bg-blue-50 border border-blue-200/80 rounded-xl transition-colors"
                          >
                            Applied ✓
                          </Link>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleApplyClick(project)}
                            className="px-3.5 py-1.5 text-xs font-semibold text-white bg-[#3048D8] hover:bg-blue-700 rounded-xl transition-colors shadow-2xs cursor-pointer"
                          >
                            Apply Now
                          </button>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>

            {hasMore && (
              <div className="pt-2 flex justify-center">
                <button
                  type="button"
                  onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-white border border-slate-200 hover:border-[#3048D8] text-xs font-bold text-slate-700 hover:text-[#3048D8] shadow-2xs transition-all cursor-pointer"
                >
                  <span>Load More Projects</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </>
        )}

        {/* Application Modal */}
        {applyingProject && (
          <ApplicationModal
            project={applyingProject}
            isOpen={!!applyingProject}
            onClose={() => setApplyingProject(null)}
          />
        )}
      </motion.div>
    </MotionConfig>
  );
};
