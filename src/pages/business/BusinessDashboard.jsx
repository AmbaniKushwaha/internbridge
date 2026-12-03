import React, { useState, useMemo, useRef, useEffect } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence, MotionConfig } from 'motion/react';
import { useApp } from '../../context/AppContext';
import { formatINR } from '../../utils/matching';
import { Avatar } from '../../components/ui/Avatar';
import { AnimatedCounter } from '../../components/ui/AnimatedCounter';
import { ToastContainer } from '../../components/common/Toast';
import {
  LayoutDashboard,
  PlusCircle,
  Briefcase,
  Building,
  Bell,
  HelpCircle,
  LogOut,
  Search,
  ChevronDown,
  Menu,
  Users,
  Clock,
  CheckCircle2,
  ArrowRight,
  Layers,
  MapPin,
  Sparkles,
  FileText,
  User as UserIcon,
  Calendar,
} from 'lucide-react';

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

const getProjectStatusBadge = (status) => {
  switch (status) {
    case 'Open':
      return 'bg-emerald-50 text-emerald-700 border-emerald-200/80';
    case 'Under Review':
      return 'bg-blue-50 text-[#1769F5] border-blue-200/80';
    case 'Selected':
      return 'bg-indigo-50 text-[#5942E8] border-indigo-200/80';
    case 'Closed':
      return 'bg-slate-100 text-slate-600 border-slate-200/80';
    default:
      return 'bg-amber-50 text-amber-800 border-amber-200/80';
  }
};

const getApplicationStatusBadge = (status) => {
  switch (status) {
    case 'Selected':
    case 'Accepted':
      return 'bg-emerald-50 text-emerald-700 border-emerald-200/80';
    case 'Shortlisted':
      return 'bg-violet-50 text-[#7138E8] border-violet-200/80';
    case 'Under Review':
      return 'bg-blue-50 text-[#1769F5] border-blue-200/80';
    case 'Rejected':
      return 'bg-rose-50 text-rose-700 border-rose-200/80';
    default:
      return 'bg-amber-50 text-amber-800 border-amber-200/80';
  }
};

export const BusinessDashboard = () => {
  const {
    currentBusiness,
    businesses,
    projects,
    applications,
    notifications,
    currentUser,
    logout,
  } = useApp();
  const navigate = useNavigate();

  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const topBarRef = useRef(null);

  useEffect(() => {
    const handleOutside = (e) => {
      if (topBarRef.current && !topBarRef.current.contains(e.target)) {
        setNotifOpen(false);
        setProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const business = currentBusiness || businesses[0] || null;
  const isHydrating = !business && !currentUser;

  // Projects posted by this business
  const myProjects = useMemo(() => {
    if (!business && !currentUser) return [];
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

  const activeProjects = useMemo(
    () => myProjects.filter((p) => p.status === 'Open' || p.status === 'Under Review'),
    [myProjects]
  );

  const awaitingSelection = useMemo(
    () =>
      myProjects.filter(
        (p) => (p.applicantCount || 0) > 0 && p.status !== 'Selected' && p.status !== 'Closed'
      ),
    [myProjects]
  );

  const completedSelectedCount = useMemo(
    () => myProjects.filter((p) => p.status === 'Selected' || p.status === 'Completed').length,
    [myProjects]
  );

  // Applications received across all projects of this business
  const myApplications = useMemo(() => {
    if (!business && !currentUser) return [];
    return applications.filter(
      (a) =>
        a.businessId === business?.id ||
        a.businessId === business?._id ||
        myProjectIds.has(a.projectId)
    );
  }, [applications, business, currentUser, myProjectIds]);

  const recentApplications = useMemo(() => {
    return [...myApplications]
      .sort((a, b) => new Date(b.appliedDate).getTime() - new Date(a.appliedDate).getTime())
      .slice(0, 5);
  }, [myApplications]);

  // Search filter for posted projects on dashboard
  const visibleProjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return myProjects.slice(0, 5);
    return myProjects
      .filter(
        (p) =>
          (p.title || '').toLowerCase().includes(q) ||
          (p.category || '').toLowerCase().includes(q) ||
          (p.status || '').toLowerCase().includes(q)
      )
      .slice(0, 5);
  }, [myProjects, searchQuery]);

  // Notifications for current business user
  const userNotifs = useMemo(
    () =>
      notifications.filter(
        (n) => !currentUser || n.userId === currentUser.id || n.userId === currentUser._id
      ),
    [notifications, currentUser]
  );
  const unreadCount = useMemo(
    () => userNotifs.filter((n) => !n.isRead).length,
    [userNotifs]
  );

  const sidebarLinks = [
    { to: '/business/dashboard', label: 'Overview', icon: LayoutDashboard, end: true },
    { to: '/business/projects/new', label: 'Post New Project', icon: PlusCircle },
    { to: '/business/projects', label: 'Active Projects', icon: Briefcase, end: true },
    { to: '/business/applicants', label: 'Applicants', icon: Users, end: true },
    { to: '/business/profile', label: 'Business Profile', icon: Building },
    { to: '/business/notifications', label: 'Notifications', icon: Bell, badge: unreadCount },
    { to: '/how-it-works', label: 'Help & Support', icon: HelpCircle },
  ];

  const handleLogout = () => {
    setMobileSidebarOpen(false);
    logout();
    navigate('/', { replace: true });
  };

  const renderSidebarContent = (onNavigate) => (
    <aside className="w-full h-full bg-[#101B3C] text-white flex flex-col shrink-0 select-none overflow-y-auto overscroll-contain border-r border-white/10">
      {/* Top Brand Logo with Electric-Blue to Violet Gradient */}
      <div className="px-5 h-[70px] flex items-center border-b border-white/10 shrink-0">
        <Link to="/" onClick={onNavigate} className="inline-flex items-center gap-2.5 group">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#1769F5] via-[#5942E8] to-[#7138E8] flex items-center justify-center text-white shadow-md shadow-indigo-950/50 ring-1 ring-white/20 group-hover:scale-105 transition-transform">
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
        {sidebarLinks.map((link) => {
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
                      className={`w-4 h-4 shrink-0 transition-colors ${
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

        {/* Sign Out */}
        <div className="pt-2 mt-2 border-t border-white/10">
          <button
            type="button"
            onClick={handleLogout}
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
            <Sparkles className="w-4 h-4" />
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

  const companyName = business?.name || currentUser?.name || 'Business Partner';

  return (
    <MotionConfig reducedMotion="user">
      <div className="h-dvh w-full flex overflow-hidden bg-[#F7F9FF] text-[#111827] selection:bg-[#5942E8] selection:text-white">
        {/* Fixed Desktop Left Sidebar */}
        <div className="hidden lg:flex lg:w-[252px] shrink-0 h-dvh z-30">
          {renderSidebarContent(undefined)}
        </div>

        {/* Mobile / Tablet Slide-Out Sidebar Drawer */}
        <AnimatePresence>
          {mobileSidebarOpen && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="lg:hidden fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-xs flex"
              onClick={() => setMobileSidebarOpen(false)}
            >
              <motion.div
                initial={{ x: -260 }}
                animate={{ x: 0 }}
                exit={{ x: -260 }}
                transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                className="w-[252px] h-full shadow-2xl flex flex-col"
                onClick={(e) => e.stopPropagation()}
              >
                {renderSidebarContent(() => setMobileSidebarOpen(false))}
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Right Column: Sticky Navbar + Scrollable Main Content + Natural Dark Navy Footer */}
        <div className="flex-1 min-w-0 min-h-0 h-dvh flex flex-col overflow-hidden">
          {/* Sticky White Navbar with Backdrop Blur */}
          <header
            ref={topBarRef}
            className="h-[70px] shrink-0 bg-white/90 backdrop-blur-md border-b border-slate-200/80 px-4 sm:px-6 lg:px-7 flex items-center justify-between gap-4 z-30"
          >
            <div className="flex items-center gap-3 flex-1 min-w-0">
              <button
                type="button"
                onClick={() => setMobileSidebarOpen(true)}
                className="lg:hidden p-2 rounded-xl text-[#64748B] hover:text-[#111827] hover:bg-slate-100 cursor-pointer transition-colors"
                aria-label="Open business menu"
              >
                <Menu className="w-5 h-5" />
              </button>

              {/* Mobile / Tablet Logo */}
              <Link to="/" className="lg:hidden inline-flex items-center gap-2 shrink-0">
                <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-[#1769F5] to-[#7138E8] flex items-center justify-center text-white">
                  <Layers className="w-3.5 h-3.5" />
                </div>
                <span className="text-sm font-extrabold text-[#101B3C]">
                  Intern<span className="text-[#3158ED]">Bridge</span>
                </span>
              </Link>

              {/* Search Bar with Focus Animation */}
              <div className="relative flex-1 max-w-md hidden sm:block">
                <Search className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search posted projects by title, category, or status..."
                  className="w-full pl-10 pr-4 py-2 text-xs sm:text-sm rounded-xl bg-[#F7F9FF] border border-slate-200/90 text-[#111827] placeholder:text-[#64748B]/75 focus:bg-white focus:outline-none focus:border-[#5942E8] focus:ring-4 focus:ring-indigo-500/10 transition-all duration-200"
                />
              </div>
            </div>

            {/* Right: Notification Bell & Business Profile Dropdown */}
            <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
              {/* Notification Bell */}
              <div className="relative">
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.94 }}
                  onClick={() => {
                    setNotifOpen((prev) => !prev);
                    setProfileOpen(false);
                  }}
                  aria-label="View notifications"
                  className="p-2 rounded-xl text-[#64748B] hover:text-[#3158ED] hover:bg-indigo-50/70 relative cursor-pointer transition-colors"
                >
                  <Bell className="w-5 h-5" />
                  {unreadCount > 0 && (
                    <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-gradient-to-r from-[#1769F5] to-[#7138E8] text-white text-[10px] font-bold flex items-center justify-center ring-2 ring-white">
                      {unreadCount}
                    </span>
                  )}
                </motion.button>

                <AnimatePresence>
                  {notifOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.97 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 6, scale: 0.97 }}
                      transition={{ duration: 0.16 }}
                      className="absolute right-0 mt-2 w-80 bg-white rounded-2xl shadow-xl border border-slate-200 py-2 z-50"
                    >
                      <div className="px-4 py-2 border-b border-slate-100 flex items-center justify-between">
                        <span className="text-xs font-bold text-[#111827]">Notifications</span>
                        <Link
                          to="/business/notifications"
                          onClick={() => setNotifOpen(false)}
                          className="text-[11px] font-semibold text-[#3158ED] hover:underline"
                        >
                          View all
                        </Link>
                      </div>
                      <div className="max-h-64 overflow-y-auto divide-y divide-slate-100">
                        {userNotifs.length === 0 ? (
                          <div className="py-6 text-center text-xs text-[#64748B]">
                            No notifications yet
                          </div>
                        ) : (
                          userNotifs.slice(0, 5).map((n) => (
                            <Link
                              key={n.id}
                              to={n.link || '/business/notifications'}
                              onClick={() => setNotifOpen(false)}
                              className={`block px-4 py-2.5 text-xs hover:bg-slate-50 transition-colors ${
                                !n.isRead ? 'bg-indigo-50/40' : ''
                              }`}
                            >
                              <div className="font-semibold text-[#111827] truncate">{n.title}</div>
                              <div className="text-[#64748B] line-clamp-2 mt-0.5">{n.message}</div>
                            </Link>
                          ))
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Profile Dropdown */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setProfileOpen((prev) => !prev);
                    setNotifOpen(false);
                  }}
                  className="flex items-center gap-2.5 p-1 pr-2.5 rounded-full border border-slate-200 hover:border-indigo-300 bg-white cursor-pointer transition-colors"
                >
                  <Avatar
                    src={business?.logo || currentUser?.avatar}
                    name={companyName}
                    size="xs"
                    rounded="rounded-full"
                  />
                  <span className="hidden sm:inline text-xs font-bold text-[#111827] max-w-[140px] truncate">
                    {companyName}
                  </span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 text-[#64748B] transition-transform duration-200 ${
                      profileOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                <AnimatePresence>
                  {profileOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.97 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 6, scale: 0.97 }}
                      transition={{ duration: 0.16 }}
                      className="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-xl border border-slate-200 py-2 z-50 text-xs"
                    >
                      <div className="px-4 py-2 border-b border-slate-100">
                        <div className="font-bold text-[#111827] truncate">{companyName}</div>
                        <div className="text-[11px] text-[#64748B] truncate">
                          {currentUser?.email || business?.contactEmail || 'Business Account'}
                        </div>
                      </div>
                      <Link
                        to="/business/dashboard"
                        onClick={() => setProfileOpen(false)}
                        className="flex items-center gap-2 px-4 py-2 text-[#111827] hover:bg-indigo-50/60 hover:text-[#3158ED]"
                      >
                        <LayoutDashboard className="w-3.5 h-3.5" />
                        <span>Overview</span>
                      </Link>
                      <Link
                        to="/business/projects"
                        onClick={() => setProfileOpen(false)}
                        className="flex items-center gap-2 px-4 py-2 text-[#111827] hover:bg-indigo-50/60 hover:text-[#3158ED]"
                      >
                        <Briefcase className="w-3.5 h-3.5" />
                        <span>Active Projects</span>
                      </Link>
                      <Link
                        to="/business/profile"
                        onClick={() => setProfileOpen(false)}
                        className="flex items-center gap-2 px-4 py-2 text-[#111827] hover:bg-indigo-50/60 hover:text-[#3158ED]"
                      >
                        <UserIcon className="w-3.5 h-3.5" />
                        <span>Business Profile</span>
                      </Link>
                      <div className="border-t border-slate-100 mt-1 pt-1">
                        <button
                          type="button"
                          onClick={handleLogout}
                          className="w-full flex items-center gap-2 px-4 py-2 text-rose-600 hover:bg-rose-50 font-semibold cursor-pointer text-left"
                        >
                          <LogOut className="w-3.5 h-3.5" />
                          <span>Sign Out</span>
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </header>

          {/* Independently Scrollable Main Content + Natural Dark Navy Footer */}
          <div className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden flex flex-col">
            <main className="flex-1 w-full p-4 sm:p-6 lg:px-7 lg:py-6">
              {isHydrating ? (
                /* Clean Skeleton Loading State */
                <div className="max-w-[1440px] mx-auto space-y-6 animate-pulse">
                  <div className="h-36 rounded-2xl bg-white border border-slate-200/80" />
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {[1, 2, 3, 4].map((i) => (
                      <div key={i} className="h-28 rounded-2xl bg-white border border-slate-200/80" />
                    ))}
                  </div>
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <div className="lg:col-span-2 h-64 rounded-2xl bg-white border border-slate-200/80" />
                    <div className="h-64 rounded-2xl bg-white border border-slate-200/80" />
                  </div>
                </div>
              ) : (
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                  className="max-w-[1440px] mx-auto space-y-6"
                >
                  {/* Hero Section: "Create Greater Impact with InternBridge." */}
                  <section className="relative overflow-hidden rounded-2xl bg-white border border-slate-200/85 p-5 sm:p-7 shadow-[0_6px_28px_rgba(16,27,60,0.05)]">
                    {/* Subtle Decorative Gradient Orbs */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute -top-24 -right-16 w-72 h-72 rounded-full bg-gradient-to-br from-[#1769F5]/12 via-[#5942E8]/10 to-[#7138E8]/14 blur-3xl"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute -bottom-24 left-1/3 w-64 h-64 rounded-full bg-gradient-to-tr from-[#3158ED]/8 to-[#7138E8]/8 blur-3xl"
                    />

                    <div className="relative flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                      <div className="space-y-3 max-w-2xl">
                        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50/90 border border-indigo-200/70 text-[11px] font-bold uppercase tracking-wider text-[#5942E8]">
                          <Sparkles className="w-3.5 h-3.5 text-[#1769F5]" />
                          <span>Business Workspace</span>
                        </div>

                        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#111827] leading-tight">
                          Create{' '}
                          <span className="bg-gradient-to-r from-[#1769F5] via-[#5942E8] to-[#7138E8] bg-clip-text text-transparent">
                            Greater Impact
                          </span>{' '}
                          with InternBridge.
                        </h1>

                        <p className="text-xs sm:text-sm text-[#64748B] leading-relaxed">
                          Discover talent, manage projects and build meaningful collaborations.
                        </p>

                        {/* Compact Company Profile Strip */}
                        <div className="pt-1 flex flex-wrap items-center gap-3 text-xs text-[#64748B]">
                          <Link
                            to="/business/profile"
                            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#F7F9FF] border border-slate-200/80 hover:border-indigo-300 transition-colors"
                          >
                            <Avatar
                              src={business?.logo || currentUser?.avatar}
                              name={companyName}
                              size="xs"
                              rounded="rounded-lg"
                            />
                            <span className="font-bold text-[#111827]">{companyName}</span>
                          </Link>
                          {business?.businessType && (
                            <span className="px-2.5 py-1 rounded-lg bg-slate-100/80 text-slate-700 font-medium">
                              {business.businessType}
                            </span>
                          )}
                          {business?.location && (
                            <span className="inline-flex items-center gap-1">
                              <MapPin className="w-3.5 h-3.5 text-[#3158ED]" />
                              {business.location}
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="shrink-0 self-start lg:self-center">
                        <motion.div whileHover={{ y: -2, scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                          <Link
                            to="/business/projects/new"
                            className="px-5 py-3 bg-gradient-to-r from-[#1769F5] via-[#3158ED] to-[#7138E8] hover:from-[#155EE0] hover:to-[#632CD9] text-white rounded-xl text-xs sm:text-sm font-bold inline-flex items-center gap-2 shadow-lg shadow-indigo-600/25 transition-all"
                          >
                            <PlusCircle className="w-4 h-4" />
                            <span>Post New Project</span>
                          </Link>
                        </motion.div>
                      </div>
                    </div>
                  </section>

                  {/* 4 Metric Cards */}
                  <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {[
                      {
                        label: 'Active Projects',
                        value: activeProjects.length,
                        desc: 'Open or under review',
                        icon: Briefcase,
                        iconBg: 'from-[#1769F5]/15 to-[#3158ED]/15 text-[#1769F5]',
                      },
                      {
                        label: 'Total Applicants',
                        value: myApplications.length,
                        desc: 'Students & squads applied',
                        icon: Users,
                        iconBg: 'from-[#3158ED]/15 to-[#5942E8]/15 text-[#3158ED]',
                      },
                      {
                        label: 'Awaiting Selection',
                        value: awaitingSelection.length,
                        desc: 'Briefs ready for review',
                        icon: Clock,
                        iconBg: 'from-[#5942E8]/15 to-[#7138E8]/15 text-[#5942E8]',
                      },
                      {
                        label: 'Completed / Selected',
                        value: completedSelectedCount,
                        desc: 'Assigned & completed briefs',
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
                          className="bg-white rounded-2xl border border-slate-200/85 p-5 shadow-2xs hover:border-indigo-200 hover:shadow-[0_12px_28px_rgba(49,88,237,0.08)] transition-all space-y-2.5"
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold text-[#64748B]">{stat.label}</span>
                            <div
                              className={`w-9 h-9 rounded-xl bg-gradient-to-br flex items-center justify-center ${stat.iconBg}`}
                            >
                              <StatIcon className="w-4 h-4" />
                            </div>
                          </div>
                          <div className="text-2xl sm:text-[26px] font-extrabold text-[#111827]">
                            <AnimatedCounter value={stat.value} />
                          </div>
                          <p className="text-[11px] text-[#64748B]">{stat.desc}</p>
                        </motion.div>
                      );
                    })}
                  </section>

                  {/* Two-Column Main Dashboard Content */}
                  <section className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
                    {/* Left: Your Posted Projects */}
                    <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200/85 p-5 sm:p-6 shadow-2xs space-y-4">
                      <div className="flex items-center justify-between gap-3">
                        <div>
                          <h2 className="text-base font-bold text-[#111827]">Your Posted Projects</h2>
                          <p className="text-xs text-[#64748B]">
                            Monitor project briefs and review incoming applications
                          </p>
                        </div>
                        <Link
                          to="/business/projects"
                          className="text-xs font-semibold text-[#3158ED] hover:text-[#7138E8] inline-flex items-center gap-1 shrink-0 transition-colors"
                        >
                          <span>View All ({myProjects.length})</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                      </div>

                      {visibleProjects.length === 0 ? (
                        <div className="py-10 px-4 rounded-2xl bg-[#F7F9FF] border border-dashed border-slate-200 text-center space-y-3">
                          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#1769F5]/10 to-[#7138E8]/15 text-[#3158ED] border border-indigo-100 flex items-center justify-center mx-auto">
                            <Briefcase className="w-6 h-6" />
                          </div>
                          <div className="space-y-1">
                            <h3 className="text-sm font-bold text-[#111827]">
                              {searchQuery.trim()
                                ? 'No matching projects found'
                                : 'No Projects Posted Yet'}
                            </h3>
                            <p className="text-xs text-[#64748B] max-w-sm mx-auto">
                              {searchQuery.trim()
                                ? 'Try adjusting your search query to find a posted project.'
                                : 'Publish your first project brief to connect with talented student squads.'}
                            </p>
                          </div>
                          {!searchQuery.trim() && (
                            <Link
                              to="/business/projects/new"
                              className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-gradient-to-r from-[#1769F5] via-[#3158ED] to-[#7138E8] text-white rounded-xl text-xs font-bold shadow-md shadow-indigo-600/20 transition-all hover:-translate-y-0.5"
                            >
                              <PlusCircle className="w-4 h-4" />
                              <span>Post Your First Project</span>
                            </Link>
                          )}
                        </div>
                      ) : (
                        <div className="space-y-3">
                          {visibleProjects.map((proj, idx) => (
                            <motion.div
                              key={proj.id}
                              custom={idx}
                              initial="hidden"
                              animate="visible"
                              variants={cardVariants}
                              whileHover={{ y: -2 }}
                              className="p-4 sm:p-5 rounded-2xl border border-slate-200/80 bg-[#F7F9FF]/60 hover:bg-white hover:border-indigo-300 hover:shadow-sm transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                            >
                              <div className="space-y-1.5 min-w-0">
                                <div className="flex items-center gap-2 flex-wrap">
                                  <span
                                    className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${getProjectStatusBadge(
                                      proj.status
                                    )}`}
                                  >
                                    {proj.status || 'Open'}
                                  </span>
                                  <span className="text-[11px] font-semibold text-[#5942E8]">
                                    {proj.category}
                                  </span>
                                  <span className="text-slate-300">&middot;</span>
                                  <span className="text-[11px] text-[#64748B]">
                                    {proj.durationWeeks} weeks
                                  </span>
                                </div>

                                <Link
                                  to={`/business/projects/${proj.id}/applicants`}
                                  className="text-sm font-bold text-[#111827] hover:text-[#3158ED] transition-colors block truncate"
                                >
                                  {proj.title}
                                </Link>

                                <div className="text-xs text-[#64748B] flex flex-wrap items-center gap-x-3 gap-y-1">
                                  <span>
                                    Budget:{' '}
                                    <strong className="text-[#111827] tabular-nums">
                                      {formatINR(proj.budgetAmount)}
                                    </strong>
                                  </span>
                                  {proj.createdAt && (
                                    <span className="inline-flex items-center gap-1">
                                      <Calendar className="w-3 h-3 text-[#3158ED]" />
                                      {new Date(proj.createdAt).toLocaleDateString('en-IN', {
                                        day: 'numeric',
                                        month: 'short',
                                        year: 'numeric',
                                      })}
                                    </span>
                                  )}
                                  {proj.applicationDeadline && (
                                    <span>Deadline: {proj.applicationDeadline}</span>
                                  )}
                                </div>
                              </div>

                              <div className="shrink-0">
                                <Link
                                  to={`/business/projects/${proj.id}/applicants`}
                                  className="px-4 py-2 bg-gradient-to-r from-[#1769F5] to-[#5942E8] hover:from-[#155EE0] hover:to-[#4B36D1] text-white rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 shadow-sm shadow-indigo-500/20 transition-all"
                                >
                                  <Users className="w-3.5 h-3.5" />
                                  <span>Manage ({proj.applicantCount || 0})</span>
                                </Link>
                              </div>
                            </motion.div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Right: Recent Applicants */}
                    <div className="bg-white rounded-2xl border border-slate-200/85 p-5 sm:p-6 shadow-2xs space-y-4">
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <h2 className="text-base font-bold text-[#111827]">Recent Applicants</h2>
                          <p className="text-xs text-[#64748B]">{myApplications.length} total received</p>
                        </div>
                        <Link
                          to="/business/projects"
                          className="text-xs font-semibold text-[#3158ED] hover:text-[#7138E8] shrink-0 transition-colors"
                        >
                          View All
                        </Link>
                      </div>

                      {recentApplications.length === 0 ? (
                        <div className="py-10 px-4 rounded-2xl bg-[#F7F9FF] border border-dashed border-slate-200 text-center space-y-2.5">
                          <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#3158ED]/10 to-[#7138E8]/15 text-[#5942E8] border border-indigo-100 flex items-center justify-center mx-auto">
                            <FileText className="w-5 h-5" />
                          </div>
                          <div className="text-sm font-bold text-[#111827]">No Applicants Yet</div>
                          <p className="text-xs text-[#64748B]">
                            Incoming student and squad applications will appear here.
                          </p>
                        </div>
                      ) : (
                        <div className="divide-y divide-slate-100">
                          {recentApplications.map((app) => {
                            const applicantName =
                              app.applicantType === 'team'
                                ? `${app.teamName || 'Team'} (Squad)`
                                : app.studentName || 'Student Applicant';
                            const applicantAvatar =
                              app.applicantType === 'team' ? app.teamAvatar : app.studentAvatar;

                            return (
                              <div key={app.id} className="py-3.5 first:pt-0 last:pb-0 space-y-2.5">
                                <div className="flex items-start justify-between gap-2.5">
                                  <div className="flex items-center gap-2.5 min-w-0">
                                    <Avatar
                                      src={applicantAvatar}
                                      name={applicantName}
                                      size="sm"
                                      rounded="rounded-xl"
                                    />
                                    <div className="min-w-0">
                                      <div className="text-xs font-bold text-[#111827] truncate">
                                        {applicantName}
                                      </div>
                                      <div className="text-[11px] text-[#64748B] truncate mt-0.5">
                                        For: {app.projectTitle}
                                      </div>
                                    </div>
                                  </div>

                                  <span
                                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold border shrink-0 ${getApplicationStatusBadge(
                                      app.status
                                    )}`}
                                  >
                                    {app.status || 'Pending'}
                                  </span>
                                </div>

                                <div className="flex items-center justify-between text-[11px] pl-11">
                                  <span className="text-[#64748B]">
                                    {app.appliedDate
                                      ? new Date(app.appliedDate).toLocaleDateString('en-IN', {
                                          day: 'numeric',
                                          month: 'short',
                                          year: 'numeric',
                                        })
                                      : 'Recent'}
                                  </span>

                                  <Link
                                    to={`/business/projects/${app.projectId}/applicants`}
                                    className="font-semibold text-[#3158ED] hover:text-[#7138E8] inline-flex items-center gap-1 transition-colors"
                                  >
                                    <span>View Applicant</span>
                                    <ArrowRight className="w-3 h-3" />
                                  </Link>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </section>
                </motion.div>
              )}
            </main>

            {/* Minimal Dark Navy Footer (Scrolls Naturally) */}
            <footer className="mt-auto shrink-0 bg-[#101B3C] text-slate-300 border-t border-white/10 px-4 sm:px-6 lg:px-7 py-5">
              <div className="max-w-[1440px] mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                <p className="text-xs text-blue-100/80 leading-relaxed">
                  Connecting businesses with ambitious student builders.
                </p>

                <div className="w-full md:w-auto flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-5 text-xs">
                  <nav className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-x-5 gap-y-2">
                    <Link to="/#about" className="text-slate-300 hover:text-white transition-colors">
                      About
                    </Link>
                    <Link to="/how-it-works" className="text-slate-300 hover:text-white transition-colors">
                      Help &amp; Support
                    </Link>
                    <Link to="/how-it-works" className="text-slate-300 hover:text-white transition-colors">
                      Privacy Policy
                    </Link>
                    <Link to="/how-it-works" className="text-slate-300 hover:text-white transition-colors">
                      Terms &amp; Conditions
                    </Link>
                  </nav>
                  <span className="hidden sm:inline text-white/20">&middot;</span>
                  <div className="text-slate-400">Copyright &copy; 2026.</div>
                </div>
              </div>
            </footer>
          </div>
        </div>

        <ToastContainer />
      </div>
    </MotionConfig>
  );
};
