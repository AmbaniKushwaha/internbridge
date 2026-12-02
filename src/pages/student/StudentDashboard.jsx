import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, MotionConfig, useReducedMotion } from 'motion/react';
import { useApp } from '../../context/AppContext';
import {
  Compass,
  FileText,
  FolderKanban,
  CheckCircle2,
  Award,
  ArrowRight,
  Code2,
  Cpu,
  Layers,
  Rocket,
  Trophy,
  Clock,
  Users,
} from 'lucide-react';
import heroStudentsImg from '../../assets/images/hero-students-collaboration.png';

const getStatusBadgeClasses = (status) => {
  switch (status) {
    case 'Selected':
      return 'bg-emerald-50 text-emerald-700 border-emerald-200/80';
    case 'Shortlisted':
      return 'bg-blue-50 text-[#3048D8] border-blue-200/80';
    case 'Rejected':
      return 'bg-rose-50 text-rose-700 border-rose-200/80';
    default:
      return 'bg-amber-50 text-amber-800 border-amber-200/80';
  }
};

export const StudentDashboard = () => {
  const { currentUser, currentStudent, projects, applications, teams, students } = useApp();
  const navigate = useNavigate();
  const shouldReduceMotion = useReducedMotion();

  const student = currentStudent || students[0];

  if (!student) {
    return (
      <div className="p-8 text-center bg-white rounded-2xl border border-slate-200 shadow-xs space-y-2">
        <div className="text-sm font-bold text-slate-900">Loading your student workspace...</div>
        <p className="text-xs text-slate-500">
          Your profile data is temporarily unavailable. Please refresh or check back in a moment.
        </p>
      </div>
    );
  }

  const displayName = currentUser?.name || student.name || 'Student';
  const firstName = displayName.split(' ')[0];

  // Teams student belongs to
  const myTeams = teams.filter(
    (t) =>
      t.leaderId === student?.id ||
      t.leaderId === student?._id ||
      (t.members || []).some(
        (m) =>
          m.studentId === student?.id ||
          m.studentId === student?._id ||
          m.studentId === student?.userId
      )
  );

  // Applications submitted by this student or student's teams
  const myApplications = applications.filter((a) => {
    if (a.studentId === student?.id || a.studentId === student?._id || a.studentId === student?.userId) return true;
    if (currentUser && (a.studentId === currentUser.id || a.studentId === currentUser._id)) return true;
    if (a.teamMembers?.some((m) => m.studentId === student?.id || m.studentId === student?._id)) return true;
    if (a.teamId && myTeams.some((t) => t.id === a.teamId || t._id === a.teamId)) return true;
    return false;
  });

  const activeProjects = myApplications.filter((a) => a.status === 'Selected');
  const acceptedCount = activeProjects.length;
  const completedCount = Number(student.completedProjectsCount) || 0;

  // Recommended projects based on student's self-reported skills
  const selfReportedSkills = student.selfReportedSkills || [];
  const studentSkillSet = new Set(selfReportedSkills.map((s) => s.toLowerCase()));
  const recommendedProjects = projects
    .filter((p) => p.status === 'Open')
    .map((p) => {
      const reqSkills = p.requiredSkills || [];
      const matchCount = reqSkills.filter(
        (rs) =>
          studentSkillSet.has(rs.toLowerCase()) ||
          Array.from(studentSkillSet).some(
            (ss) => ss.includes(rs.toLowerCase()) || rs.toLowerCase().includes(ss)
          )
      ).length;
      const fitScore = Math.min(98, Math.max(65, Math.round((matchCount / Math.max(1, reqSkills.length)) * 100)));
      return { project: p, fitScore };
    })
    .sort((a, b) => b.fitScore - a.fitScore)
    .slice(0, 3);

  const statCards = [
    {
      title: 'Total Applications',
      value: myApplications.length,
      icon: FileText,
      iconBg: 'bg-blue-500 text-white',
      cardBg: 'bg-gradient-to-br from-white to-blue-50/70 border-blue-100/90',
    },
    {
      title: 'Active Projects',
      value: activeProjects.length,
      icon: FolderKanban,
      iconBg: 'bg-indigo-500 text-white',
      cardBg: 'bg-gradient-to-br from-white to-indigo-50/70 border-indigo-100/90',
    },
    {
      title: 'Accepted Applications',
      value: acceptedCount,
      icon: CheckCircle2,
      iconBg: 'bg-emerald-500 text-white',
      cardBg: 'bg-gradient-to-br from-white to-emerald-50/70 border-emerald-100/90',
    },
    {
      title: 'Completed Projects',
      value: completedCount,
      icon: Award,
      iconBg: 'bg-amber-500 text-white',
      cardBg: 'bg-gradient-to-br from-white to-amber-50/70 border-amber-100/90',
    },
  ];

  const getProjectObj = (projectId) =>
    projects.find((p) => p.id === projectId || p._id === projectId);

  return (
    <MotionConfig reducedMotion="user">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="space-y-5"
      >
        {/* Welcome Banner */}
        <div className="relative rounded-2xl bg-gradient-to-r from-[#3048D8] via-blue-600 to-indigo-500 text-white p-5 sm:p-6 lg:p-7 shadow-[0_14px_36px_-12px_rgba(48,72,216,0.35)] overflow-hidden">
          <div
            aria-hidden="true"
            className="absolute -top-20 -right-16 w-72 h-72 rounded-full bg-white/10 blur-3xl pointer-events-none"
          />

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-7 space-y-3">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 border border-white/20 text-[11px] font-semibold text-blue-50">
                <span>Student Dashboard</span>
              </div>

              <h1 className="text-2xl sm:text-[1.75rem] lg:text-[2rem] font-extrabold tracking-tight leading-tight">
                Welcome back, {firstName}!
              </h1>

              {(student.course || student.college) && (
                <div className="text-xs sm:text-[13px] font-medium text-blue-100/90">
                  {student.course}
                  {student.course && student.college ? ' · ' : ''}
                  {student.college}
                </div>
              )}

              <p className="text-sm sm:text-[15px] text-blue-100/95 max-w-xl leading-relaxed">
                Explore real-world business projects, collaborate with talented student squads, and build verified portfolio experience.
              </p>

              <div className="pt-1">
                <button
                  type="button"
                  onClick={() => navigate('/projects')}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white hover:bg-blue-50 text-[#172044] text-xs sm:text-sm font-bold shadow-md transition-all cursor-pointer hover:-translate-y-0.5"
                >
                  <Compass className="w-4 h-4 text-[#3048D8]" />
                  <span>Explore Projects</span>
                  <ArrowRight className="w-4 h-4 text-[#3048D8]" />
                </button>
              </div>
            </div>

            {/* Right Illustration + Floating Tech Badges */}
            <div className="lg:col-span-5 relative flex items-center justify-center lg:justify-end">
              <div className="relative w-full max-w-[300px] sm:max-w-[340px]">
                <div className="rounded-2xl overflow-hidden bg-white/95 p-1.5 shadow-xl ring-1 ring-white/30">
                  <div className="aspect-[16/9] rounded-xl overflow-hidden bg-white">
                    <img
                      src={heroStudentsImg}
                      alt="Students collaborating on a laptop"
                      className="w-full h-full object-cover object-[50%_28%]"
                    />
                  </div>
                </div>

                {/* Floating Tech Elements */}
                <motion.div
                  animate={!shouldReduceMotion ? { y: [-4, 4, -4] } : undefined}
                  transition={{ duration: 4.2, repeat: Infinity, ease: 'easeInOut' }}
                  className="hidden sm:flex absolute -top-3 -left-3 w-9 h-9 rounded-xl bg-white text-[#3048D8] shadow-lg items-center justify-center"
                >
                  <Code2 className="w-4 h-4" />
                </motion.div>
                <motion.div
                  animate={!shouldReduceMotion ? { y: [4, -4, 4] } : undefined}
                  transition={{ duration: 4.8, repeat: Infinity, ease: 'easeInOut' }}
                  className="hidden sm:flex absolute -bottom-3 -left-2 w-9 h-9 rounded-xl bg-indigo-900/90 border border-white/25 text-sky-200 shadow-lg items-center justify-center"
                >
                  <Cpu className="w-4 h-4" />
                </motion.div>
                <motion.div
                  animate={!shouldReduceMotion ? { y: [-3, 5, -3] } : undefined}
                  transition={{ duration: 5.1, repeat: Infinity, ease: 'easeInOut' }}
                  className="hidden sm:flex absolute -top-3 -right-2 w-9 h-9 rounded-xl bg-sky-300 text-[#172044] shadow-lg items-center justify-center"
                >
                  <Layers className="w-4 h-4" />
                </motion.div>
              </div>
            </div>
          </div>
        </div>

        {/* 4 Statistics Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {statCards.map((stat) => {
            const Icon = stat.icon;
            return (
              <div
                key={stat.title}
                className={`rounded-2xl border p-4 sm:p-5 shadow-[0_2px_10px_rgba(15,23,42,0.03)] flex items-center gap-3.5 transition-all hover:shadow-md ${stat.cardBg}`}
              >
                <div className={`w-11 h-11 rounded-full flex items-center justify-center shrink-0 shadow-sm ${stat.iconBg}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <div className="text-2xl font-extrabold text-slate-900 tabular-nums leading-tight">
                    {stat.value}
                  </div>
                  <div className="text-xs sm:text-[13px] font-medium text-slate-600 truncate mt-0.5">
                    {stat.title}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Main 2-Column Dashboard Grid: Left (Recommended + Recent Applications), Right (Active Projects + Opportunity CTA) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left Column */}
          <div className="lg:col-span-7 space-y-5">
            {/* Recommended Projects */}
            <div className="bg-white rounded-2xl border border-slate-200/85 p-5 shadow-[0_2px_10px_rgba(15,23,42,0.03)] space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight">
                  Recommended Projects
                </h2>
                <Link
                  to="/projects"
                  className="text-xs sm:text-[13px] font-semibold text-[#3048D8] hover:underline inline-flex items-center gap-1"
                >
                  <span>View All</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              {recommendedProjects.length === 0 ? (
                <div className="py-6 text-center text-sm text-slate-500">
                  No open projects available right now.
                </div>
              ) : (
                <div className="space-y-3">
                  {recommendedProjects.map(({ project }) => (
                    <div
                      key={project.id}
                      className="p-3.5 sm:p-4 rounded-2xl border border-slate-200/85 hover:border-blue-300 hover:shadow-sm transition-all flex flex-col sm:flex-row gap-3.5 sm:gap-4 bg-white"
                    >
                      <img
                        src={project.imageUrl || project.businessLogo}
                        alt={project.title}
                        className="w-full sm:w-28 h-36 sm:h-28 rounded-xl object-cover shrink-0 border border-slate-100 bg-slate-100"
                      />

                      <div className="flex-1 min-w-0 flex flex-col justify-between gap-2.5">
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <Link
                              to={`/projects/${project.id}`}
                              className="text-sm sm:text-[15px] font-bold text-slate-900 hover:text-[#3048D8] line-clamp-1 transition-colors"
                            >
                              {project.title}
                            </Link>
                            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200/80 shrink-0">
                              {project.status || 'Open'}
                            </span>
                          </div>
                          <p className="text-xs sm:text-[13px] text-slate-600 line-clamp-2 mt-1 leading-relaxed">
                            {project.shortDescription}
                          </p>
                        </div>

                        <div className="flex items-center justify-between gap-3 flex-wrap pt-1">
                          <div className="flex flex-wrap gap-1.5">
                            {(project.requiredSkills || []).slice(0, 3).map((skill) => (
                              <span
                                key={skill}
                                className="px-2.5 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[11px] font-medium"
                              >
                                {skill}
                              </span>
                            ))}
                          </div>

                          <button
                            type="button"
                            onClick={() => navigate(`/projects/${project.id}`)}
                            className="px-4 py-1.5 rounded-xl bg-[#3048D8] hover:bg-blue-700 text-white text-xs font-semibold transition-colors cursor-pointer shrink-0 shadow-2xs"
                          >
                            Apply Now
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Recent Applications */}
            <div className="bg-white rounded-2xl border border-slate-200/85 p-5 shadow-[0_2px_10px_rgba(15,23,42,0.03)] space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight">
                  Recent Applications
                </h2>
                <Link
                  to="/student/applications"
                  className="text-xs sm:text-[13px] font-semibold text-[#3048D8] hover:underline inline-flex items-center gap-1"
                >
                  <span>View All</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              {myApplications.length === 0 ? (
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-5 rounded-2xl bg-[#F7F9FD] border border-dashed border-slate-200/90 text-center sm:text-left">
                  <div className="flex flex-col sm:flex-row items-center gap-3.5">
                    <div className="w-11 h-11 rounded-2xl bg-blue-50 border border-blue-100 text-[#3048D8] flex items-center justify-center shrink-0">
                      <FileText className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="text-sm font-bold text-slate-900">
                        No applications submitted yet
                      </div>
                      <p className="text-xs text-slate-600 mt-0.5 max-w-md">
                        Apply to open business briefs solo or with your squad to track live review updates here.
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => navigate('/projects')}
                    className="px-4 py-2 rounded-xl bg-[#3048D8] hover:bg-blue-700 text-white text-xs font-semibold shrink-0 cursor-pointer transition-colors shadow-2xs"
                  >
                    Browse Projects
                  </button>
                </div>
              ) : (
                <div className="divide-y divide-slate-100">
                  {myApplications.slice(0, 4).map((app) => {
                    const proj = getProjectObj(app.projectId);
                    return (
                      <Link
                        key={app.id}
                        to="/student/applications"
                        className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-3 group"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <img
                            src={proj?.imageUrl || proj?.businessLogo || student.avatar}
                            alt={app.projectTitle}
                            className="w-11 h-11 rounded-xl object-cover shrink-0 border border-slate-200 bg-slate-100"
                          />
                          <div className="min-w-0">
                            <div className="text-sm font-bold text-slate-900 group-hover:text-[#3048D8] truncate transition-colors">
                              {app.projectTitle}
                            </div>
                            <div className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                              <Clock className="w-3.5 h-3.5 text-slate-400" />
                              <span>Applied {new Date(app.appliedDate).toLocaleDateString()}</span>
                            </div>
                          </div>
                        </div>

                        <span
                          className={`px-3 py-1 rounded-full text-xs font-bold border shrink-0 ${getStatusBadgeClasses(
                            app.status
                          )}`}
                        >
                          {app.status}
                        </span>
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Right Column */}
          <div className="lg:col-span-5 space-y-5">
            {/* My Active Projects */}
            <div className="bg-white rounded-2xl border border-slate-200/85 p-5 shadow-[0_2px_10px_rgba(15,23,42,0.03)] space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight">
                  My Active Projects
                </h2>
                <Link
                  to="/student/applications"
                  className="text-xs sm:text-[13px] font-semibold text-[#3048D8] hover:underline"
                >
                  Manage
                </Link>
              </div>

              {activeProjects.length === 0 ? (
                <div className="flex flex-col items-center justify-center text-center p-5 rounded-2xl bg-[#F7F9FD] border border-dashed border-slate-200/90 space-y-3">
                  <div className="w-11 h-11 rounded-2xl bg-blue-50 border border-blue-100 text-[#3048D8] flex items-center justify-center">
                    <FolderKanban className="w-5 h-5" />
                  </div>
                  <div className="space-y-1">
                    <div className="text-sm font-bold text-slate-900">No active projects yet</div>
                    <p className="text-xs text-slate-600 max-w-xs leading-relaxed">
                      Accepted individual or squad proposals will appear here with milestone progress.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigate('/projects')}
                    className="px-4 py-2 rounded-xl bg-white border border-blue-200 hover:border-[#3048D8] text-[#3048D8] text-xs font-semibold cursor-pointer transition-colors shadow-2xs"
                  >
                    Browse Open Projects
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  {activeProjects.slice(0, 3).map((app) => {
                    const proj = getProjectObj(app.projectId);
                    const progressPct = proj?.status === 'Completed' ? 100 : 45;

                    return (
                      <div
                        key={app.id}
                        className="p-4 rounded-2xl border border-slate-200/85 bg-[#F7F9FD]/70 space-y-3"
                      >
                        <div className="flex items-start gap-3">
                          <img
                            src={proj?.imageUrl || proj?.businessLogo || app.teamAvatar || student.avatar}
                            alt={app.projectTitle}
                            className="w-12 h-12 rounded-xl object-cover shrink-0 border border-slate-200 bg-white"
                          />
                          <div className="min-w-0 flex-1">
                            <div className="flex items-start justify-between gap-2">
                              <div className="text-sm font-bold text-slate-900 truncate">
                                {app.projectTitle}
                              </div>
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-[#3048D8] border border-blue-200/80 shrink-0">
                                Active
                              </span>
                            </div>
                            <div className="text-xs text-slate-600 flex items-center gap-1 mt-0.5">
                              <Users className="w-3.5 h-3.5 text-slate-400" />
                              <span>
                                {app.applicantType === 'team'
                                  ? `Squad: ${app.teamName}`
                                  : 'Individual Contributor'}
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="space-y-1">
                          <div className="flex items-center justify-between text-xs font-semibold text-slate-600">
                            <span>Progress</span>
                            <span className="text-[#3048D8] tabular-nums">{progressPct}%</span>
                          </div>
                          <div className="w-full h-2 rounded-full bg-slate-200/80 overflow-hidden">
                            <div
                              className="h-2 rounded-full bg-gradient-to-r from-[#3048D8] to-indigo-500"
                              style={{ width: `${progressPct}%` }}
                            />
                          </div>
                        </div>

                        <div className="flex justify-end">
                          <button
                            type="button"
                            onClick={() => navigate(`/projects/${app.projectId}`)}
                            className="px-3.5 py-1.5 rounded-xl bg-white border border-slate-200 hover:border-[#3048D8] text-xs font-semibold text-slate-700 hover:text-[#3048D8] transition-colors cursor-pointer"
                          >
                            View Details
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Opportunity CTA Banner */}
            <div className="rounded-2xl bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-100/80 border border-indigo-100 p-5 sm:p-6 flex flex-col justify-between gap-4 relative overflow-hidden">
              <div className="relative z-10 space-y-2.5">
                <div className="flex items-center gap-2">
                  <div className="w-9 h-9 rounded-xl bg-white text-[#3048D8] shadow-xs flex items-center justify-center">
                    <Rocket className="w-4 h-4" />
                  </div>
                  <div className="w-9 h-9 rounded-xl bg-white text-amber-500 shadow-xs flex items-center justify-center">
                    <Trophy className="w-4 h-4" />
                  </div>
                </div>

                <h3 className="text-lg font-extrabold text-slate-900 leading-snug pt-0.5">
                  Ready for Your Next Real-World Challenge?
                </h3>
                <p className="text-xs sm:text-[13px] text-slate-600 leading-relaxed">
                  Discover new business briefs, collaborate with peers, and grow your verified portfolio.
                </p>
              </div>

              <div className="relative z-10">
                <button
                  type="button"
                  onClick={() => navigate('/projects')}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#3048D8] hover:bg-blue-700 text-white text-xs sm:text-[13px] font-bold shadow-md shadow-blue-600/20 transition-all cursor-pointer"
                >
                  <span>Browse Projects</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </MotionConfig>
  );
};
