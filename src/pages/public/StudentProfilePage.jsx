import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion, MotionConfig } from 'motion/react';
import { useApp } from '../../context/AppContext';
import {
  ArrowLeft,
  GraduationCap,
  ExternalLink,
  Github,
  Linkedin,
  Globe,
  UserPlus,
  FolderGit2,
  Award,
  Clock,
  Briefcase,
  Layers,
  CheckCircle2,
  Eye,
  Calendar,
  Trophy,
  Compass,
  Code2,
  Settings2,
} from 'lucide-react';
import { Modal } from '../../components/common/Modal';
import { ToastContainer } from '../../components/common/Toast';
import { Avatar } from '../../components/ui/Avatar';
import { AnimatedCounter } from '../../components/ui/AnimatedCounter';

const sectionVariants = {
  hidden: { opacity: 0, y: 14 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.35, ease: [0.16, 1, 0.3, 1] },
  },
};

const cardVariants = {
  hidden: { opacity: 0, y: 14 },
  visible: (i) => ({
    opacity: 1,
    y: 0,
    transition: {
      delay: Math.min(i * 0.06, 0.3),
      duration: 0.35,
      ease: [0.16, 1, 0.3, 1],
    },
  }),
};

export const StudentProfilePage = () => {
  const { studentId } = useParams();
  const {
    students,
    teams,
    currentUser,
    currentStudent,
    currentBusiness,
    projects,
    inviteStudentToTeam,
    addToast,
  } = useApp();

  const [inviteModalOpen, setInviteModalOpen] = useState(false);
  const [selectedTeamId, setSelectedTeamId] = useState('');
  const [inviteRole, setInviteRole] = useState('Frontend Contributor');
  const [businessInviteModalOpen, setBusinessInviteModalOpen] = useState(false);
  const [selectedProjectId, setSelectedProjectId] = useState('');
  const [viewingProject, setViewingProject] = useState(null);

  const student = students.find((s) => s.id === studentId || s._id === studentId);

  const backPath =
    currentUser?.role === 'business'
      ? '/business/dashboard'
      : currentUser?.role === 'student'
      ? '/student/find-teammates'
      : '/student/find-teammates';

  const backLabel =
    currentUser?.role === 'business'
      ? 'Back to Business Dashboard'
      : 'Back to Find Teammates';

  if (!student) {
    return (
      <div className="min-h-screen bg-[#F4F7FB] text-[#172033] flex items-center justify-center px-4">
        <div className="max-w-md w-full bg-white rounded-2xl border border-[#E2E8F0] p-8 text-center space-y-4 shadow-sm">
          <h2 className="text-xl font-bold text-[#14213D]">Student Profile Not Found</h2>
          <p className="text-xs text-[#64748B]">
            The requested portfolio could not be found or is no longer available.
          </p>
          <Link
            to={backPath}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold rounded-xl transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>{backLabel}</span>
          </Link>
        </div>
        <ToastContainer />
      </div>
    );
  }

  const userLedTeams = teams.filter(
    (t) =>
      (t.leaderId === currentStudent?.id ||
        t.leaderId === currentStudent?._id ||
        t.leaderId === currentStudent?.userId) &&
      !t.members.some((m) => m.studentId === student.id || m.studentId === student._id)
  );

  const handleSendInvite = () => {
    if (!selectedTeamId && userLedTeams.length > 0) {
      inviteStudentToTeam(userLedTeams[0].id, student.id, inviteRole);
    } else if (selectedTeamId) {
      inviteStudentToTeam(selectedTeamId, student.id, inviteRole);
    }
    setInviteModalOpen(false);
  };

  const portfolioItems = student.portfolioItems || [];
  const skills = student.selfReportedSkills || [];
  const interests = student.interests || [];
  const certifications = Array.isArray(student.certifications) ? student.certifications : [];
  const isOwnProfile =
    currentStudent &&
    (currentStudent.id === student.id ||
      currentStudent._id === student._id ||
      currentStudent.userId === student.userId);

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-[#F4F7FB] text-[#172033] overflow-x-hidden">
        <motion.main
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-6 sm:space-y-8"
        >
          {/* Minimal Top Back Link (No Navbar) */}
          <div>
            <Link
              to={backPath}
              className="inline-flex items-center gap-2 text-xs font-semibold text-[#64748B] hover:text-[#14213D] transition-colors group"
            >
              <ArrowLeft className="w-4 h-4 text-[#2563EB] group-hover:-translate-x-0.5 transition-transform" />
              <span>{backLabel}</span>
            </Link>
          </div>

          {/* Clean White Profile Hero Card with Cover Banner behind Profile Photo */}
          <section className="bg-white rounded-2xl border border-[#E2E8F0] shadow-sm overflow-hidden">
            <div className="relative h-28 sm:h-40 w-full bg-gradient-to-r from-[#14213D] via-[#2563EB] to-[#0F9D8A] overflow-hidden">
              {student.coverImage && (
                <img
                  src={student.coverImage}
                  alt={`${student.name} cover banner`}
                  className="w-full h-full object-cover"
                />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/30 via-transparent to-transparent" />
            </div>

            <div className="px-5 sm:px-8 pb-5 sm:pb-8 space-y-6">
              <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
                <div className="flex flex-col sm:flex-row sm:items-end gap-5 min-w-0">
                  <div className="rounded-2xl p-1 border border-[#E2E8F0] bg-white shadow-md self-start sm:self-auto shrink-0 -mt-12 sm:-mt-14 relative z-10">
                    <Avatar
                      src={student.avatar}
                      name={student.name}
                      size="2xl"
                      rounded="rounded-2xl"
                    />
                  </div>

                  <div className="space-y-2 min-w-0">
                    <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#14213D] truncate">
                      {student.name}
                    </h1>

                    <p className="text-sm font-semibold text-[#2563EB]">
                      {student.headline ||
                        `${student.experienceLevel || 'Student'} Developer & Builder`}
                    </p>

                    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs sm:text-sm text-[#64748B]">
                      <span className="inline-flex items-center gap-1.5 text-[#172033] font-medium">
                        <GraduationCap className="w-4 h-4 text-[#2563EB] shrink-0" />
                        <span>
                          {student.course || 'Computer Science'}
                          {student.graduationYear ? ` · Class of ${student.graduationYear}` : ''}
                        </span>
                      </span>
                      {student.college && (
                        <>
                          <span className="text-[#E2E8F0]">&bull;</span>
                          <span>{student.college}</span>
                        </>
                      )}
                    </div>

                    {/* Availability & Experience Badges */}
                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#0F9D8A]/10 text-[#0F9D8A] border border-[#0F9D8A]/25 text-xs font-semibold">
                        <Clock className="w-3.5 h-3.5" />
                        <span>{student.availability || 'Available'}</span>
                      </span>
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#2563EB]/10 text-[#2563EB] border border-[#2563EB]/20 text-xs font-semibold">
                        <Briefcase className="w-3.5 h-3.5" />
                        <span>{student.experienceLevel || 'Intermediate'} Level</span>
                      </span>
                    </div>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                  {isOwnProfile && (
                    <Link
                      to="/student/portfolio"
                      className="px-4 py-2.5 bg-[#14213D] hover:bg-[#1E3056] text-white rounded-xl text-xs font-bold inline-flex items-center gap-2 shadow-sm transition-all hover:-translate-y-0.5"
                    >
                      <Settings2 className="w-4 h-4" />
                      <span>Manage My Portfolio</span>
                    </Link>
                  )}

                  {currentUser?.role === 'business' && (
                    <button
                      type="button"
                      onClick={() => {
                        const businessProjects = projects.filter(
                          (p) =>
                            p.businessId === currentBusiness?.id || p.businessId === currentUser.id
                        );
                        if (businessProjects.length > 0) {
                          setSelectedProjectId(businessProjects[0].id);
                        }
                        setBusinessInviteModalOpen(true);
                      }}
                      className="px-4 py-2.5 bg-[#0F9D8A] hover:bg-[#0D8776] text-white rounded-xl text-xs font-bold inline-flex items-center gap-2 shadow-sm cursor-pointer transition-all hover:-translate-y-0.5"
                    >
                      <UserPlus className="w-4 h-4" />
                      <span>Invite to Project Brief</span>
                    </button>
                  )}

                  {currentStudent && !isOwnProfile && (
                    <button
                      type="button"
                      onClick={() => {
                        if (userLedTeams.length > 0) setSelectedTeamId(userLedTeams[0].id);
                        setInviteModalOpen(true);
                      }}
                      className="px-4 py-2.5 bg-[#2563EB] hover:bg-[#1D4ED8] text-white rounded-xl text-xs font-bold inline-flex items-center gap-2 shadow-sm cursor-pointer transition-all hover:-translate-y-0.5"
                    >
                      <UserPlus className="w-4 h-4" />
                      <span>Invite to Squad</span>
                    </button>
                  )}

                  {!currentUser && (
                    <Link
                      to="/login"
                      className="px-4 py-2.5 bg-[#2563EB] hover:bg-[#1D4ED8] text-white rounded-xl text-xs font-bold inline-flex items-center gap-2 shadow-sm transition-all hover:-translate-y-0.5"
                    >
                      <span>Sign In to Connect</span>
                    </Link>
                  )}
                </div>
              </div>

              {/* External Profile Links */}
              {(student.githubUrl || student.linkedinUrl || student.websiteUrl) && (
                <div className="pt-4 border-t border-[#E2E8F0] flex flex-wrap items-center gap-2.5 text-xs">
                  {student.githubUrl && (
                    <a
                      href={student.githubUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#F4F7FB] hover:bg-[#E2E8F0]/60 text-[#172033] border border-[#E2E8F0] font-semibold transition-colors"
                    >
                      <Github className="w-3.5 h-3.5 text-[#14213D]" />
                      <span>GitHub</span>
                    </a>
                  )}
                  {student.linkedinUrl && (
                    <a
                      href={student.linkedinUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#F4F7FB] hover:bg-[#E2E8F0]/60 text-[#172033] border border-[#E2E8F0] font-semibold transition-colors"
                    >
                      <Linkedin className="w-3.5 h-3.5 text-[#2563EB]" />
                      <span>LinkedIn</span>
                    </a>
                  )}
                  {student.websiteUrl && (
                    <a
                      href={student.websiteUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#F4F7FB] hover:bg-[#E2E8F0]/60 text-[#172033] border border-[#E2E8F0] font-semibold transition-colors"
                    >
                      <Globe className="w-3.5 h-3.5 text-[#0F9D8A]" />
                      <span>Website</span>
                    </a>
                  )}
                </div>
              )}
            </div>
          </section>

          {/* 4 Statistics Cards */}
          <motion.section
            variants={sectionVariants}
            initial="hidden"
            animate="visible"
            className="grid grid-cols-2 lg:grid-cols-4 gap-4"
          >
            <motion.div
              whileHover={{ y: -2 }}
              className="bg-white rounded-2xl border border-[#E2E8F0] p-4 sm:p-5 shadow-xs"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#64748B]">Showcase Projects</span>
                <div className="w-8 h-8 rounded-xl bg-[#2563EB]/10 text-[#2563EB] flex items-center justify-center">
                  <FolderGit2 className="w-4 h-4" />
                </div>
              </div>
              <div className="mt-2.5 text-2xl font-extrabold text-[#14213D]">
                <AnimatedCounter value={portfolioItems.length} />
              </div>
            </motion.div>

            <motion.div
              whileHover={{ y: -2 }}
              className="bg-white rounded-2xl border border-[#E2E8F0] p-4 sm:p-5 shadow-xs"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#64748B]">Core Skills</span>
                <div className="w-8 h-8 rounded-xl bg-[#14213D]/10 text-[#14213D] flex items-center justify-center">
                  <Layers className="w-4 h-4" />
                </div>
              </div>
              <div className="mt-2.5 text-2xl font-extrabold text-[#14213D]">
                <AnimatedCounter value={skills.length} />
              </div>
            </motion.div>

            <motion.div
              whileHover={{ y: -2 }}
              className="bg-white rounded-2xl border border-[#E2E8F0] p-4 sm:p-5 shadow-xs"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#64748B]">Completed Briefs</span>
                <div className="w-8 h-8 rounded-xl bg-[#0F9D8A]/10 text-[#0F9D8A] flex items-center justify-center">
                  <Briefcase className="w-4 h-4" />
                </div>
              </div>
              <div className="mt-2.5 text-2xl font-extrabold text-[#14213D]">
                <AnimatedCounter value={student.completedProjectsCount || 0} />
              </div>
            </motion.div>

            <motion.div
              whileHover={{ y: -2 }}
              className="bg-white rounded-2xl border border-[#E2E8F0] p-4 sm:p-5 shadow-xs"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#64748B]">Certifications</span>
                <div className="w-8 h-8 rounded-xl bg-[#2563EB]/10 text-[#2563EB] flex items-center justify-center">
                  <Award className="w-4 h-4" />
                </div>
              </div>
              <div className="mt-2.5 text-2xl font-extrabold text-[#14213D]">
                <AnimatedCounter value={certifications.length} />
              </div>
            </motion.div>
          </motion.section>

          {/* About Me, Technical Skills & Interests & Domains */}
          <motion.section
            variants={sectionVariants}
            initial="hidden"
            animate="visible"
            className="grid grid-cols-1 lg:grid-cols-3 gap-6"
          >
            {/* About Me */}
            <div className="bg-white rounded-2xl border border-[#E2E8F0] p-6 shadow-xs space-y-4">
              <h2 className="text-base font-bold text-[#14213D]">About Me</h2>
              <p className="text-xs sm:text-sm text-[#64748B] leading-relaxed">
                {student.bio ||
                  'Passionate student developer focused on building reliable, user-centric software.'}
              </p>

              <div className="pt-3 border-t border-[#E2E8F0] space-y-2.5 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-[#64748B]">Preferred Work Mode</span>
                  <span className="font-semibold text-[#172033]">
                    {student.preferredArrangement || 'Remote'}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#64748B]">Experience Level</span>
                  <span className="font-semibold text-[#172033]">
                    {student.experienceLevel || 'Intermediate'}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#64748B]">Availability</span>
                  <span className="font-semibold text-[#0F9D8A]">
                    {student.availability || 'Flexible'}
                  </span>
                </div>
              </div>
            </div>

            {/* Technical Skills */}
            <div className="bg-white rounded-2xl border border-[#E2E8F0] p-6 shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Code2 className="w-4 h-4 text-[#2563EB]" />
                  <h2 className="text-base font-bold text-[#14213D]">Technical Skills</h2>
                </div>
                <span className="text-[11px] font-semibold text-[#64748B] tabular-nums">
                  {skills.length}
                </span>
              </div>

              {skills.length === 0 ? (
                <p className="text-xs text-[#64748B]">No technical skills listed yet.</p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {skills.map((skill) => (
                    <span
                      key={skill}
                      className="px-3 py-1.5 rounded-xl bg-[#F4F7FB] hover:bg-[#2563EB]/10 text-[#172033] hover:text-[#2563EB] border border-[#E2E8F0] text-xs font-semibold transition-colors"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Interests & Domains */}
            <div className="bg-white rounded-2xl border border-[#E2E8F0] p-6 shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Compass className="w-4 h-4 text-[#0F9D8A]" />
                  <h2 className="text-base font-bold text-[#14213D]">Interests &amp; Domains</h2>
                </div>
                <span className="text-[11px] font-semibold text-[#64748B] tabular-nums">
                  {interests.length}
                </span>
              </div>

              {interests.length === 0 ? (
                <p className="text-xs text-[#64748B]">
                  Open to cross-functional engineering and product briefs.
                </p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {interests.map((interest) => (
                    <span
                      key={interest}
                      className="px-3 py-1.5 rounded-xl bg-[#0F9D8A]/10 text-[#0F9D8A] border border-[#0F9D8A]/20 text-xs font-semibold"
                    >
                      {interest}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </motion.section>

          {/* Showcase Projects */}
          <motion.section
            variants={sectionVariants}
            initial="hidden"
            animate="visible"
            className="space-y-4"
          >
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg sm:text-xl font-extrabold text-[#14213D]">
                  Showcase Projects
                </h2>
                <p className="text-xs sm:text-sm text-[#64748B]">
                  Verified project work, technical architecture, and live implementations
                </p>
              </div>
              <span className="text-xs font-semibold text-[#64748B] tabular-nums">
                {portfolioItems.length} project(s)
              </span>
            </div>

            {portfolioItems.length === 0 ? (
              <div className="bg-white rounded-2xl border border-[#E2E8F0] p-10 text-center space-y-2 shadow-xs">
                <FolderGit2 className="w-10 h-10 text-[#64748B]/50 mx-auto" />
                <p className="text-sm font-bold text-[#14213D]">No showcase projects uploaded yet</p>
                <p className="text-xs text-[#64748B]">
                  Projects added by {student.name} will appear here.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {portfolioItems.map((item, idx) => {
                  const thumb = item.imageUrl || item.thumbnail;
                  return (
                    <motion.article
                      key={item.id}
                      custom={idx}
                      initial="hidden"
                      animate="visible"
                      variants={cardVariants}
                      whileHover={{ y: -3 }}
                      className="group bg-white rounded-2xl border border-[#E2E8F0] overflow-hidden shadow-xs hover:border-[#2563EB]/50 hover:shadow-md flex flex-col justify-between transition-all"
                    >
                      <div>
                        {thumb ? (
                          <div className="h-44 w-full bg-[#F4F7FB] overflow-hidden border-b border-[#E2E8F0]">
                            <img
                              src={thumb}
                              alt={item.title}
                              loading="lazy"
                              className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                            />
                          </div>
                        ) : (
                          <div className="h-20 w-full bg-[#14213D] px-5 flex items-center justify-between text-white">
                            <span className="text-xs font-bold uppercase tracking-wider text-blue-200">
                              {item.projectType || 'Project Showcase'}
                            </span>
                            <FolderGit2 className="w-5 h-5 text-[#0F9D8A]" />
                          </div>
                        )}

                        <div className="p-5 sm:p-6 space-y-3">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="px-2.5 py-0.5 rounded-full bg-[#2563EB]/10 text-[#2563EB] text-[11px] font-semibold">
                              {item.projectType || 'Project'}
                            </span>
                            {item.completedDate && (
                              <span className="text-[11px] text-[#64748B]">
                                {item.completedDate}
                              </span>
                            )}
                          </div>

                          <h3 className="text-base font-bold text-[#14213D] group-hover:text-[#2563EB] transition-colors">
                            {item.title}
                          </h3>

                          <p className="text-xs sm:text-[13px] text-[#64748B] line-clamp-2 leading-relaxed">
                            {item.description}
                          </p>

                          <div className="text-xs text-[#64748B]">
                            <span className="font-semibold text-[#172033]">Role: </span>
                            <span>{item.personalRole || 'Contributor'}</span>
                          </div>

                          {(item.technologies || []).length > 0 && (
                            <div className="flex flex-wrap gap-1.5 pt-1">
                              {item.technologies.slice(0, 6).map((tech) => (
                                <span
                                  key={tech}
                                  className="px-2.5 py-0.5 rounded-lg bg-[#F4F7FB] text-[#172033] border border-[#E2E8F0] text-[11px] font-medium"
                                >
                                  {tech}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="px-5 sm:px-6 py-3.5 border-t border-[#E2E8F0] flex items-center justify-between gap-2 flex-wrap text-xs bg-[#F4F7FB]/50">
                        <div className="flex items-center gap-3">
                          {item.githubUrl && (
                            <a
                              href={item.githubUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="text-[#172033] hover:text-[#2563EB] font-semibold inline-flex items-center gap-1 transition-colors"
                            >
                              <Github className="w-3.5 h-3.5" />
                              <span>GitHub</span>
                            </a>
                          )}
                          {item.liveUrl && (
                            <a
                              href={item.liveUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="text-[#0F9D8A] hover:underline font-semibold inline-flex items-center gap-1"
                            >
                              <ExternalLink className="w-3.5 h-3.5" />
                              <span>Live Demo</span>
                            </a>
                          )}
                        </div>

                        <button
                          type="button"
                          onClick={() => setViewingProject(item)}
                          className="px-3.5 py-1.5 rounded-xl bg-white border border-[#E2E8F0] hover:border-[#2563EB] text-[#14213D] hover:text-[#2563EB] font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>Details</span>
                        </button>
                      </div>
                    </motion.article>
                  );
                })}
              </div>
            )}
          </motion.section>

          {/* Certifications & Achievements */}
          <motion.section
            variants={sectionVariants}
            initial="hidden"
            animate="visible"
            className="grid grid-cols-1 lg:grid-cols-2 gap-6"
          >
            {/* Certifications */}
            <div className="bg-white rounded-2xl border border-[#E2E8F0] p-6 shadow-xs space-y-4">
              <div className="flex items-center gap-2">
                <Award className="w-5 h-5 text-[#2563EB]" />
                <h2 className="text-base font-bold text-[#14213D]">Certifications</h2>
              </div>

              {certifications.length > 0 ? (
                <div className="space-y-3">
                  {certifications.map((cert, i) => (
                    <div
                      key={cert.id || cert.title || i}
                      className="p-3.5 rounded-xl bg-[#F4F7FB] border border-[#E2E8F0] flex items-start gap-3"
                    >
                      <CheckCircle2 className="w-4 h-4 text-[#0F9D8A] shrink-0 mt-0.5" />
                      <div>
                        <div className="text-xs font-bold text-[#14213D]">
                          {cert.title || cert}
                        </div>
                        {cert.issuer && (
                          <div className="text-[11px] text-[#64748B] mt-0.5">{cert.issuer}</div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-4 rounded-xl bg-[#F4F7FB] border border-[#E2E8F0] text-xs text-[#64748B]">
                  No external certifications added yet.
                </div>
              )}
            </div>

            {/* Achievements */}
            <div className="bg-white rounded-2xl border border-[#E2E8F0] p-6 shadow-xs space-y-4">
              <div className="flex items-center gap-2">
                <Trophy className="w-5 h-5 text-[#0F9D8A]" />
                <h2 className="text-base font-bold text-[#14213D]">Achievements</h2>
              </div>

              <div className="space-y-3 text-xs">
                <div className="p-3.5 rounded-xl bg-[#F4F7FB] border border-[#E2E8F0] flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-[#0F9D8A]/10 text-[#0F9D8A] flex items-center justify-center shrink-0">
                    <CheckCircle2 className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="font-bold text-[#14213D]">Verified Student Profile</div>
                    <div className="text-[#64748B] mt-0.5">
                      {student.college || 'Active contributor on InternBridge'}
                    </div>
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-[#F4F7FB] border border-[#E2E8F0] flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-[#2563EB]/10 text-[#2563EB] flex items-center justify-center shrink-0">
                    <FolderGit2 className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="font-bold text-[#14213D]">
                      {portfolioItems.length} Documented Showcase Build(s)
                    </div>
                    <div className="text-[#64748B] mt-0.5">
                      Publicly inspectable engineering &amp; design evidence
                    </div>
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-[#F4F7FB] border border-[#E2E8F0] flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-[#14213D]/10 text-[#14213D] flex items-center justify-center shrink-0">
                    <Briefcase className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="font-bold text-[#14213D]">
                      {student.completedProjectsCount || 0} Completed Business Brief(s)
                    </div>
                    <div className="text-[#64748B] mt-0.5">
                      {student.experienceLevel || 'Intermediate'} experience depth
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.section>

          {/* Minimal Standalone Portfolio Footer */}
          <footer className="pt-6 border-t border-[#E2E8F0] flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#64748B]">
            <div>
              {student.name} &middot; Portfolio Showcase
            </div>
            <div>Powered by InternBridge &copy; 2026</div>
          </footer>
        </motion.main>

        {/* Project Details Modal */}
        <Modal
          isOpen={!!viewingProject}
          onClose={() => setViewingProject(null)}
          title={viewingProject?.title || 'Project Details'}
          description={
            viewingProject
              ? `${viewingProject.contextType || 'Showcase'} · ${viewingProject.projectType || 'Project'}`
              : ''
          }
          maxWidth="xl"
        >
          {viewingProject && (
            <div className="space-y-4 text-xs">
              {(viewingProject.imageUrl || viewingProject.thumbnail) && (
                <div className="h-48 sm:h-56 w-full rounded-xl overflow-hidden border border-[#E2E8F0] bg-[#F4F7FB]">
                  <img
                    src={viewingProject.imageUrl || viewingProject.thumbnail}
                    alt={viewingProject.title}
                    className="w-full h-full object-cover"
                  />
                </div>
              )}

              <p className="text-xs sm:text-sm text-[#172033] leading-relaxed">
                {viewingProject.description}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3.5 rounded-xl bg-[#F4F7FB] border border-[#E2E8F0]">
                <div>
                  <span className="text-[11px] font-semibold text-[#64748B] uppercase">Role</span>
                  <div className="font-bold text-[#14213D] mt-0.5">
                    {viewingProject.personalRole || 'Contributor'}
                  </div>
                </div>
                {viewingProject.completedDate && (
                  <div>
                    <span className="text-[11px] font-semibold text-[#64748B] uppercase">
                      Completed
                    </span>
                    <div className="font-bold text-[#14213D] mt-0.5 inline-flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-[#2563EB]" />
                      {viewingProject.completedDate}
                    </div>
                  </div>
                )}
              </div>

              {(viewingProject.technologies || []).length > 0 && (
                <div className="space-y-1.5">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
                    Technologies Used
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {viewingProject.technologies.map((tech) => (
                      <span
                        key={tech}
                        className="px-2.5 py-1 rounded-lg bg-[#2563EB]/10 text-[#2563EB] text-[11px] font-semibold"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {(viewingProject.skillsDemonstrated || []).length > 0 && (
                <div className="space-y-1.5">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
                    Highlights &amp; Skills Demonstrated
                  </div>
                  <ul className="space-y-1.5">
                    {viewingProject.skillsDemonstrated.map((feat) => (
                      <li key={feat} className="flex items-start gap-2 text-xs text-[#172033]">
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#0F9D8A] shrink-0 mt-0.5" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="pt-3 border-t border-[#E2E8F0] flex items-center gap-2 flex-wrap">
                {viewingProject.githubUrl && (
                  <a
                    href={viewingProject.githubUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="px-4 py-2 rounded-xl border border-[#E2E8F0] hover:border-[#14213D] text-[#14213D] font-semibold inline-flex items-center gap-1.5"
                  >
                    <Github className="w-3.5 h-3.5" />
                    <span>GitHub Repository</span>
                  </a>
                )}
                {viewingProject.liveUrl && (
                  <a
                    href={viewingProject.liveUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="px-4 py-2 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-semibold inline-flex items-center gap-1.5"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>Live Demo</span>
                  </a>
                )}
              </div>
            </div>
          )}
        </Modal>

        {/* Invite to Team Modal */}
        <Modal
          isOpen={inviteModalOpen}
          onClose={() => setInviteModalOpen(false)}
          title={`Invite ${student.name} to Team`}
          description="Send an invitation to join your student squad."
        >
          <div className="space-y-4">
            {userLedTeams.length === 0 ? (
              <div className="text-xs text-[#64748B] space-y-3">
                <p>You do not currently lead any teams. Create a team first from your dashboard.</p>
                <Link
                  to="/student/teams/create"
                  className="inline-block px-4 py-2 bg-[#2563EB] text-white rounded-xl font-semibold"
                >
                  Create a Team
                </Link>
              </div>
            ) : (
              <>
                <div>
                  <label className="block text-xs font-semibold text-[#172033] mb-1.5">
                    Select Your Squad:
                  </label>
                  <select
                    value={selectedTeamId}
                    onChange={(e) => setSelectedTeamId(e.target.value)}
                    className="w-full text-xs p-2.5 rounded-xl border border-[#E2E8F0] bg-white"
                  >
                    {userLedTeams.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.name} ({(t.members || []).length} members)
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#172033] mb-1.5">
                    Proposed Role in Squad:
                  </label>
                  <input
                    type="text"
                    value={inviteRole}
                    onChange={(e) => setInviteRole(e.target.value)}
                    placeholder="e.g. Frontend Developer or UI Designer"
                    className="w-full text-xs p-2.5 rounded-xl border border-[#E2E8F0]"
                  />
                </div>

                <div className="pt-4 border-t border-[#E2E8F0] flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setInviteModalOpen(false)}
                    className="px-4 py-2 text-xs font-semibold text-[#64748B] hover:bg-[#F4F7FB] rounded-xl cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleSendInvite}
                    className="px-5 py-2 text-xs font-bold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-xl cursor-pointer"
                  >
                    Send Invitation
                  </button>
                </div>
              </>
            )}
          </div>
        </Modal>

        {/* Business Invite Modal */}
        <Modal
          isOpen={businessInviteModalOpen}
          onClose={() => setBusinessInviteModalOpen(false)}
          title={`Invite ${student.name} to Apply`}
        >
          <div className="space-y-4">
            <p className="text-xs text-[#64748B] leading-relaxed">
              Send an invitation notifying <strong className="text-[#172033]">{student.name}</strong>{' '}
              about one of your active project briefs.
            </p>

            {projects.filter(
              (p) => p.businessId === currentBusiness?.id || p.businessId === currentUser?.id
            ).length === 0 ? (
              <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-800 space-y-2">
                <p>You do not currently have any active project briefs posted.</p>
                <Link
                  to="/business/projects/new"
                  className="inline-block px-3 py-1.5 bg-[#0F9D8A] text-white font-bold rounded-xl"
                >
                  Post a Project First
                </Link>
              </div>
            ) : (
              <>
                <div>
                  <label className="block text-xs font-semibold text-[#172033] mb-1.5">
                    Select Your Project Brief:
                  </label>
                  <select
                    value={selectedProjectId}
                    onChange={(e) => setSelectedProjectId(e.target.value)}
                    className="w-full text-xs p-2.5 rounded-xl border border-[#E2E8F0] bg-white"
                  >
                    {projects
                      .filter(
                        (p) => p.businessId === currentBusiness?.id || p.businessId === currentUser?.id
                      )
                      .map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.title} ({p.category})
                        </option>
                      ))}
                  </select>
                </div>

                <div className="pt-4 border-t border-[#E2E8F0] flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setBusinessInviteModalOpen(false)}
                    className="px-4 py-2 text-xs font-semibold text-[#64748B] hover:bg-[#F4F7FB] rounded-xl cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      addToast(
                        'Invitation Sent',
                        `Invited ${student.name} to apply for your project!`,
                        'success'
                      );
                      setBusinessInviteModalOpen(false);
                    }}
                    className="px-5 py-2 text-xs font-bold text-white bg-[#0F9D8A] hover:bg-[#0D8776] rounded-xl cursor-pointer shadow-xs"
                  >
                    Send Brief Invitation
                  </button>
                </div>
              </>
            )}
          </div>
        </Modal>

        <ToastContainer />
      </div>
    </MotionConfig>
  );
};
