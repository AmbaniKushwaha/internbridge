import React, { useState, useRef, useEffect } from 'react';
import { NavLink, Link, useNavigate, useLocation } from 'react-router-dom';
import { motion, MotionConfig } from 'motion/react';
import { useApp } from '../../context/AppContext';
import { Avatar } from '../ui/Avatar';
import {
  LayoutDashboard,
  Compass,
  FileText,
  Users,
  UserPlus,
  Briefcase,
  UserCheck,
  Bell,
  PlusCircle,
  FolderGit2,
  ShieldAlert,
  Building,
  LogOut,
  Layers,
  Rocket,
  HelpCircle,
  Settings,
  ChevronUp,
  User,
} from 'lucide-react';

export const Sidebar = ({ role, onNavigate }) => {
  const { notifications, currentUser, currentStudent, logout } = useApp();
  const navigate = useNavigate();
  const location = useLocation();
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const profileMenuRef = useRef(null);

  useEffect(() => {
    setProfileMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const handleOutside = (e) => {
      if (profileMenuRef.current && !profileMenuRef.current.contains(e.target)) {
        setProfileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);
  const unreadCount = notifications.filter(
    (n) => !n.isRead && (!currentUser || n.userId === currentUser.id || n.userId === currentUser._id)
  ).length;

  const studentLinks = [
    { to: '/student/dashboard', label: 'Dashboard', icon: LayoutDashboard, end: true },
    { to: '/projects', label: 'Explore Projects', icon: Compass },
    { to: '/student/applications', label: 'My Applications', icon: FileText },
    { to: '/student/teams', label: 'My Teams', icon: Users },
    { to: '/student/find-teammates', label: 'Find Teammates', icon: UserPlus },
    { to: '/student/notifications', label: 'Notifications', icon: Bell, badge: unreadCount },
    { to: '/student/portfolio', label: 'My Portfolio', icon: FolderGit2 },
    { to: '/student/settings', label: 'Settings', icon: Settings },
  ];

  const businessLinks = [
    { to: '/business/dashboard', label: 'Overview', icon: LayoutDashboard, end: true },
    { to: '/business/projects/new', label: 'Post New Project', icon: PlusCircle },
    { to: '/business/projects', label: 'Active Projects', icon: Briefcase, end: true },
    { to: '/business/applicants', label: 'Applicants', icon: Users, end: true },
    { to: '/business/profile', label: 'Business Profile', icon: Building },
    { to: '/business/notifications', label: 'Notifications', icon: Bell, badge: unreadCount },
    { to: '/how-it-works', label: 'Help & Support', icon: HelpCircle },
  ];

  const adminLinks = [
    { to: '/admin/dashboard', label: 'Platform Console', icon: ShieldAlert, end: true },
    { to: '/projects', label: 'Projects Directory', icon: Compass },
    { to: '/admin/profile', label: 'Admin Profile', icon: UserCheck },
  ];

  // Student Dark Navy (#172044) Sidebar matching reference
  if (role === 'student') {
    return (
      <aside className="w-full h-full bg-[#172044] text-white flex flex-col shrink-0 select-none overflow-y-auto overscroll-contain border-r border-white/10">
        {/* Top Brand Logo */}
        <div className="px-5 h-[70px] flex items-center border-b border-white/10 shrink-0">
          <Link
            to="/"
            onClick={onNavigate}
            className="inline-flex items-center gap-2.5 group"
          >
            <div className="w-8 h-8 rounded-xl bg-[#3048D8] flex items-center justify-center text-white shadow-md shadow-blue-950/40 ring-1 ring-white/20">
              <Layers className="w-4 h-4 text-white" />
            </div>
            <span className="text-lg font-extrabold tracking-tight text-white">
              Intern<span className="text-blue-300">Bridge</span>
            </span>
          </Link>
        </div>

        {/* Navigation Links */}
        <MotionConfig reducedMotion="user">
          <nav className="p-3.5 flex-1 space-y-1">
            {studentLinks.map((link, idx) => {
              const Icon = link.icon;
              const [linkPath, linkQuery] = link.to.split('?');
              const currentQuery = location.search.replace(/^\?/, '');

              return (
                <motion.div
                  key={link.label}
                  initial={{ opacity: 0, x: -6 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.2, delay: idx * 0.025 }}
                >
                  <NavLink
                    to={link.to}
                    end={link.end}
                    onClick={onNavigate}
                    className={({ isActive }) => {
                      const exactActive = linkQuery
                        ? isActive && currentQuery === linkQuery
                        : linkPath === '/student/applications' || linkPath === '/student/profile'
                        ? isActive && currentQuery === ''
                        : isActive;

                      return `group flex items-center justify-between px-3.5 py-2.5 rounded-xl text-[13px] font-medium transition-all duration-200 ${
                        exactActive
                          ? 'bg-[#3048D8] text-white font-semibold shadow-md shadow-blue-950/30'
                          : 'text-slate-200/90 hover:text-white hover:bg-white/10'
                      }`;
                    }}
                  >
                    {({ isActive }) => {
                      const exactActive = linkQuery
                        ? isActive && currentQuery === linkQuery
                        : linkPath === '/student/applications' || linkPath === '/student/profile'
                        ? isActive && currentQuery === ''
                        : isActive;

                      return (
                        <>
                          <div className="flex items-center gap-3 min-w-0">
                            <Icon
                              className={`w-4 h-4 shrink-0 transition-colors ${
                                exactActive ? 'text-white' : 'text-blue-200/80 group-hover:text-white'
                              }`}
                            />
                            <span className="truncate">{link.label}</span>
                          </div>

                          {link.badge !== undefined && link.badge > 0 && (
                            <span className="px-1.5 py-0.5 text-[10px] font-bold bg-rose-500 text-white rounded-full leading-none">
                              {link.badge}
                            </span>
                          )}
                        </>
                      );
                    }}
                  </NavLink>
                </motion.div>
              );
            })}

            {/* Logout Link */}
            <div className="pt-2 mt-2 border-t border-white/10">
              <button
                type="button"
                onClick={() => {
                  logout();
                  if (onNavigate) onNavigate();
                  navigate('/', { replace: true });
                }}
                className="w-full group flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-[13px] font-medium text-rose-200/90 hover:text-white hover:bg-rose-500/20 transition-all duration-200 cursor-pointer"
              >
                <LogOut className="w-4 h-4 shrink-0 text-rose-300 group-hover:text-white transition-colors" />
                <span>Logout</span>
              </button>
            </div>
          </nav>
        </MotionConfig>

        {/* Simple Integrated Bottom Profile Row */}
        <div ref={profileMenuRef} className="px-3 py-2.5 border-t border-white/10 shrink-0 relative">
          {profileMenuOpen && (
            <div className="absolute bottom-full left-3 right-3 mb-1.5 rounded-xl bg-white text-[#101B3C] shadow-xl border border-slate-200/80 py-1.5 z-50">
              {(currentStudent?.id || currentStudent?._id) && (
                <button
                  type="button"
                  onClick={() => {
                    setProfileMenuOpen(false);
                    if (onNavigate) onNavigate();
                    navigate(`/students/${currentStudent.id || currentStudent._id}`);
                  }}
                  className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 hover:text-[#1769F5] transition-colors cursor-pointer"
                >
                  <User className="w-3.5 h-3.5" />
                  <span>View Profile</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  setProfileMenuOpen(false);
                  logout();
                  if (onNavigate) onNavigate();
                  navigate('/', { replace: true });
                }}
                className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Logout</span>
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={() => setProfileMenuOpen((prev) => !prev)}
            aria-expanded={profileMenuOpen}
            className="w-full flex items-center justify-between gap-2.5 px-2 py-1.5 rounded-lg hover:bg-white/10 transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <Avatar
                src={currentUser?.avatar}
                name={currentUser?.name || 'Student'}
                size="sm"
              />
              <div className="min-w-0 text-left">
                <div className="text-xs font-semibold text-white truncate leading-tight">
                  {currentUser?.name || 'Student'}
                </div>
                <div className="text-[11px] text-blue-200/75 capitalize leading-tight mt-0.5">
                  {currentUser?.role || 'Student'}
                </div>
              </div>
            </div>
            <ChevronUp
              className={`w-3.5 h-3.5 text-blue-200/70 shrink-0 transition-transform duration-200 ${
                profileMenuOpen ? 'rotate-180 text-white' : ''
              }`}
            />
          </button>
        </div>
      </aside>
    );
  }

  // Business Dark Navy (#101B3C) Sidebar matching Business Dashboard
  if (role === 'business') {
    return (
      <aside className="w-full h-full bg-[#101B3C] text-white flex flex-col shrink-0 select-none overflow-y-auto overscroll-contain border-r border-white/10">
        {/* Top Brand Logo */}
        <div className="px-5 h-[70px] flex items-center border-b border-white/10 shrink-0">
          <Link to="/" onClick={onNavigate} className="inline-flex items-center gap-2.5 group">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#1769F5] via-[#5942E8] to-[#7138E8] flex items-center justify-center text-white shadow-md shadow-indigo-950/50 ring-1 ring-white/20">
              <Layers className="w-4 h-4 text-white" />
            </div>
            <span className="text-lg font-extrabold tracking-tight text-white">
              Intern
              <span className="bg-gradient-to-r from-sky-300 to-violet-300 bg-clip-text text-transparent">
                Bridge
              </span>
            </span>
          </Link>
        </div>

        {/* Navigation Links */}
        <nav className="p-3.5 flex-1 space-y-1">
          {businessLinks.map((link) => {
            const Icon = link.icon;
            return (
              <NavLink
                key={link.label}
                to={link.to}
                end={link.end}
                onClick={onNavigate}
                className={({ isActive }) =>
                  `group flex items-center justify-between px-3.5 py-2.5 rounded-xl text-[13px] font-medium transition-all duration-200 ${
                    isActive
                      ? 'bg-gradient-to-r from-[#1769F5] via-[#3158ED] to-[#7138E8] text-white font-semibold shadow-md shadow-indigo-950/40'
                      : 'text-slate-200/85 hover:text-white hover:bg-white/10'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <div className="flex items-center gap-3 min-w-0">
                      <Icon
                        className={`w-4 h-4 shrink-0 ${
                          isActive ? 'text-white' : 'text-blue-200/80 group-hover:text-white'
                        }`}
                      />
                      <span className="truncate">{link.label}</span>
                    </div>

                    {link.badge !== undefined && link.badge > 0 && (
                      <span className="px-1.5 py-0.5 text-[10px] font-bold bg-rose-500 text-white rounded-full leading-none">
                        {link.badge}
                      </span>
                    )}
                  </>
                )}
              </NavLink>
            );
          })}

          <div className="pt-2 mt-2 border-t border-white/10">
            <button
              type="button"
              onClick={() => {
                logout();
                if (onNavigate) onNavigate();
                navigate('/', { replace: true });
              }}
              className="w-full group flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-[13px] font-medium text-rose-200/90 hover:text-white hover:bg-rose-500/20 transition-all duration-200 cursor-pointer"
            >
              <LogOut className="w-4 h-4 shrink-0 text-rose-300 group-hover:text-white" />
              <span>Sign Out</span>
            </button>
          </div>
        </nav>

        {/* Bottom Business CTA Card */}
        <div className="p-3.5 shrink-0">
          <div className="rounded-2xl bg-gradient-to-br from-[#192858] via-[#263377] to-[#5942E8]/80 border border-white/15 p-4 space-y-2.5">
            <div className="w-8 h-8 rounded-xl bg-white/15 flex items-center justify-center text-sky-200">
              <Rocket className="w-4 h-4" />
            </div>
            <div>
              <div className="text-xs font-bold text-white">Hire Student Squads</div>
              <p className="text-[11px] text-blue-100/80 leading-relaxed mt-0.5">
                Launch a scoped brief and review matched college builders.
              </p>
            </div>
            <Link
              to="/business/projects/new"
              onClick={onNavigate}
              className="block w-full text-center py-2 rounded-xl bg-white text-[#101B3C] hover:bg-blue-50 text-[11px] font-bold transition-colors"
            >
              Post New Project
            </Link>
          </div>
        </div>
      </aside>
    );
  }

  // Existing Admin Sidebar preserved
  const links = adminLinks;

  return (
    <aside className="w-64 bg-white border-r border-slate-200/90 h-[calc(100vh-4rem)] flex flex-col shrink-0 select-none overflow-y-auto overscroll-contain">
      <div className="p-4 flex-1 space-y-1">
        <div className="text-[10px] font-bold text-slate-400 tracking-wider uppercase px-3 py-2">
          {role === 'business' ? 'Business Console' : 'Administration'}
        </div>

        {links.map((link) => {
          const Icon = link.icon;
          return (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              onClick={onNavigate}
              className={({ isActive }) =>
                `group relative flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                  isActive
                    ? 'bg-indigo-50 text-indigo-700 shadow-2xs font-bold'
                    : link.highlight
                    ? 'text-teal-800 bg-teal-50 hover:bg-teal-100/80 font-bold border border-teal-200/60'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Icon
                      className={`w-4 h-4 shrink-0 transition-colors ${
                        isActive
                          ? 'text-indigo-600'
                          : link.highlight
                          ? 'text-teal-700'
                          : 'text-slate-400 group-hover:text-slate-600'
                      }`}
                    />
                    <span className="truncate">{link.label}</span>
                  </div>

                  {link.badge !== undefined && link.badge > 0 && (
                    <span className="px-1.5 py-0.2 text-[10px] font-bold bg-rose-500 text-white rounded-full leading-relaxed shadow-2xs">
                      {link.badge}
                    </span>
                  )}

                  {isActive && (
                    <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-5 bg-indigo-600 rounded-r-full" />
                  )}
                </>
              )}
            </NavLink>
          );
        })}
      </div>

      <div className="p-3 m-3 border border-slate-200/80 bg-slate-50/70 rounded-2xl">
        <NavLink
          to="/profile"
          onClick={onNavigate}
          className="flex items-center gap-2.5 min-w-0 hover:opacity-85 transition-opacity cursor-pointer group"
        >
          <Avatar
            src={currentUser?.avatar}
            name={currentUser?.name || 'User'}
            size="sm"
            rounded="rounded-lg"
          />
          <div className="min-w-0 flex-1">
            <div className="text-xs font-bold text-slate-900 truncate group-hover:text-indigo-600 transition-colors">
              {currentUser?.name}
            </div>
            <div className="text-[11px] text-slate-500 capitalize truncate">
              {role} Console · Profile
            </div>
          </div>
        </NavLink>
        <button
          onClick={() => {
            logout();
            navigate('/', { replace: true });
          }}
          className="mt-2.5 w-full flex items-center justify-center gap-1.5 py-1.5 text-[11px] font-semibold text-rose-600 hover:text-rose-700 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer border border-rose-200/60"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Sign Out</span>
        </button>
      </div>
    </aside>
  );
};
