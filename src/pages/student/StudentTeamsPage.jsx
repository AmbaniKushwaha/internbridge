import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { motion, MotionConfig } from 'motion/react';
import { useApp } from '../../context/AppContext';
import {
  Users,
  PlusCircle,
  UserPlus,
  Sparkles,
  Crown,
  Eye,
  Settings2,
  LogOut,
  Calendar,
  Briefcase,
  Activity,
  CheckCircle2,
  Clock,
  ShieldCheck,
  RefreshCw,
  AlertCircle,
  ArrowRight,
} from 'lucide-react';
import { Avatar } from '../../components/ui/Avatar';
import { AvatarGroup } from '../../components/ui/AvatarGroup';
import { Modal } from '../../components/common/Modal';

export const StudentTeamsPage = () => {
  const {
    teams,
    currentStudent,
    students,
    applications,
    projects,
    leaveTeam,
    respondToJoinRequest,
    refreshData,
    addToast,
  } = useApp();

  const student = currentStudent || students[0];
  const [selectedTeam, setSelectedTeam] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [apiError, setApiError] = useState('');

  const myTeams = useMemo(() => {
    return teams.filter(
      (t) =>
        t.leaderId === student?.id ||
        t.leaderId === student?._id ||
        t.leaderId === student?.userId ||
        (t.members || []).some(
          (m) =>
            m.studentId === student?.id ||
            m.studentId === student?._id ||
            m.studentId === student?.userId
        )
    );
  }, [teams, student]);

  // Real statistics derived from backend/context data
  const stats = useMemo(() => {
    const totalTeams = myTeams.length;
    const activeTeams = myTeams.filter((t) => t.status !== 'Inactive' && t.status !== 'Archived').length;
    const totalMembers = myTeams.reduce((sum, t) => sum + (t.members?.length || 0), 0);
    const pendingInvitations = myTeams.reduce(
      (sum, t) => sum + (t.pendingJoinRequests?.length || 0),
      0
    );
    return { totalTeams, activeTeams, totalMembers, pendingInvitations };
  }, [myTeams]);

  const handleRetry = async () => {
    setApiError('');
    setIsLoading(true);
    try {
      if (typeof refreshData === 'function') {
        await refreshData();
      }
    } catch (err) {
      setApiError(err?.message || 'Unable to load your teams right now.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleLeaveTeam = (team) => {
    if (typeof leaveTeam !== 'function') return;
    leaveTeam(team.id);
    if (selectedTeam?.id === team.id) {
      setSelectedTeam(null);
    }
    addToast('Left Team', `You have left ${team.name}.`, 'info');
  };

  const isTeamLeader = (team) =>
    team.leaderId === student?.id ||
    team.leaderId === student?._id ||
    team.leaderId === student?.userId;

  const isTeamMember = (team) =>
    (team.members || []).some(
      (m) =>
        m.studentId === student?.id ||
        m.studentId === student?._id ||
        m.studentId === student?.userId
    );

  // Team projects derived from real applications submitted by the team
  const getTeamProjects = (team) => {
    return applications
      .filter(
        (a) =>
          a.applicantType === 'team' &&
          (a.teamId === team.id || a.teamId === team._id)
      )
      .map((app) => {
        const proj = projects.find((p) => p.id === app.projectId || p._id === app.projectId);
        return {
          ...app,
          projectTitle: proj?.title || app.projectTitle || 'Project Brief',
          businessName: proj?.businessName || app.businessName || 'Business Client',
          category: proj?.category || 'Project',
        };
      });
  };

  return (
    <MotionConfig reducedMotion="user">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="space-y-6"
      >
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-[#172044] tracking-tight">
              My Teams
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Manage your squads, collaborate with teammates and track team activities.
            </p>
          </div>

          <div className="flex items-center gap-2.5 flex-wrap shrink-0">
            <Link
              to="/student/find-teammates"
              className="px-4 py-2.5 bg-white hover:bg-blue-50/70 text-slate-700 border border-slate-200 hover:border-blue-300 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 transition-all shadow-2xs"
            >
              <UserPlus className="w-4 h-4 text-[#3048D8]" />
              <span>Find Teammates</span>
            </Link>
            <Link
              to="/student/teams/create"
              className="px-4 py-2.5 bg-[#3048D8] hover:bg-[#253BB8] text-white rounded-xl text-xs font-bold inline-flex items-center gap-1.5 shadow-sm shadow-blue-900/15 transition-all"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Create New Team</span>
            </Link>
          </div>
        </div>

        {/* 4 Statistics Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white rounded-2xl border border-slate-200/80 p-4 sm:p-5 shadow-2xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500">Total Teams</span>
              <div className="w-8 h-8 rounded-xl bg-blue-50 text-[#3048D8] flex items-center justify-center">
                <Users className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-2.5 text-2xl font-extrabold text-[#172044] tabular-nums">
              {stats.totalTeams}
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200/80 p-4 sm:p-5 shadow-2xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500">Active Teams</span>
              <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <CheckCircle2 className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-2.5 text-2xl font-extrabold text-[#172044] tabular-nums">
              {stats.activeTeams}
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200/80 p-4 sm:p-5 shadow-2xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500">Total Team Members</span>
              <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                <UserPlus className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-2.5 text-2xl font-extrabold text-[#172044] tabular-nums">
              {stats.totalMembers}
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200/80 p-4 sm:p-5 shadow-2xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500">Pending Invitations</span>
              <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
                <Clock className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-2.5 text-2xl font-extrabold text-[#172044] tabular-nums">
              {stats.pendingInvitations}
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
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {[1, 2].map((i) => (
              <div
                key={i}
                className="bg-white rounded-2xl border border-slate-200/80 p-6 space-y-4 animate-pulse"
              >
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-slate-200" />
                  <div className="space-y-2 flex-1">
                    <div className="h-4 bg-slate-200 rounded w-1/2" />
                    <div className="h-3 bg-slate-100 rounded w-1/3" />
                  </div>
                </div>
                <div className="h-3 bg-slate-100 rounded w-full" />
                <div className="h-3 bg-slate-100 rounded w-4/5" />
              </div>
            ))}
          </div>
        ) : myTeams.length === 0 ? (
          /* Empty State */
          <div className="bg-white rounded-2xl border border-slate-200/85 p-10 sm:p-12 text-center space-y-4 shadow-2xs">
            <div className="w-14 h-14 rounded-2xl bg-blue-50 border border-blue-100 text-[#3048D8] flex items-center justify-center mx-auto">
              <Users className="w-7 h-7" />
            </div>
            <div className="space-y-1.5">
              <h3 className="text-base font-bold text-[#172044]">No Teams Joined Yet</h3>
              <p className="text-xs sm:text-sm text-slate-500 max-w-md mx-auto leading-relaxed">
                Form a squad with classmates or fellow builders to apply together for multi-disciplinary business projects.
              </p>
            </div>
            <div className="flex items-center justify-center gap-3 flex-wrap pt-1">
              <Link
                to="/student/teams/create"
                className="inline-flex items-center gap-1.5 px-5 py-2.5 bg-[#3048D8] hover:bg-[#253BB8] text-white text-xs font-bold rounded-xl shadow-sm transition-colors"
              >
                <PlusCircle className="w-4 h-4" />
                <span>Create New Team</span>
              </Link>
              <Link
                to="/student/find-teammates"
                className="inline-flex items-center gap-1.5 px-5 py-2.5 bg-white border border-slate-200 hover:border-blue-300 text-slate-700 text-xs font-semibold rounded-xl transition-colors"
              >
                <UserPlus className="w-4 h-4 text-[#3048D8]" />
                <span>Find Teammates</span>
              </Link>
            </div>
          </div>
        ) : (
          /* Team Cards Grid */
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {myTeams.map((team) => {
              const leader = isTeamLeader(team);
              const member = isTeamMember(team);
              const members = team.members || [];
              const combinedSkills = team.combinedSkills || [];
              const pendingRequests = team.pendingJoinRequests || [];
              const teamStatus = team.status || 'Active';
              const createdLabel = team.createdAt
                ? new Date(team.createdAt).toLocaleDateString('en-IN', {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric',
                  })
                : null;

              return (
                <div
                  key={team.id}
                  className="bg-white rounded-2xl border border-slate-200/85 p-5 sm:p-6 shadow-2xs flex flex-col justify-between space-y-5 hover:border-blue-300 hover:shadow-md transition-all"
                >
                  <div className="space-y-4">
                    {/* Card Header */}
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3.5 min-w-0">
                        <Avatar
                          src={team.avatar}
                          name={team.name}
                          size="md"
                          rounded="rounded-xl"
                        />
                        <div className="min-w-0">
                          <button
                            type="button"
                            onClick={() => setSelectedTeam(team)}
                            className="text-base font-bold text-[#172044] hover:text-[#3048D8] transition-colors block truncate text-left cursor-pointer"
                          >
                            {team.name}
                          </button>
                          <div className="flex items-center flex-wrap gap-x-2 gap-y-0.5 text-xs text-slate-500 mt-0.5">
                            <span className="inline-flex items-center gap-1 truncate">
                              <Crown className="w-3 h-3 text-amber-500 shrink-0" />
                              Lead: <strong className="text-slate-700">{team.leaderName || 'Team Leader'}</strong>
                            </span>
                            <span>&middot;</span>
                            <span className="tabular-nums">{members.length} members</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-col items-end gap-1.5 shrink-0">
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200/80">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                          {teamStatus}
                        </span>
                        {leader && (
                          <span className="text-[10px] font-bold text-[#3048D8] bg-blue-50 border border-blue-200/80 px-2.5 py-0.5 rounded-full">
                            Team Leader
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Description */}
                    <p className="text-xs sm:text-[13px] text-slate-600 line-clamp-2 leading-relaxed">
                      {team.description || 'Collaborative student squad ready for real-world business projects.'}
                    </p>

                    {/* Members Row & Created Date */}
                    <div className="border-t border-slate-100 pt-3.5 flex items-center justify-between gap-3 flex-wrap">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <AvatarGroup avatars={members} size="sm" max={4} />
                        <span className="text-xs text-slate-500 truncate max-w-[180px]">
                          {members.map((m) => (m.name || 'Member').split(' ')[0]).join(', ')}
                        </span>
                      </div>

                      {createdLabel && (
                        <span className="text-[11px] text-slate-400 inline-flex items-center gap-1 shrink-0">
                          <Calendar className="w-3 h-3" />
                          Created {createdLabel}
                        </span>
                      )}
                    </div>

                    {/* Combined Skills */}
                    {combinedSkills.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {combinedSkills.slice(0, 5).map((sk) => (
                          <span
                            key={sk}
                            className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg bg-[#F7F9FD] text-slate-700 text-[11px] font-medium border border-slate-200/80"
                          >
                            <Sparkles className="w-2.5 h-2.5 text-[#3048D8]" />
                            {sk}
                          </span>
                        ))}
                        {combinedSkills.length > 5 && (
                          <span className="px-2 py-0.5 rounded-lg bg-blue-50 text-[#3048D8] text-[11px] font-semibold">
                            +{combinedSkills.length - 5}
                          </span>
                        )}
                      </div>
                    )}

                    {/* Leader Pending Requests Alert */}
                    {leader && pendingRequests.length > 0 && (
                      <div className="p-3 bg-amber-50/90 rounded-xl border border-amber-200 flex items-center justify-between gap-2 text-xs text-amber-900">
                        <span className="font-medium">
                          {pendingRequests.length} pending join request(s)
                        </span>
                        <button
                          type="button"
                          onClick={() => setSelectedTeam(team)}
                          className="font-bold underline text-amber-800 shrink-0 cursor-pointer"
                        >
                          Review Now &rarr;
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Card Actions */}
                  <div className="pt-3.5 border-t border-slate-100 flex items-center justify-between gap-2 flex-wrap text-xs">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setSelectedTeam(team)}
                        className="px-3.5 py-2 rounded-xl bg-[#F7F9FD] hover:bg-blue-50 text-[#172044] hover:text-[#3048D8] border border-slate-200/80 font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>View Team</span>
                      </button>

                      {leader && (
                        <Link
                          to={`/student/teams/${team.id}`}
                          className="px-3.5 py-2 rounded-xl bg-[#3048D8] hover:bg-[#253BB8] text-white font-semibold inline-flex items-center gap-1.5 transition-colors shadow-2xs"
                        >
                          <Settings2 className="w-3.5 h-3.5" />
                          <span>Manage Team</span>
                        </Link>
                      )}
                    </div>

                    {member && !leader && typeof leaveTeam === 'function' && (
                      <button
                        type="button"
                        onClick={() => handleLeaveTeam(team)}
                        className="px-3 py-2 rounded-xl text-rose-600 hover:bg-rose-50 font-semibold inline-flex items-center gap-1 transition-colors cursor-pointer"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        <span>Leave Team</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Team Details Modal */}
        {selectedTeam && (
          <Modal
            isOpen={!!selectedTeam}
            onClose={() => setSelectedTeam(null)}
            title={selectedTeam.name}
            description={selectedTeam.visibility || 'Team Workspace Details'}
            maxWidth="2xl"
          >
            {(() => {
              const liveTeam = teams.find((t) => t.id === selectedTeam.id) || selectedTeam;
              const leader = isTeamLeader(liveTeam);
              const member = isTeamMember(liveTeam);
              const members = liveTeam.members || [];
              const teamProjects = getTeamProjects(liveTeam);
              const pendingRequests = liveTeam.pendingJoinRequests || [];

              return (
                <div className="space-y-5 text-xs">
                  {/* Team Information */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-2xl bg-[#F7F9FD] border border-slate-200/80">
                    <div className="flex items-center gap-3.5 min-w-0">
                      <Avatar
                        src={liveTeam.avatar}
                        name={liveTeam.name}
                        size="lg"
                        rounded="rounded-2xl"
                      />
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="text-sm font-bold text-[#172044]">{liveTeam.name}</h3>
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                            {liveTeam.status || 'Active'}
                          </span>
                        </div>
                        <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                          {liveTeam.description || 'No description provided.'}
                        </p>
                        <div className="text-[11px] text-slate-500 mt-1.5">
                          Leader: <strong className="text-slate-800">{liveTeam.leaderName || 'Team Leader'}</strong>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Member Profiles & Roles */}
                  <div className="space-y-2.5">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                      <Users className="w-3.5 h-3.5 text-[#3048D8]" />
                      <span>Members &amp; Roles ({members.length})</span>
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {members.map((m) => (
                        <Link
                          key={m.studentId || m.name}
                          to={m.studentId ? `/students/${m.studentId}` : '#'}
                          className="p-3 rounded-xl border border-slate-200/80 bg-white hover:border-blue-300 flex items-center gap-3 transition-colors"
                        >
                          <Avatar src={m.avatar} name={m.name} size="sm" rounded="rounded-xl" />
                          <div className="min-w-0 flex-1">
                            <div className="font-bold text-[#172044] truncate flex items-center gap-1.5">
                              <span className="truncate">{m.name}</span>
                              {m.isLeader && (
                                <ShieldCheck className="w-3.5 h-3.5 text-[#3048D8] shrink-0" />
                              )}
                            </div>
                            <div className="text-[11px] text-slate-500 truncate">{m.role || 'Team Contributor'}</div>
                          </div>
                        </Link>
                      ))}
                    </div>
                  </div>

                  {/* Skills */}
                  {(liveTeam.combinedSkills || []).length > 0 && (
                    <div className="space-y-2">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                        Team Skills
                      </h4>
                      <div className="flex flex-wrap gap-1.5">
                        {liveTeam.combinedSkills.map((sk) => (
                          <span
                            key={sk}
                            className="px-2.5 py-1 rounded-lg bg-blue-50/70 text-[#3048D8] border border-blue-100 text-[11px] font-semibold"
                          >
                            {sk}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Team Projects */}
                  <div className="space-y-2">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                      <Briefcase className="w-3.5 h-3.5 text-[#3048D8]" />
                      <span>Team Projects ({teamProjects.length})</span>
                    </h4>
                    {teamProjects.length === 0 ? (
                      <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/70 text-slate-500 text-xs">
                        This team has not submitted any project applications yet.
                      </div>
                    ) : (
                      <div className="space-y-2">
                        {teamProjects.map((tp) => (
                          <Link
                            key={tp.id}
                            to={`/projects/${tp.projectId}`}
                            className="p-3 rounded-xl border border-slate-200/80 bg-white hover:border-blue-300 flex items-center justify-between gap-3 transition-colors"
                          >
                            <div className="min-w-0">
                              <div className="font-bold text-[#172044] truncate">{tp.projectTitle}</div>
                              <div className="text-[11px] text-slate-500 truncate">{tp.businessName}</div>
                            </div>
                            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-blue-50 text-[#3048D8] border border-blue-100 shrink-0">
                              {tp.status}
                            </span>
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Team Activity (Pending Join Requests & Completed Projects) */}
                  <div className="space-y-2">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                      <Activity className="w-3.5 h-3.5 text-[#3048D8]" />
                      <span>Team Activity</span>
                    </h4>
                    <div className="p-3.5 rounded-xl bg-[#F7F9FD] border border-slate-200/80 space-y-2.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-slate-600">Completed Projects</span>
                        <span className="font-bold text-[#172044] tabular-nums">
                          {liveTeam.completedProjectsCount || 0}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-slate-600">Open Positions</span>
                        <span className="font-bold text-[#172044] tabular-nums">
                          {liveTeam.openPositions?.length || 0}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-slate-600">Pending Join Requests</span>
                        <span className="font-bold text-[#172044] tabular-nums">
                          {pendingRequests.length}
                        </span>
                      </div>

                      {leader && pendingRequests.length > 0 && (
                        <div className="pt-2 border-t border-slate-200/70 space-y-2">
                          {pendingRequests.map((req) => (
                            <div
                              key={req.studentId}
                              className="flex items-center justify-between gap-2 bg-white p-2.5 rounded-xl border border-slate-200/80"
                            >
                              <div className="flex items-center gap-2 min-w-0">
                                <Avatar src={req.studentAvatar} name={req.studentName} size="xs" rounded="rounded-lg" />
                                <span className="font-semibold text-[#172044] truncate">
                                  {req.studentName}
                                </span>
                              </div>
                              <div className="flex items-center gap-1.5 shrink-0">
                                <button
                                  type="button"
                                  onClick={() => respondToJoinRequest(liveTeam.id, req.studentId, true)}
                                  className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-semibold cursor-pointer"
                                >
                                  Accept
                                </button>
                                <button
                                  type="button"
                                  onClick={() => respondToJoinRequest(liveTeam.id, req.studentId, false)}
                                  className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-semibold cursor-pointer"
                                >
                                  Decline
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Modal Footer Actions */}
                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-3 flex-wrap">
                    {member && !leader && typeof leaveTeam === 'function' ? (
                      <button
                        type="button"
                        onClick={() => handleLeaveTeam(liveTeam)}
                        className="px-3.5 py-2 rounded-xl text-rose-600 hover:bg-rose-50 font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        <span>Leave Team</span>
                      </button>
                    ) : (
                      <span />
                    )}

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setSelectedTeam(null)}
                        className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100 font-semibold cursor-pointer"
                      >
                        Close
                      </button>
                      <Link
                        to={`/student/teams/${liveTeam.id}`}
                        className="px-4 py-2 rounded-xl bg-[#3048D8] hover:bg-[#253BB8] text-white font-semibold inline-flex items-center gap-1.5"
                      >
                        <span>{leader ? 'Manage Full Team' : 'Open Team Page'}</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })()}
          </Modal>
        )}
      </motion.div>
    </MotionConfig>
  );
};
