import React, { useState, useMemo, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { motion, MotionConfig } from 'motion/react';
import { useApp } from '../../context/AppContext';
import { formatINR } from '../../utils/matching';
import {
  FileText,
  Users,
  User,
  Eye,
  Building,
  Search,
  Clock,
  CheckCircle2,
  XCircle,
  Sparkles,
  Compass,
  ArrowRight,
  Calendar,
  SlidersHorizontal,
  RefreshCw,
  AlertCircle,
  ExternalLink,
} from 'lucide-react';
import { Modal } from '../../components/common/Modal';

const STATUS_TABS = [
  { id: 'All', label: 'All' },
  { id: 'Pending', label: 'Pending' },
  { id: 'Under Review', label: 'Under Review' },
  { id: 'Shortlisted', label: 'Shortlisted' },
  { id: 'Selected', label: 'Accepted / Selected' },
  { id: 'Rejected', label: 'Rejected' },
];

const getStatusBadgeStyle = (status) => {
  switch (status) {
    case 'Selected':
    case 'Accepted':
      return 'bg-emerald-50 text-emerald-700 border-emerald-200/80';
    case 'Under Review':
      return 'bg-blue-50 text-[#3048D8] border-blue-200/80';
    case 'Shortlisted':
      return 'bg-purple-50 text-purple-700 border-purple-200/80';
    case 'Rejected':
      return 'bg-rose-50 text-rose-700 border-rose-200/80';
    default:
      return 'bg-amber-50 text-amber-800 border-amber-200/80';
  }
};

export const StudentApplicationsPage = () => {
  const {
    applications,
    projects,
    currentStudent,
    students,
    teams,
    currentUser,
    refreshData,
  } = useApp();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const student = currentStudent || students[0];

  const [selectedApplication, setSelectedApplication] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState(() =>
    searchParams.get('view') === 'active' ? 'Selected' : 'All'
  );
  const [dateFilter, setDateFilter] = useState('all');
  const [sortOrder, setSortOrder] = useState('newest');
  const [isLoading, setIsLoading] = useState(false);
  const [apiError, setApiError] = useState('');

  useEffect(() => {
    if (searchParams.get('view') === 'active') {
      setStatusFilter('Selected');
    } else if (searchParams.get('view') === null && statusFilter === 'Selected') {
      setStatusFilter('All');
    }
  }, [searchParams]);

  const handleRetryFetch = async () => {
    setApiError('');
    setIsLoading(true);
    try {
      if (typeof refreshData === 'function') {
        await refreshData();
      }
    } catch (err) {
      setApiError(err?.message || 'Unable to load applications right now.');
    } finally {
      setIsLoading(false);
    }
  };

  // Filter applications for current student (solo or squad member)
  const myApplications = useMemo(() => {
    return applications.filter((a) => {
      if (a.studentId === student?.id || a.studentId === student?._id || a.studentId === student?.userId) return true;
      if (currentUser && (a.studentId === currentUser.id || a.studentId === currentUser._id)) return true;
      if (a.teamMembers?.some((m) => m.studentId === student?.id || m.studentId === student?._id)) return true;
      if (a.teamId) {
        const matchTeam = teams.find((t) => t.id === a.teamId || t._id === a.teamId);
        if (matchTeam?.members?.some((m) => m.studentId === student?.id || m.studentId === student?._id)) return true;
      }
      return false;
    });
  }, [applications, student, currentUser, teams]);

  const filteredApplications = useMemo(() => {
    const now = Date.now();
    return myApplications
      .filter((app) => {
        if (statusFilter !== 'All') {
          if (statusFilter === 'Selected') {
            if (app.status !== 'Selected' && app.status !== 'Accepted') return false;
          } else if (app.status !== statusFilter) {
            return false;
          }
        }

        if (dateFilter !== 'all' && app.appliedDate) {
          const daysAgo = (now - new Date(app.appliedDate).getTime()) / (1000 * 60 * 60 * 24);
          if (dateFilter === '7d' && daysAgo > 7) return false;
          if (dateFilter === '30d' && daysAgo > 30) return false;
        }

        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          const matchesTitle = (app.projectTitle || '').toLowerCase().includes(q);
          const matchesBiz = (app.businessName || '').toLowerCase().includes(q);
          const matchesTeam = (app.teamName || '').toLowerCase().includes(q);
          if (!matchesTitle && !matchesBiz && !matchesTeam) return false;
        }
        return true;
      })
      .sort((a, b) => {
        const tA = new Date(a.appliedDate || 0).getTime();
        const tB = new Date(b.appliedDate || 0).getTime();
        return sortOrder === 'oldest' ? tA - tB : tB - tA;
      });
  }, [myApplications, statusFilter, dateFilter, searchQuery, sortOrder]);

  const counts = useMemo(
    () => ({
      total: myApplications.length,
      pending: myApplications.filter(
        (a) => a.status === 'Pending' || a.status === 'Under Review' || a.status === 'Shortlisted'
      ).length,
      accepted: myApplications.filter((a) => a.status === 'Selected' || a.status === 'Accepted').length,
      rejected: myApplications.filter((a) => a.status === 'Rejected').length,
    }),
    [myApplications]
  );

  const hasFilters =
    searchQuery.trim() !== '' || statusFilter !== 'All' || dateFilter !== 'all' || sortOrder !== 'newest';

  const clearFilters = () => {
    setSearchQuery('');
    setStatusFilter('All');
    setDateFilter('all');
    setSortOrder('newest');
  };

  const getProjectDetails = (projectId) =>
    projects.find((p) => p.id === projectId || p._id === projectId);

  const statCards = [
    {
      label: 'Total Submitted',
      value: counts.total,
      icon: FileText,
      iconStyle: 'bg-blue-50 text-[#3048D8] border-blue-100',
    },
    {
      label: 'Pending / In Review',
      value: counts.pending,
      icon: Clock,
      iconStyle: 'bg-amber-50 text-amber-600 border-amber-100',
    },
    {
      label: 'Accepted / Selected',
      value: counts.accepted,
      icon: CheckCircle2,
      iconStyle: 'bg-emerald-50 text-emerald-600 border-emerald-100',
    },
    {
      label: 'Rejected / Declined',
      value: counts.rejected,
      icon: XCircle,
      iconStyle: 'bg-rose-50 text-rose-600 border-rose-100',
    },
  ];

  const selectedProject = selectedApplication
    ? getProjectDetails(selectedApplication.projectId)
    : null;

  return (
    <MotionConfig reducedMotion="user">
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
        className="space-y-5"
      >
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-[#172044] tracking-tight">
              My Applications
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
              Track your project applications, monitor business responses and manage your opportunities.
            </p>
          </div>
          <Link
            to="/projects"
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#3048D8] hover:bg-blue-700 text-white text-xs sm:text-sm font-semibold shadow-sm transition-all self-start sm:self-auto shrink-0"
          >
            <Compass className="w-4 h-4" />
            <span>Explore More Briefs</span>
          </Link>
        </div>

        {/* 4 Application Statistics Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {statCards.map((card) => {
            const Icon = card.icon;
            return (
              <div
                key={card.label}
                className="bg-white rounded-2xl border border-slate-200/85 p-4 sm:p-5 shadow-[0_2px_10px_rgba(15,23,42,0.03)] flex items-center gap-3.5"
              >
                <div className={`w-11 h-11 rounded-xl border flex items-center justify-center shrink-0 ${card.iconStyle}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <div className="text-2xl font-extrabold text-[#172044] tabular-nums leading-tight">
                    {card.value}
                  </div>
                  <div className="text-xs font-medium text-slate-600 truncate mt-0.5">
                    {card.label}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Search & Filter Panel */}
        <div className="bg-white rounded-2xl border border-slate-200/85 p-4 shadow-[0_2px_10px_rgba(15,23,42,0.03)] space-y-3.5">
          <div className="flex flex-col lg:flex-row gap-3">
            {/* Search Input */}
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by project title, business name, or squad..."
                className="w-full pl-10 pr-4 py-2 text-xs sm:text-sm rounded-xl bg-[#F7F9FD] border border-slate-200 focus:bg-white focus:outline-none focus:border-[#3048D8] focus:ring-2 focus:ring-blue-500/10 transition-all"
              />
            </div>

            {/* Date & Sort Controls */}
            <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5">
              <div className="relative flex-1 sm:flex-initial">
                <select
                  aria-label="Filter by application date"
                  value={dateFilter}
                  onChange={(e) => setDateFilter(e.target.value)}
                  className="w-full sm:w-auto px-3 py-2 text-xs font-medium text-slate-700 rounded-xl bg-[#F7F9FD] border border-slate-200 focus:bg-white focus:outline-none focus:border-[#3048D8]"
                >
                  <option value="all">All Dates</option>
                  <option value="7d">Last 7 Days</option>
                  <option value="30d">Last 30 Days</option>
                </select>
              </div>

              <div className="relative flex-1 sm:flex-initial">
                <select
                  aria-label="Sort applications"
                  value={sortOrder}
                  onChange={(e) => setSortOrder(e.target.value)}
                  className="w-full sm:w-auto px-3 py-2 text-xs font-medium text-slate-700 rounded-xl bg-[#F7F9FD] border border-slate-200 focus:bg-white focus:outline-none focus:border-[#3048D8]"
                >
                  <option value="newest">Newest First</option>
                  <option value="oldest">Oldest First</option>
                </select>
              </div>

              {hasFilters && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="px-3.5 py-2 rounded-xl border border-blue-200 bg-blue-50/70 hover:bg-blue-100 text-[#3048D8] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer shrink-0 transition-colors"
                >
                  <SlidersHorizontal className="w-3.5 h-3.5" />
                  <span>Clear Filters</span>
                </button>
              )}
            </div>
          </div>

          {/* Status Filter Tabs */}
          <div className="flex items-center gap-2 flex-wrap pt-1">
            {STATUS_TABS.map((tab) => {
              const active = statusFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setStatusFilter(tab.id)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                    active
                      ? 'bg-[#3048D8] text-white shadow-xs'
                      : 'bg-[#F7F9FD] text-slate-600 border border-slate-200/80 hover:border-blue-200 hover:text-[#3048D8]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Loading / API Error / Empty / Applications List */}
        {isLoading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="bg-white rounded-2xl border border-slate-200/85 p-5 animate-pulse flex flex-col sm:flex-row gap-4"
              >
                <div className="w-full sm:w-24 h-24 rounded-xl bg-slate-200/70 shrink-0" />
                <div className="flex-1 space-y-2.5">
                  <div className="h-3 bg-slate-100 rounded w-1/3" />
                  <div className="h-4 bg-slate-200/80 rounded w-2/3" />
                  <div className="h-3 bg-slate-100 rounded w-1/2" />
                </div>
              </div>
            ))}
          </div>
        ) : apiError ? (
          <div className="bg-white rounded-2xl border border-rose-200 p-8 text-center space-y-3 max-w-lg mx-auto shadow-2xs">
            <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center mx-auto">
              <AlertCircle className="w-6 h-6" />
            </div>
            <h3 className="text-sm font-bold text-slate-900">Unable to load applications</h3>
            <p className="text-xs text-slate-600">{apiError}</p>
            <button
              type="button"
              onClick={handleRetryFetch}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#3048D8] hover:bg-blue-700 text-white text-xs font-semibold cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Retry</span>
            </button>
          </div>
        ) : myApplications.length === 0 ? (
          /* Compact Centered Empty State */
          <div className="bg-white rounded-2xl border border-slate-200/85 py-9 px-6 text-center max-w-lg mx-auto shadow-[0_2px_12px_rgba(15,23,42,0.03)] space-y-3.5">
            <div className="w-12 h-12 rounded-2xl bg-blue-50 border border-blue-100 text-[#3048D8] flex items-center justify-center mx-auto">
              <FileText className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <h3 className="text-base font-bold text-[#172044]">No Applications Yet</h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                You haven&apos;t submitted any project applications yet. Explore business opportunities and submit your first proposal.
              </p>
            </div>
            <div className="pt-1">
              <button
                type="button"
                onClick={() => navigate('/projects')}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#3048D8] hover:bg-blue-700 text-white text-xs sm:text-sm font-semibold shadow-sm transition-colors cursor-pointer"
              >
                <Compass className="w-4 h-4" />
                <span>Explore Projects</span>
              </button>
            </div>
          </div>
        ) : filteredApplications.length === 0 ? (
          /* No Search / Filter Results State */
          <div className="bg-white rounded-2xl border border-dashed border-slate-200/90 py-9 px-6 text-center max-w-lg mx-auto space-y-3">
            <div className="w-11 h-11 rounded-2xl bg-slate-100 text-slate-500 flex items-center justify-center mx-auto">
              <Search className="w-5 h-5" />
            </div>
            <h3 className="text-sm sm:text-base font-bold text-[#172044]">No matching applications</h3>
            <p className="text-xs text-slate-600">
              No applications matched your active search or status filters.
            </p>
            <button
              type="button"
              onClick={clearFilters}
              className="px-4 py-2 rounded-xl bg-blue-50 hover:bg-blue-100 text-[#3048D8] text-xs font-semibold cursor-pointer transition-colors"
            >
              Clear Filters
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredApplications.map((app) => {
              const proj = getProjectDetails(app.projectId);
              return (
                <article
                  key={app.id}
                  className="bg-white rounded-2xl border border-slate-200/85 hover:border-blue-300 p-5 shadow-[0_2px_10px_rgba(15,23,42,0.03)] hover:shadow-md transition-all flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div className="flex flex-col sm:flex-row sm:items-start gap-4 min-w-0 flex-1">
                    {/* Project Thumbnail */}
                    {proj?.imageUrl || proj?.businessLogo ? (
                      <img
                        src={proj.imageUrl || proj.businessLogo}
                        alt={app.projectTitle}
                        className="w-full sm:w-24 h-32 sm:h-24 rounded-xl object-cover shrink-0 border border-slate-100 bg-slate-100"
                      />
                    ) : (
                      <div className="w-full sm:w-24 h-24 rounded-xl bg-blue-50 border border-blue-100 text-[#3048D8] flex items-center justify-center shrink-0">
                        <FileText className="w-6 h-6" />
                      </div>
                    )}

                    <div className="space-y-2 min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap text-xs">
                        {proj?.category && (
                          <span className="px-2.5 py-0.5 rounded-full bg-blue-50 text-[#3048D8] border border-blue-100 font-semibold text-[11px]">
                            {proj.category}
                          </span>
                        )}
                        <span className="text-slate-500 inline-flex items-center gap-1">
                          <Calendar className="w-3 h-3 text-slate-400" />
                          Applied {new Date(app.appliedDate).toLocaleDateString()}
                        </span>
                        <span className="text-slate-300">&middot;</span>
                        <span className="font-semibold text-slate-700 inline-flex items-center gap-1">
                          {app.applicantType === 'team' ? (
                            <>
                              <Users className="w-3.5 h-3.5 text-[#3048D8]" />
                              <span>Team: {app.teamName}</span>
                            </>
                          ) : (
                            <>
                              <User className="w-3.5 h-3.5 text-slate-500" />
                              <span>Individual</span>
                            </>
                          )}
                        </span>
                      </div>

                      <Link
                        to={`/projects/${app.projectId}`}
                        className="text-base font-bold text-[#172044] hover:text-[#3048D8] transition-colors block truncate"
                      >
                        {app.projectTitle}
                      </Link>

                      <div className="flex items-center gap-2 text-xs text-slate-500 flex-wrap">
                        <Building className="w-3.5 h-3.5 text-slate-400" />
                        <span className="font-medium text-slate-700">{app.businessName}</span>
                        {app.estimatedTimeline && (
                          <>
                            <span className="text-slate-300">&middot;</span>
                            <span>Timeline: {app.estimatedTimeline}</span>
                          </>
                        )}
                      </div>

                      {app.proposalText && (
                        <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                          &ldquo;{app.proposalText}&rdquo;
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Status & Actions */}
                  <div className="flex md:flex-col items-center md:items-end justify-between gap-3 shrink-0 pt-3 md:pt-0 border-t md:border-t-0 border-slate-100">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-bold border ${getStatusBadgeStyle(
                        app.status
                      )}`}
                    >
                      {app.status}
                    </span>

                    {app.matchScore && (
                      <div className="text-[11px] text-slate-500 inline-flex items-center gap-1">
                        <Sparkles className="w-3 h-3 text-[#3048D8]" />
                        <span>
                          Match: <strong className="text-slate-800 tabular-nums">{app.matchScore}%</strong>
                        </span>
                      </div>
                    )}

                    <div className="flex items-center gap-2">
                      <Link
                        to={`/projects/${app.projectId}`}
                        className="px-3 py-1.5 text-xs font-semibold text-slate-700 hover:text-[#3048D8] bg-slate-100 hover:bg-blue-50 rounded-xl transition-colors inline-flex items-center gap-1"
                      >
                        <span>View Project</span>
                      </Link>
                      <button
                        type="button"
                        onClick={() => setSelectedApplication(app)}
                        className="px-3.5 py-1.5 text-xs font-semibold text-white bg-[#3048D8] hover:bg-blue-700 rounded-xl flex items-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>View Application</span>
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* Application Details Modal */}
        {selectedApplication && (
          <Modal
            isOpen={!!selectedApplication}
            onClose={() => setSelectedApplication(null)}
            title={selectedApplication.projectTitle}
            description={`Submitted to ${selectedApplication.businessName} on ${new Date(
              selectedApplication.appliedDate
            ).toLocaleDateString()}`}
          >
            <div className="space-y-4 text-xs">
              <div className="p-3.5 bg-[#F7F9FD] rounded-xl border border-slate-200 space-y-2">
                <div className="flex justify-between gap-2">
                  <span className="text-slate-500">Application Type:</span>
                  <span className="font-bold text-slate-900 capitalize">
                    {selectedApplication.applicantType === 'team'
                      ? `Team (${selectedApplication.teamName})`
                      : 'Individual'}
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-slate-500">Current Status:</span>
                  <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${getStatusBadgeStyle(selectedApplication.status)}`}>
                    {selectedApplication.status}
                  </span>
                </div>
                {selectedApplication.estimatedTimeline && (
                  <div className="flex justify-between gap-2">
                    <span className="text-slate-500">Proposed Timeline:</span>
                    <span className="font-semibold text-slate-800">
                      {selectedApplication.estimatedTimeline}
                    </span>
                  </div>
                )}
                {selectedApplication.availability && (
                  <div className="flex justify-between gap-2">
                    <span className="text-slate-500">Declared Availability:</span>
                    <span className="font-semibold text-slate-800">
                      {selectedApplication.availability}
                    </span>
                  </div>
                )}
                {selectedProject && (
                  <div className="flex justify-between gap-2">
                    <span className="text-slate-500">Project Compensation:</span>
                    <span className="font-bold text-slate-900">
                      {formatINR(selectedProject.budgetAmount)} ({selectedProject.arrangement})
                    </span>
                  </div>
                )}
              </div>

              <div>
                <span className="font-bold text-slate-900 block mb-1.5">Submitted Proposal</span>
                <div className="p-3.5 bg-white rounded-xl border border-slate-200 text-slate-700 leading-relaxed">
                  {selectedApplication.proposalText}
                </div>
              </div>

              {(selectedApplication.feedback ||
                selectedApplication.businessFeedback ||
                selectedApplication.reviewNotes) && (
                <div>
                  <span className="font-bold text-slate-900 block mb-1.5">Business Feedback</span>
                  <div className="p-3.5 bg-blue-50/60 rounded-xl border border-blue-200 text-slate-700 leading-relaxed">
                    {selectedApplication.feedback ||
                      selectedApplication.businessFeedback ||
                      selectedApplication.reviewNotes}
                  </div>
                </div>
              )}

              {selectedApplication.highlightedPortfolioProject && (
                <div>
                  <span className="font-bold text-slate-900 block mb-1.5">
                    Highlighted Portfolio Project
                  </span>
                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-slate-700">
                    {selectedApplication.highlightedPortfolioProject}
                  </div>
                </div>
              )}

              {Array.isArray(selectedApplication.statusHistory) &&
                selectedApplication.statusHistory.length > 0 && (
                  <div className="space-y-2">
                    <span className="font-bold text-slate-900 block">Status Timeline</span>
                    <div className="space-y-2 border-l-2 border-blue-200 pl-3.5">
                      {selectedApplication.statusHistory.map((ev, i) => (
                        <div key={i} className="text-xs">
                          <div className="font-semibold text-slate-900">{ev.status || ev.label}</div>
                          {ev.date && (
                            <div className="text-[11px] text-slate-500">
                              {new Date(ev.date).toLocaleDateString()}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

              {selectedApplication.matchReasons && selectedApplication.matchReasons.length > 0 && (
                <div className="space-y-1.5 pt-1">
                  <span className="font-bold text-slate-900 block">Rule-Based Match Factors</span>
                  <ul className="list-disc list-inside text-slate-600 space-y-1">
                    {selectedApplication.matchReasons.map((r, i) => (
                      <li key={i}>{r}</li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-2">
                <Link
                  to={`/projects/${selectedApplication.projectId}`}
                  onClick={() => setSelectedApplication(null)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#3048D8] hover:bg-blue-700 text-white font-semibold rounded-xl transition-colors"
                >
                  <span>View Full Project</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </Link>
                <button
                  type="button"
                  onClick={() => setSelectedApplication(null)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-xl cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          </Modal>
        )}
      </motion.div>
    </MotionConfig>
  );
};
