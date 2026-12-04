import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { motion, MotionConfig } from 'motion/react';
import { useApp, normalizeProject } from '../../context/AppContext';
import { api } from '../../services/api';
import { formatINR } from '../../utils/matching';
import {
  ArrowLeft,
  Building,
  MapPin,
  CheckCircle2,
  Bookmark,
  BookmarkCheck,
  Clock,
  Users,
  User,
  Calendar,
  ChevronRight,
  AlertCircle,
  Globe,
  Mail,
  Sparkles,
} from 'lucide-react';
import { ApplicationModal } from '../../components/project/ApplicationModal';
import { Avatar } from '../../components/ui/Avatar';

export const ProjectDetailPage = () => {
  const { projectId } = useParams();
  const navigate = useNavigate();
  const {
    projects,
    businesses,
    savedProjectIds,
    toggleSaveProject,
    applications,
    currentUser,
    currentBusiness,
    currentStudent,
    addToast,
  } = useApp();

  const [isApplyModalOpen, setIsApplyModalOpen] = useState(false);
  const [fetchedProject, setFetchedProject] = useState(null);
  const [accessDeniedError, setAccessDeniedError] = useState('');

  const stateProject = projects.find((p) => p.id === projectId || p._id === projectId);
  const project = fetchedProject || stateProject;

  useEffect(() => {
    let active = true;
    setAccessDeniedError('');
    setFetchedProject(null);

    if (projectId && /^[0-9a-fA-F]{24}$/.test(projectId)) {
      api.projects
        .getById(projectId)
        .then((res) => {
          if (active && res?.data?.project) {
            setFetchedProject(normalizeProject(res.data.project));
          }
        })
        .catch((err) => {
          if (active && err?.status === 403) {
            setAccessDeniedError(
              err.message || 'Access denied. Businesses can only view or manage their own projects.'
            );
          }
        });
    }
    return () => {
      active = false;
    };
  }, [projectId, currentUser?.id, currentUser?.role]);

  const business = project
    ? businesses.find(
        (b) =>
          b.id === project.businessId ||
          b._id === project.businessId ||
          b.userId === project.businessUser
      )
    : null;

  const isStudentWorkspace = currentUser?.role === 'student';

  if (accessDeniedError) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-4">
        <div className="bg-white rounded-2xl border border-rose-200 p-10 shadow-2xs space-y-4">
          <h2 className="text-xl font-bold text-[#172044]">Access Restricted</h2>
          <p className="text-xs sm:text-sm text-rose-700">{accessDeniedError}</p>
          <Link
            to="/business/projects"
            className="inline-flex items-center gap-1.5 px-5 py-2.5 bg-[#3048D8] hover:bg-blue-700 text-white text-xs font-semibold rounded-xl transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to My Projects</span>
          </Link>
        </div>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-4">
        <div className="bg-white rounded-2xl border border-slate-200/85 p-10 shadow-2xs space-y-4">
          <h2 className="text-xl font-bold text-[#172044]">Project Not Found</h2>
          <p className="text-xs sm:text-sm text-slate-500">
            The project listing you requested does not exist or has ended.
          </p>
          <Link
            to="/projects"
            className="inline-flex items-center gap-1.5 px-5 py-2.5 bg-[#3048D8] hover:bg-blue-700 text-white text-xs font-semibold rounded-xl transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Explore Projects</span>
          </Link>
        </div>
      </div>
    );
  }

  const isSaved = savedProjectIds.includes(project.id);
  const userApplication = applications.find(
    (a) =>
      a.projectId === project.id &&
      (a.studentId === currentStudent?.id ||
        a.teamMembers?.some((m) => m.studentId === currentStudent?.id))
  );

  const isDeadlinePassed = project.applicationDeadline
    ? new Date(project.applicationDeadline).getTime() < Date.now()
    : false;
  const isClosed = (project.status && project.status !== 'Open') || isDeadlinePassed;

  const handleOpenApply = () => {
    if (isClosed) return;
    if (!currentUser) {
      addToast('Sign In Required', 'Please sign in as a student to apply to this project.', 'info');
      navigate('/login');
      return;
    }
    if (currentUser.role !== 'student') {
      addToast('Role Restriction', 'Only students can apply to project briefs.', 'warning');
      return;
    }
    setIsApplyModalOpen(true);
  };

  return (
    <MotionConfig reducedMotion="user">
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
        className={
          isStudentWorkspace
            ? 'space-y-6'
            : 'max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6'
        }
      >
        {/* Breadcrumb & Top Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-slate-500 flex-wrap">
            <Link to="/" className="hover:text-[#3048D8] transition-colors font-medium">
              Home
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
            <Link to="/projects" className="hover:text-[#3048D8] transition-colors font-medium">
              Explore Projects
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
            <span className="font-semibold text-[#172044]">Project Details</span>
          </nav>

          <div className="flex items-center gap-2.5 self-start sm:self-auto">
            <Link
              to="/projects"
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-white border border-slate-200 hover:border-[#3048D8] text-xs font-semibold text-slate-700 hover:text-[#3048D8] transition-colors shadow-2xs"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to All Projects</span>
            </Link>

            <button
              type="button"
              onClick={() => toggleSaveProject(project.id)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl border text-xs font-semibold cursor-pointer transition-colors shadow-2xs ${
                isSaved
                  ? 'bg-blue-50 border-blue-200 text-[#3048D8]'
                  : 'bg-white border-slate-200 text-slate-700 hover:border-[#3048D8] hover:text-[#3048D8]'
              }`}
            >
              {isSaved ? (
                <BookmarkCheck className="w-4 h-4 text-[#3048D8]" />
              ) : (
                <Bookmark className="w-4 h-4" />
              )}
              <span>{isSaved ? 'Saved' : 'Save'}</span>
            </button>
          </div>
        </div>

        {/* Main 2-Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column – Main Project Information */}
          <div className="lg:col-span-8 space-y-6">
            <div className="bg-white rounded-2xl border border-slate-200/85 shadow-[0_2px_12px_rgba(15,23,42,0.03)] overflow-hidden">
              {project.imageUrl && (
                <div className="h-52 sm:h-64 w-full overflow-hidden relative bg-slate-900">
                  <img
                    src={project.imageUrl}
                    alt={project.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/65 via-transparent to-transparent" />
                  <span className="absolute bottom-4 left-5 bg-white/95 backdrop-blur-md px-3 py-1 rounded-full text-xs font-bold text-[#172044] shadow-sm">
                    {project.category}
                  </span>
                </div>
              )}

              <div className="p-6 sm:p-8 space-y-6">
                {/* Project Header */}
                <div className="space-y-3">
                  <div className="flex items-center gap-2.5 flex-wrap text-xs text-slate-500">
                    <span className="px-2.5 py-0.5 rounded-full bg-blue-50 text-[#3048D8] border border-blue-100 font-bold">
                      {project.category}
                    </span>
                    {project.createdAt && (
                      <>
                        <span>&middot;</span>
                        <span>Posted {new Date(project.createdAt).toLocaleDateString()}</span>
                      </>
                    )}
                    {typeof project.applicantCount === 'number' && (
                      <>
                        <span>&middot;</span>
                        <span>{project.applicantCount} Total Applicant(s)</span>
                      </>
                    )}
                  </div>

                  <h1 className="text-2xl sm:text-3xl font-extrabold text-[#172044] tracking-tight leading-tight">
                    {project.title}
                  </h1>

                  <div className="flex items-center gap-3 flex-wrap text-xs sm:text-sm text-slate-600">
                    <span className="inline-flex items-center gap-1.5 font-semibold text-slate-800">
                      <Building className="w-4 h-4 text-[#3048D8]" />
                      {project.businessName}
                    </span>
                    {project.businessLocation && (
                      <>
                        <span className="text-slate-300">&middot;</span>
                        <span className="inline-flex items-center gap-1 text-slate-500">
                          <MapPin className="w-3.5 h-3.5 text-slate-400" />
                          {project.businessLocation}
                        </span>
                      </>
                    )}
                  </div>
                </div>

                {/* Background & Business Goal */}
                {project.problemGoal && (
                  <div className="border-t border-slate-100 pt-5 space-y-2.5">
                    <h2 className="text-sm sm:text-base font-bold text-[#172044]">
                      Background &amp; Business Goal
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                      {project.problemGoal}
                    </p>
                  </div>
                )}

                {/* Expected Results */}
                {project.expectedResult && (
                  <div className="border-t border-slate-100 pt-5 space-y-2.5">
                    <h2 className="text-sm sm:text-base font-bold text-[#172044]">
                      Expected Results
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                      {project.expectedResult}
                    </p>
                  </div>
                )}

                {/* Key Deliverables */}
                {(project.deliverables || []).length > 0 && (
                  <div className="border-t border-slate-100 pt-5 space-y-3">
                    <h2 className="text-sm sm:text-base font-bold text-[#172044]">
                      Key Deliverables
                    </h2>
                    <ul className="space-y-2.5 text-xs sm:text-sm text-slate-600">
                      {project.deliverables.map((item, idx) => (
                        <li key={idx} className="flex items-start gap-2.5">
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Required Skills & Capabilities */}
                {(project.requiredSkills || []).length > 0 && (
                  <div className="border-t border-slate-100 pt-5 space-y-3">
                    <h2 className="text-sm sm:text-base font-bold text-[#172044]">
                      Required Skills &amp; Capabilities
                    </h2>
                    <div className="flex flex-wrap gap-2">
                      {project.requiredSkills.map((skill) => (
                        <span
                          key={skill}
                          className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-blue-50/70 text-[#172044] text-xs font-semibold border border-blue-100"
                        >
                          <Sparkles className="w-3 h-3 text-[#3048D8]" />
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Eligibility & Team Requirements */}
                <div className="border-t border-slate-100 pt-5 space-y-3">
                  <h2 className="text-sm sm:text-base font-bold text-[#172044]">
                    Eligibility &amp; Team Requirements
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div className="p-3.5 rounded-xl bg-[#F7F9FD] border border-slate-200/80 flex items-center gap-2.5">
                      <User className="w-4 h-4 text-[#3048D8] shrink-0" />
                      <div>
                        <div className="font-bold text-slate-900">Individual Applications</div>
                        <div className="text-slate-500 mt-0.5">Open to solo student contributors</div>
                      </div>
                    </div>
                    <div className="p-3.5 rounded-xl bg-[#F7F9FD] border border-slate-200/80 flex items-center gap-2.5">
                      <Users className="w-4 h-4 text-indigo-600 shrink-0" />
                      <div>
                        <div className="font-bold text-slate-900">Team Applications</div>
                        <div className="text-slate-500 mt-0.5">
                          {project.teamSize
                            ? `Recommended squad size: ${project.teamSize}`
                            : 'Open to formed student squads'}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* How to Apply */}
                <div className="p-5 rounded-2xl bg-gradient-to-br from-blue-50/80 via-indigo-50/50 to-white border border-blue-100 space-y-2.5">
                  <h3 className="text-sm font-bold text-[#172044]">How to Apply</h3>
                  <ol className="space-y-1.5 text-xs sm:text-[13px] text-slate-600 list-decimal list-inside leading-relaxed">
                    <li>Submit a concise proposal explaining how you or your squad will deliver the project.</li>
                    <li>Highlight at least one relevant college or personal portfolio project.</li>
                    <li>The business reviews transparent match scores and reaches out via InternBridge.</li>
                  </ol>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column – Compensation & Business Info */}
          <div className="lg:col-span-4 space-y-6">
            {/* Compensation & Action Card */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200/85 shadow-[0_2px_12px_rgba(15,23,42,0.03)] space-y-5">
              <div>
                <div className="text-xs font-semibold text-slate-500">Proposed Compensation</div>
                <div className="text-2xl sm:text-3xl font-extrabold text-[#172044] tabular-nums mt-1">
                  {formatINR(project.budgetAmount)}
                </div>
                {project.compensationType && (
                  <div className="text-xs text-slate-500 mt-1">{project.compensationType}</div>
                )}
              </div>

              <div className="border-t border-slate-100 pt-4 space-y-3 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-slate-500 inline-flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-slate-400" />
                    Duration
                  </span>
                  <span className="font-bold text-slate-900">{project.durationWeeks} weeks</span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-slate-500 inline-flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-slate-400" />
                    Arrangement
                  </span>
                  <span className="font-bold text-slate-900">{project.arrangement}</span>
                </div>
                {project.applicationDeadline && (
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-slate-500 inline-flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-slate-400" />
                      Deadline
                    </span>
                    <span className="font-bold text-slate-900">{project.applicationDeadline}</span>
                  </div>
                )}
                <div className="flex items-center justify-between gap-2">
                  <span className="text-slate-500">Project Status</span>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                      isClosed
                        ? 'bg-slate-100 text-slate-600 border-slate-200'
                        : 'bg-emerald-50 text-emerald-700 border-emerald-200/80'
                    }`}
                  >
                    {isDeadlinePassed && project.status === 'Open' ? 'Expired' : project.status}
                  </span>
                </div>
              </div>

              {/* Action Controls */}
              {currentUser?.role === 'business' ? (
                project.businessId === currentBusiness?.id ||
                project.businessId === currentBusiness?._id ||
                project.businessId === currentUser.id ||
                project.businessUser === currentUser.id ? (
                  <div className="space-y-2.5">
                    <Link
                      to={`/business/projects/${project.id}/applicants`}
                      className="w-full py-3 bg-teal-700 hover:bg-teal-800 text-white text-xs font-bold rounded-xl transition-all shadow-xs flex items-center justify-center gap-2"
                    >
                      <Users className="w-4 h-4" />
                      <span>Review Applicants ({project.applicantCount})</span>
                    </Link>
                    <Link
                      to="/business/projects"
                      className="w-full py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold rounded-xl transition-all flex items-center justify-center"
                    >
                      Manage All My Projects
                    </Link>
                  </div>
                ) : (
                  <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                    <div className="text-xs font-bold text-slate-800">Business Preview Mode</div>
                    <p className="text-[11px] text-slate-500 leading-relaxed">
                      You are viewing another organization&apos;s posted brief.
                    </p>
                    <Link
                      to="/business/projects/new"
                      className="block text-center py-2 bg-teal-700 hover:bg-teal-800 text-white text-xs font-bold rounded-lg transition-colors"
                    >
                      + Post Your Own Project
                    </Link>
                  </div>
                )
              ) : currentUser?.role === 'admin' ? (
                <div className="p-3.5 bg-amber-50 border border-amber-200 rounded-xl space-y-2">
                  <div className="text-xs font-bold text-amber-900">Admin Platform Mode</div>
                  <p className="text-[11px] text-amber-800 leading-relaxed">
                    Brief ID: {project.id}. Status: {project.status}.
                  </p>
                  <Link
                    to="/admin/dashboard"
                    className="block text-center py-2 bg-amber-800 hover:bg-amber-900 text-white text-xs font-bold rounded-lg transition-colors"
                  >
                    Return to Admin Console
                  </Link>
                </div>
              ) : userApplication ? (
                <div className="p-4 bg-blue-50/80 border border-blue-200 rounded-xl text-center space-y-1.5">
                  <div className="text-xs font-bold text-[#172044]">Application Submitted</div>
                  <div className="text-xs text-[#3048D8]">
                    Current Status: <strong>{userApplication.status}</strong>
                  </div>
                  <Link
                    to="/student/applications"
                    className="text-xs font-semibold text-[#3048D8] underline block pt-1"
                  >
                    View in My Applications &rarr;
                  </Link>
                </div>
              ) : isClosed ? (
                <div className="space-y-3">
                  <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 flex items-start gap-2 text-xs text-amber-900">
                    <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                    <span>
                      {isDeadlinePassed
                        ? 'The application deadline for this project has passed.'
                        : `This project is currently ${project.status} and is no longer accepting applications.`}
                    </span>
                  </div>
                  <button
                    type="button"
                    disabled
                    className="w-full py-3 bg-slate-200 text-slate-500 text-xs font-bold rounded-xl cursor-not-allowed"
                  >
                    Applications Closed
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={handleOpenApply}
                  className="w-full py-3 bg-gradient-to-r from-[#3048D8] to-indigo-600 hover:from-blue-700 hover:to-indigo-600 text-white text-sm font-bold rounded-xl transition-all shadow-md shadow-blue-600/20 hover:shadow-lg cursor-pointer"
                >
                  {currentUser ? 'Apply to Project' : 'Sign In to Apply'}
                </button>
              )}
            </div>

            {/* About the Business Card */}
            {business && (
              <div className="bg-white p-6 rounded-2xl border border-slate-200/85 shadow-[0_2px_12px_rgba(15,23,42,0.03)] space-y-4">
                <div className="text-xs font-bold text-[#172044] uppercase tracking-wider">
                  About the Business
                </div>

                <div className="flex items-center gap-3">
                  <Avatar
                    src={business.logo}
                    name={business.name}
                    size="md"
                    rounded="rounded-xl"
                  />
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-slate-900 truncate">{business.name}</div>
                    {business.businessType && (
                      <div className="text-xs text-[#3048D8] font-medium truncate">
                        {business.businessType}
                      </div>
                    )}
                    {business.location && (
                      <div className="text-[11px] text-slate-500 truncate">{business.location}</div>
                    )}
                  </div>
                </div>

                {business.description && (
                  <p className="text-xs text-slate-600 leading-relaxed">{business.description}</p>
                )}

                {(business.contactPerson || business.contactEmail || business.websiteUrl) && (
                  <div className="border-t border-slate-100 pt-3.5 space-y-1.5 text-xs text-slate-600">
                    {business.contactPerson && (
                      <div>
                        Contact: <strong className="text-slate-800">{business.contactPerson}</strong>
                      </div>
                    )}
                    {business.contactEmail && (
                      <div className="flex items-center gap-1.5 text-slate-500 truncate">
                        <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span className="truncate">{business.contactEmail}</span>
                      </div>
                    )}
                    {business.websiteUrl && (
                      <a
                        href={business.websiteUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 text-[#3048D8] hover:underline font-medium"
                      >
                        <Globe className="w-3.5 h-3.5 shrink-0" />
                        <span>Visit Website</span>
                      </a>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Application Flow Modal */}
        {isApplyModalOpen && (
          <ApplicationModal
            project={project}
            isOpen={isApplyModalOpen}
            onClose={() => setIsApplyModalOpen(false)}
          />
        )}
      </motion.div>
    </MotionConfig>
  );
};
