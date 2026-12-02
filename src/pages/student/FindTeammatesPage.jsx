import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { motion, MotionConfig } from 'motion/react';
import { useApp } from '../../context/AppContext';
import {
  Search,
  Users,
  UserPlus,
  Clock,
  FolderGit2,
  Sparkles,
  ArrowRight,
  GraduationCap,
  Mail,
  ExternalLink,
  RefreshCw,
  AlertCircle,
  SlidersHorizontal,
} from 'lucide-react';
import { Modal } from '../../components/common/Modal';
import { Avatar } from '../../components/ui/Avatar';

export const FindTeammatesPage = () => {
  const { students, currentStudent, teams, inviteStudentToTeam, refreshData } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSkill, setSelectedSkill] = useState('All');
  const [selectedCollege, setSelectedCollege] = useState('All');
  const [selectedCourse, setSelectedCourse] = useState('All');
  const [selectedAvailability, setSelectedAvailability] = useState('All');
  const [selectedExperience, setSelectedExperience] = useState('All');
  const [isLoading, setIsLoading] = useState(false);
  const [apiError, setApiError] = useState('');

  // Invite Modal
  const [invitingStudent, setInvitingStudent] = useState(null);
  const [targetTeamId, setTargetTeamId] = useState('');
  const [proposedRole, setProposedRole] = useState('Frontend Engineer');

  const otherStudents = useMemo(() => {
    return students.filter(
      (student) =>
        !(
          currentStudent &&
          (student.id === currentStudent.id ||
            student._id === currentStudent._id ||
            student.userId === currentStudent.userId)
        )
    );
  }, [students, currentStudent]);

  const filterOptions = useMemo(() => {
    const skills = new Set();
    const colleges = new Set();
    const courses = new Set();
    const availabilities = new Set();
    const experiences = new Set();

    otherStudents.forEach((s) => {
      (s.selfReportedSkills || []).forEach((sk) => skills.add(sk));
      if (s.college) colleges.add(s.college);
      if (s.course) courses.add(s.course);
      if (s.availability) availabilities.add(s.availability);
      if (s.experienceLevel) experiences.add(s.experienceLevel);
    });

    return {
      skills: Array.from(skills).sort(),
      colleges: Array.from(colleges).sort(),
      courses: Array.from(courses).sort(),
      availabilities: Array.from(availabilities).sort(),
      experiences: Array.from(experiences).sort(),
    };
  }, [otherStudents]);

  const filteredStudents = useMemo(() => {
    return otherStudents.filter((student) => {
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesName = (student.name || '').toLowerCase().includes(q);
        const matchesCollege = (student.college || '').toLowerCase().includes(q);
        const matchesCourse = (student.course || '').toLowerCase().includes(q);
        const matchesSkills = (student.selfReportedSkills || []).some((s) =>
          s.toLowerCase().includes(q)
        );
        if (!matchesName && !matchesCollege && !matchesCourse && !matchesSkills) return false;
      }

      if (
        selectedSkill !== 'All' &&
        !(student.selfReportedSkills || []).includes(selectedSkill)
      ) {
        return false;
      }

      if (selectedCollege !== 'All' && student.college !== selectedCollege) {
        return false;
      }

      if (selectedCourse !== 'All' && student.course !== selectedCourse) {
        return false;
      }

      if (selectedAvailability !== 'All' && student.availability !== selectedAvailability) {
        return false;
      }

      if (selectedExperience !== 'All' && student.experienceLevel !== selectedExperience) {
        return false;
      }

      return true;
    });
  }, [
    otherStudents,
    searchQuery,
    selectedSkill,
    selectedCollege,
    selectedCourse,
    selectedAvailability,
    selectedExperience,
  ]);

  const myLedTeams = teams.filter(
    (t) =>
      t.leaderId === currentStudent?.id ||
      t.leaderId === currentStudent?._id ||
      t.leaderId === currentStudent?.userId
  );

  const handleOpenInvite = (student) => {
    setInvitingStudent(student);
    if (myLedTeams.length > 0) setTargetTeamId(myLedTeams[0].id);
    setProposedRole('Team Contributor');
  };

  const handleSendInvite = () => {
    if (invitingStudent && targetTeamId) {
      inviteStudentToTeam(targetTeamId, invitingStudent.id, proposedRole);
      setInvitingStudent(null);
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
      setApiError(err?.message || 'Unable to load students right now.');
    } finally {
      setIsLoading(false);
    }
  };

  const clearFilters = () => {
    setSearchQuery('');
    setSelectedSkill('All');
    setSelectedCollege('All');
    setSelectedCourse('All');
    setSelectedAvailability('All');
    setSelectedExperience('All');
  };

  const hasFilters =
    searchQuery.trim() !== '' ||
    selectedSkill !== 'All' ||
    selectedCollege !== 'All' ||
    selectedCourse !== 'All' ||
    selectedAvailability !== 'All' ||
    selectedExperience !== 'All';

  return (
    <MotionConfig reducedMotion="user">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="space-y-6"
      >
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-[#172044] tracking-tight">
              Find Teammates
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Discover talented students and build your perfect project team.
            </p>
          </div>

          <div className="px-3.5 py-2 rounded-xl bg-white border border-slate-200/80 text-xs text-slate-600 font-medium tabular-nums self-start sm:self-auto shadow-2xs">
            Showing <strong className="text-[#172044]">{filteredStudents.length}</strong> students
          </div>
        </div>

        {/* Search & Filter Panel */}
        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/85 shadow-2xs space-y-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by student name or skills (e.g. React, UI/UX, Python)..."
                className="w-full pl-10 pr-4 py-2.5 text-xs sm:text-sm rounded-xl bg-[#F7F9FD] border border-slate-200 focus:bg-white focus:outline-none focus:border-[#3048D8] focus:ring-2 focus:ring-blue-500/10 transition-all"
              />
            </div>

            {hasFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="px-4 py-2.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-[#3048D8] text-xs font-semibold cursor-pointer transition-colors shrink-0"
              >
                Clear Filters
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 text-xs">
            <div>
              <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                Skill
              </label>
              <select
                value={selectedSkill}
                onChange={(e) => setSelectedSkill(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-slate-200 bg-[#F7F9FD] focus:bg-white focus:outline-none focus:border-[#3048D8] text-xs"
              >
                <option value="All">All Skills</option>
                {filterOptions.skills.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                College
              </label>
              <select
                value={selectedCollege}
                onChange={(e) => setSelectedCollege(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-slate-200 bg-[#F7F9FD] focus:bg-white focus:outline-none focus:border-[#3048D8] text-xs"
              >
                <option value="All">All Colleges</option>
                {filterOptions.colleges.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                Course
              </label>
              <select
                value={selectedCourse}
                onChange={(e) => setSelectedCourse(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-slate-200 bg-[#F7F9FD] focus:bg-white focus:outline-none focus:border-[#3048D8] text-xs"
              >
                <option value="All">All Courses</option>
                {filterOptions.courses.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                Availability
              </label>
              <select
                value={selectedAvailability}
                onChange={(e) => setSelectedAvailability(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-slate-200 bg-[#F7F9FD] focus:bg-white focus:outline-none focus:border-[#3048D8] text-xs"
              >
                <option value="All">All Availabilities</option>
                {filterOptions.availabilities.map((a) => (
                  <option key={a} value={a}>
                    {a}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                Experience
              </label>
              <select
                value={selectedExperience}
                onChange={(e) => setSelectedExperience(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-slate-200 bg-[#F7F9FD] focus:bg-white focus:outline-none focus:border-[#3048D8] text-xs"
              >
                <option value="All">All Levels</option>
                {filterOptions.experiences.map((exp) => (
                  <option key={exp} value={exp}>
                    {exp}
                  </option>
                ))}
              </select>
            </div>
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

        {/* Loading Skeleton */}
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div
                key={i}
                className="bg-white rounded-2xl border border-slate-200/80 p-5 space-y-4 animate-pulse"
              >
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-slate-200" />
                  <div className="space-y-2 flex-1">
                    <div className="h-4 bg-slate-200 rounded w-2/3" />
                    <div className="h-3 bg-slate-100 rounded w-1/2" />
                  </div>
                </div>
                <div className="h-3 bg-slate-100 rounded w-full" />
                <div className="h-3 bg-slate-100 rounded w-3/4" />
              </div>
            ))}
          </div>
        ) : filteredStudents.length === 0 ? (
          /* Empty State */
          <div className="bg-white rounded-2xl border border-slate-200/85 p-10 sm:p-12 text-center space-y-3 shadow-2xs">
            <div className="w-12 h-12 rounded-2xl bg-blue-50 border border-blue-100 text-[#3048D8] flex items-center justify-center mx-auto">
              <SlidersHorizontal className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-[#172044]">No matching teammates found</h3>
            <p className="text-xs sm:text-sm text-slate-500 max-w-md mx-auto">
              Try adjusting your search query or clearing some filters to discover more students.
            </p>
            {hasFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#3048D8] hover:bg-[#253BB8] text-white text-xs font-semibold rounded-xl cursor-pointer transition-colors"
              >
                Reset All Filters
              </button>
            )}
          </div>
        ) : (
          /* Student Profile Cards */
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredStudents.map((student) => {
              const skills = student.selfReportedSkills || [];
              const extraCount = Math.max(0, skills.length - 4);
              const portfolioUrl = student.websiteUrl || student.githubUrl;

              return (
                <div
                  key={student.id}
                  className="bg-white rounded-2xl border border-slate-200/85 p-5 shadow-2xs flex flex-col justify-between space-y-4 hover:border-blue-300 hover:shadow-md transition-all"
                >
                  <div className="space-y-3.5">
                    {/* Profile Header */}
                    <div className="flex items-start gap-3.5">
                      <Avatar
                        src={student.avatar}
                        name={student.name}
                        size="lg"
                        rounded="rounded-2xl"
                      />
                      <div className="min-w-0 flex-1">
                        <Link
                          to={`/students/${student.id}`}
                          className="text-sm font-bold text-[#172044] hover:text-[#3048D8] truncate block transition-colors"
                        >
                          {student.name}
                        </Link>
                        {student.college && (
                          <div className="text-xs text-slate-600 truncate mt-0.5">
                            {student.college}
                          </div>
                        )}
                        {student.course && (
                          <div className="text-[11px] text-slate-400 flex items-center gap-1 truncate mt-0.5">
                            <GraduationCap className="w-3 h-3 shrink-0" />
                            <span className="truncate">
                              {student.course}
                              {student.graduationYear ? ` (${student.graduationYear})` : ''}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Bio */}
                    <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                      {student.bio || 'Student collaborator open to exciting project teams.'}
                    </p>

                    {/* Skills Pills */}
                    {skills.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {skills.slice(0, 4).map((sk) => (
                          <span
                            key={sk}
                            className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg bg-[#F7F9FD] text-slate-700 text-[11px] font-medium border border-slate-200/75"
                          >
                            <Sparkles className="w-2.5 h-2.5 text-[#3048D8]" />
                            {sk}
                          </span>
                        ))}
                        {extraCount > 0 && (
                          <span className="px-2 py-0.5 rounded-lg bg-blue-50 text-[#3048D8] text-[11px] font-semibold">
                            +{extraCount}
                          </span>
                        )}
                      </div>
                    )}

                    {/* Availability & Portfolio */}
                    <div className="text-[11px] text-slate-500 flex items-center justify-between gap-2 pt-1 flex-wrap">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3 h-3 text-slate-400" />
                        {student.availability || 'Flexible'}
                      </span>

                      <div className="flex items-center gap-2.5">
                        <span className="inline-flex items-center gap-1 tabular-nums font-semibold text-slate-700">
                          <FolderGit2 className="w-3 h-3 text-[#3048D8]" />
                          {student.portfolioItems?.length || 0}
                        </span>
                        {portfolioUrl && (
                          <a
                            href={portfolioUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 text-[#3048D8] hover:underline font-semibold"
                          >
                            <span>Portfolio</span>
                            <ExternalLink className="w-2.5 h-2.5" />
                          </a>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Card Actions */}
                  <div className="pt-3.5 border-t border-slate-100 flex items-center justify-between gap-2 text-xs">
                    <Link
                      to={`/students/${student.id}`}
                      className="font-semibold text-slate-600 hover:text-[#3048D8] inline-flex items-center gap-1 transition-colors"
                    >
                      <span>View Profile</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>

                    <div className="flex items-center gap-1.5">
                      {student.email && (
                        <a
                          href={`mailto:${student.email}`}
                          title={`Contact ${student.name}`}
                          className="p-2 rounded-xl border border-slate-200 hover:border-blue-300 text-slate-600 hover:text-[#3048D8] transition-colors"
                        >
                          <Mail className="w-3.5 h-3.5" />
                        </a>
                      )}

                      {myLedTeams.length > 0 && (
                        <button
                          type="button"
                          onClick={() => handleOpenInvite(student)}
                          className="px-3.5 py-1.5 bg-[#3048D8] hover:bg-[#253BB8] text-white font-semibold rounded-xl inline-flex items-center gap-1.5 cursor-pointer transition-colors shadow-2xs"
                        >
                          <UserPlus className="w-3.5 h-3.5" />
                          <span>Invite</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Invite Modal */}
        {invitingStudent && (
          <Modal
            isOpen={!!invitingStudent}
            onClose={() => setInvitingStudent(null)}
            title={`Invite ${invitingStudent.name} to Team`}
            description="Send an invitation to add this student to your squad."
          >
            <div className="space-y-4 text-xs">
              <div>
                <label className="block text-xs font-semibold text-slate-800 mb-1.5">
                  Select Team
                </label>
                <select
                  value={targetTeamId}
                  onChange={(e) => setTargetTeamId(e.target.value)}
                  className="w-full text-xs p-2.5 rounded-xl border border-slate-200 bg-white focus:outline-none focus:border-[#3048D8]"
                >
                  {myLedTeams.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name} ({(t.members || []).length} members)
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-800 mb-1.5">
                  Proposed Role
                </label>
                <input
                  type="text"
                  value={proposedRole}
                  onChange={(e) => setProposedRole(e.target.value)}
                  placeholder="e.g. Frontend Developer"
                  className="w-full text-xs p-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-[#3048D8]"
                />
              </div>

              <div className="pt-4 border-t border-slate-100 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setInvitingStudent(null)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSendInvite}
                  className="px-5 py-2 text-xs font-semibold text-white bg-[#3048D8] hover:bg-[#253BB8] rounded-xl shadow-sm cursor-pointer"
                >
                  Send Invitation
                </button>
              </div>
            </div>
          </Modal>
        )}
      </motion.div>
    </MotionConfig>
  );
};
