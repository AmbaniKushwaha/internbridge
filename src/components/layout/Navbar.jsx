import React, { useState, useEffect, useRef, useMemo } from 'react';
import { motion, AnimatePresence, MotionConfig } from 'motion/react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { formatINR } from '../../utils/matching';
import { Avatar } from '../ui/Avatar';
import {
  Layers,
  Bell,
  Search,
  X,
  User as UserIcon,
  LogOut,
  ChevronDown,
  LayoutDashboard,
  Compass,
  Users,
  FolderGit2,
  Building,
  PlusCircle,
  FileText,
  Briefcase,
  UserPlus,
  Shield,
  HelpCircle,
  Home,
  Info,
  ArrowRight,
  Sparkles,
} from 'lucide-react';

const GUEST_LINKS = [
  { to: '/', label: 'Home', icon: Home },
  { to: '/#explore-projects', label: 'Explore Projects', icon: Compass },
  { to: '/#how-it-works', label: 'How It Works', icon: HelpCircle },
  { to: '/#about', label: 'About', icon: Info },
];

const ROLE_DESKTOP_LINKS = {
  student: [
    { to: '/student/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/projects', label: 'Explore Projects', icon: Compass },
    { to: '/student/teams', label: 'Squads & Teams', icon: Users },
  ],
  business: [
    { to: '/business/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/business/projects', label: 'Active Projects', icon: Briefcase },
    { to: '/projects', label: 'Market Briefs', icon: Compass },
    { to: '/business/profile', label: 'Company Profile', icon: Building },
  ],
  admin: [
    { to: '/admin/dashboard', label: 'Admin Console', icon: Shield },
    { to: '/projects', label: 'Public Projects', icon: Compass },
  ],
};

const ROLE_MOBILE_LINKS = {
  student: [
    { to: '/student/dashboard', label: 'Student Dashboard', icon: LayoutDashboard, highlight: true },
    { to: '/projects', label: 'Explore Projects', icon: Compass },
    { to: '/student/applications', label: 'My Applications', icon: FileText },
    { to: '/student/teams', label: 'Squads & Teams', icon: Users },
    { to: '/student/find-teammates', label: 'Find Teammates', icon: UserPlus },
    { to: '/student/portfolio', label: 'Showcase Portfolio', icon: FolderGit2 },
    { to: '/student/profile', label: 'Profile Settings', icon: UserIcon },
  ],
  business: [
    { to: '/business/dashboard', label: 'Business Dashboard', icon: LayoutDashboard, highlight: true },
    { to: '/business/projects/new', label: '+ Post New Project', icon: PlusCircle, cta: true },
    { to: '/business/projects', label: 'Active Projects', icon: Briefcase },
    { to: '/projects', label: 'Market Briefs', icon: Compass },
    { to: '/business/profile', label: 'Company Profile', icon: Building },
  ],
  admin: [
    { to: '/admin/dashboard', label: 'Admin Console', icon: Shield, highlight: true },
    { to: '/admin/profile', label: 'Admin Profile', icon: UserIcon },
    { to: '/projects', label: 'Public Projects Review', icon: Compass },
  ],
};

const ROLE_DROPDOWN_LINKS = {
  student: [
    { to: '/student/applications', label: 'My Applications', icon: FileText },
    { to: '/student/teams', label: 'Squads & Teams', icon: Users },
    { to: '/student/find-teammates', label: 'Find Teammates', icon: UserPlus },
    { to: '/student/portfolio', label: 'Portfolio Showcase', icon: FolderGit2 },
    { to: '/student/profile', label: 'Profile Settings', icon: UserIcon },
  ],
  business: [
    { to: '/business/projects/new', label: 'Post New Project', icon: PlusCircle, accent: true },
    { to: '/business/projects', label: 'Active Projects', icon: Briefcase },
    { to: '/business/profile', label: 'Company Profile', icon: Building },
    { to: '/business/notifications', label: 'Notifications', icon: Bell },
  ],
  admin: [
    { to: '/admin/dashboard', label: 'System Administration', icon: Shield, bold: true },
    { to: '/admin/profile', label: 'Admin Profile', icon: UserIcon },
    { to: '/projects', label: 'Public Projects Feed', icon: Compass },
  ],
};

const getRoleBadge = (role) => {
  switch (role) {
    case 'student':
      return {
        label: 'Student',
        classes: 'bg-emerald-50 text-emerald-700 border-emerald-200/80',
        dot: 'bg-emerald-500',
      };
    case 'business':
      return {
        label: 'Business',
        classes: 'bg-violet-50 text-[#7138E8] border-violet-200/80',
        dot: 'bg-[#7138E8]',
      };
    case 'admin':
      return {
        label: 'Admin',
        classes: 'bg-amber-50 text-amber-800 border-amber-200/80',
        dot: 'bg-amber-500',
      };
    default:
      return {
        label: 'Visitor',
        classes: 'bg-slate-100 text-slate-600 border-slate-200',
        dot: 'bg-slate-400',
      };
  }
};

export const Navbar = () => {
  const { currentUser, notifications, projects = [], logout } = useApp();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notifDropdownOpen, setNotifDropdownOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isScrolled, setIsScrolled] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();

  const headerRef = useRef(null);
  const searchInputRef = useRef(null);

  // Track subtle scroll elevation
  useEffect(() => {
    const onScroll = () => {
      setIsScrolled(window.scrollY > 8);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Close menus on route change
  useEffect(() => {
    setMobileMenuOpen(false);
    setNotifDropdownOpen(false);
    setUserDropdownOpen(false);
    setSearchOpen(false);
  }, [location.pathname]);

  // Close popovers on outside click or Escape key
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (headerRef.current && !headerRef.current.contains(e.target)) {
        setNotifDropdownOpen(false);
        setUserDropdownOpen(false);
        setSearchOpen(false);
      }
    };
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setNotifDropdownOpen(false);
        setUserDropdownOpen(false);
        setSearchOpen(false);
        setMobileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  // Auto-focus search input when opened
  useEffect(() => {
    if (searchOpen) {
      const timer = setTimeout(() => {
        searchInputRef.current?.focus();
      }, 60);
      return () => clearTimeout(timer);
    }
  }, [searchOpen]);

  const unreadCount = notifications.filter(
    (n) => !n.isRead && (!currentUser || n.userId === currentUser.id)
  ).length;

  const userNotifications = notifications
    .filter((n) => !currentUser || n.userId === currentUser.id)
    .slice(0, 5);

  const filteredSearchProjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = projects.filter((p) => p.status === 'Open' || !p.status);
    if (!q) return list.slice(0, 4);
    return list
      .filter((p) => {
        const inTitle = (p.title || '').toLowerCase().includes(q);
        const inCategory = (p.category || '').toLowerCase().includes(q);
        const inBiz = (p.businessName || '').toLowerCase().includes(q);
        const inSkills = (p.requiredSkills || []).some((s) => s.toLowerCase().includes(q));
        return inTitle || inCategory || inBiz || inSkills;
      })
      .slice(0, 5);
  }, [projects, searchQuery]);

  const getDashboardPath = () => {
    if (!currentUser) return '/login';
    if (currentUser.role === 'student') return '/student/dashboard';
    if (currentUser.role === 'business') return '/business/dashboard';
    return '/admin/dashboard';
  };

  const handleLogout = () => {
    setUserDropdownOpen(false);
    setMobileMenuOpen(false);
    logout();
    navigate('/', { replace: true });
  };

  const handleSearchToggle = () => {
    setSearchOpen((prev) => !prev);
    setNotifDropdownOpen(false);
    setUserDropdownOpen(false);
    setMobileMenuOpen(false);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setSearchOpen(false);
    if (searchQuery.trim() && filteredSearchProjects.length === 1) {
      navigate(`/projects/${filteredSearchProjects[0].id}`);
    } else {
      navigate('/projects');
    }
    setSearchQuery('');
  };

  const isActive = (path) => {
    if (path === '/') {
      return (
        location.pathname === '/' &&
        !['#explore-projects', '#how-it-works', '#about'].includes(location.hash)
      );
    }
    if (path.startsWith('/#')) {
      return location.pathname === '/' && location.hash === path.slice(1);
    }
    return location.pathname === path || location.pathname.startsWith(`${path}/`);
  };

  const handleNavClick = (to) => {
    setMobileMenuOpen(false);
    if (to === '/' && location.pathname === '/') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (to.startsWith('/#') && location.pathname === '/') {
      const targetId = to.slice(2);
      const el = document.getElementById(targetId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  };

  const roleBadge = currentUser ? getRoleBadge(currentUser.role) : null;
  const desktopLinks = currentUser
    ? ROLE_DESKTOP_LINKS[currentUser.role] || GUEST_LINKS
    : GUEST_LINKS;
  const mobileRoleLinks = currentUser ? ROLE_MOBILE_LINKS[currentUser.role] || [] : [];
  const dropdownLinks = currentUser ? ROLE_DROPDOWN_LINKS[currentUser.role] || [] : [];

  return (
    <MotionConfig reducedMotion="user">
      <motion.header
        ref={headerRef}
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        className={`sticky top-0 z-40 w-full border-b border-[#E8EDF5] transition-all duration-300 ${
          isScrolled
            ? 'bg-white/95 backdrop-blur-md shadow-[0_8px_28px_rgba(23,32,51,0.07)]'
            : 'bg-white shadow-[0_2px_14px_rgba(23,32,51,0.03)]'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-3 md:gap-4 h-[76px] md:h-[84px] lg:h-[90px]">
            {/* Left Section: Brand Logo */}
            <div className="flex items-center xl:flex-1 shrink-0 lg:mr-6 xl:mr-8 min-w-0">
              <Link
                to="/"
                className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 group select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] rounded-xl"
              >
                <motion.div
                  whileHover={{ y: -1, scale: 1.04 }}
                  whileTap={{ scale: 0.96 }}
                  transition={{ type: 'spring', stiffness: 420, damping: 24 }}
                  className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#1769F5] via-[#3158ED] to-[#7138E8] flex items-center justify-center text-white shadow-[0_4px_14px_rgba(49,88,237,0.28)] group-hover:shadow-[0_6px_20px_rgba(113,56,232,0.35)] transition-shadow duration-200"
                >
                  <Layers className="w-5 h-5 text-white" />
                </motion.div>
                <span className="font-extrabold tracking-tight text-[#101B3C] text-lg sm:text-xl">
                  Intern
                  <span className="bg-gradient-to-r from-[#1769F5] to-[#7138E8] bg-clip-text text-transparent">
                    Bridge
                  </span>
                </span>
              </Link>
            </div>

            {/* Center Section: Desktop Navigation Links */}
            <nav
              aria-label="Primary Navigation"
              className="hidden lg:flex items-center justify-center gap-5 xl:gap-8 text-[13px] xl:text-sm font-medium text-[#64748B]"
            >
              {desktopLinks.map((item) => {
                const active = isActive(item.to);
                const Icon = item.icon;
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    onClick={() => handleNavClick(item.to)}
                    className={`relative py-2.5 whitespace-nowrap flex items-center gap-1.5 transition-colors duration-200 group ${
                      active ? 'text-[#3158ED] font-semibold' : 'text-[#64748B] hover:text-[#101B3C]'
                    }`}
                  >
                    {currentUser && (
                      <Icon
                        className={`w-4 h-4 transition-colors duration-200 ${
                          active ? 'text-[#3158ED]' : 'text-[#64748B] group-hover:text-[#5942E8]'
                        }`}
                      />
                    )}
                    <span>{item.label}</span>

                    {active ? (
                      <motion.span
                        layoutId="navbar-active-underline"
                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                        className="absolute bottom-0 left-0 right-0 h-[2.5px] rounded-full bg-gradient-to-r from-[#1769F5] via-[#3158ED] to-[#7138E8]"
                      />
                    ) : (
                      <span className="absolute bottom-0 left-0 right-0 h-[2px] rounded-full bg-gradient-to-r from-[#1769F5]/60 to-[#7138E8]/60 scale-x-0 origin-center transition-transform duration-200 ease-out group-hover:scale-x-100" />
                    )}
                  </Link>
                );
              })}
            </nav>

            {/* Right Section: Search, Auth Actions / User Controls, Mobile Hamburger */}
            <div className="flex items-center justify-end gap-2 sm:gap-2.5 xl:flex-1 shrink-0">
              {/* Search Icon Button (Desktop & Tablet; moved inside mobile drawer on < sm) */}
              <motion.button
                type="button"
                whileHover={{ scale: 1.06 }}
                whileTap={{ scale: 0.94 }}
                onClick={handleSearchToggle}
                aria-label={searchOpen ? 'Close search' : 'Search projects'}
                aria-expanded={searchOpen}
                className={`hidden sm:inline-flex p-2.5 rounded-full transition-colors duration-200 cursor-pointer ${
                  searchOpen
                    ? 'bg-indigo-50 text-[#3158ED] ring-1 ring-[#5942E8]/30'
                    : 'text-[#64748B] hover:text-[#3158ED] hover:bg-[#F7F9FF]'
                }`}
              >
                {searchOpen ? <X className="w-[18px] h-[18px]" /> : <Search className="w-[18px] h-[18px]" />}
              </motion.button>

            {/* Business Quick Action: "Post Project" */}
            {currentUser?.role === 'business' && (
              <motion.div whileHover={{ y: -1.5, scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                <Link
                  to="/business/projects/new"
                  className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-gradient-to-r from-[#1769F5] via-[#3158ED] to-[#7138E8] hover:from-[#155EE0] hover:to-[#632CD9] rounded-full transition-all duration-200 shadow-md shadow-indigo-600/20 hover:shadow-lg hover:shadow-indigo-600/30 whitespace-nowrap"
                >
                  <PlusCircle className="w-3.5 h-3.5" />
                  <span>Post Project</span>
                </Link>
              </motion.div>
            )}

            {currentUser ? (
              <div className="flex items-center gap-2">
                {/* Notifications trigger */}
                <div className="relative">
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.94 }}
                    onClick={() => {
                      setNotifDropdownOpen(!notifDropdownOpen);
                      setUserDropdownOpen(false);
                      setSearchOpen(false);
                    }}
                    className="p-2 text-[#64748B] hover:text-[#3158ED] hover:bg-indigo-50/70 rounded-full relative cursor-pointer transition-colors"
                    aria-label="View notifications"
                    aria-expanded={notifDropdownOpen}
                  >
                    <Bell className="w-[18px] h-[18px]" />
                    {unreadCount > 0 && (
                      <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-gradient-to-r from-[#1769F5] to-[#7138E8] text-white text-[10px] font-bold flex items-center justify-center ring-2 ring-white">
                        {unreadCount}
                      </span>
                    )}
                  </motion.button>

                  {/* Notifications Dropdown */}
                  <AnimatePresence>
                    {notifDropdownOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: 8, scale: 0.97 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 6, scale: 0.97 }}
                        transition={{ duration: 0.16, ease: 'easeOut' }}
                        className="absolute right-0 mt-2.5 w-80 sm:w-96 bg-white/95 backdrop-blur-xl rounded-2xl shadow-xl shadow-slate-900/10 border border-slate-200/80 py-2 z-50"
                      >
                        <div className="px-4 py-2.5 border-b border-slate-100 flex items-center justify-between">
                          <span className="font-bold text-sm text-slate-900">Notifications</span>
                          <Link
                            to={
                              currentUser.role === 'student'
                                ? '/student/notifications'
                                : '/business/notifications'
                            }
                            onClick={() => setNotifDropdownOpen(false)}
                            className="text-xs font-semibold text-indigo-600 hover:text-indigo-700"
                          >
                            View all ({notifications.length})
                          </Link>
                        </div>
                        <div className="max-h-72 overflow-y-auto divide-y divide-slate-100">
                          {userNotifications.length === 0 ? (
                            <div className="py-8 text-center text-xs text-slate-400">
                              No notifications yet
                            </div>
                          ) : (
                            userNotifications.map((n) => (
                              <Link
                                key={n.id}
                                to={n.link || '#'}
                                onClick={() => setNotifDropdownOpen(false)}
                                className={`block px-4 py-3 text-xs hover:bg-slate-50/80 transition-colors ${
                                  !n.isRead ? 'bg-indigo-50/35' : ''
                                }`}
                              >
                                <div className="font-semibold text-slate-900 flex items-center justify-between">
                                  <span className="truncate pr-2">{n.title}</span>
                                  {!n.isRead && (
                                    <span className="w-1.5 h-1.5 rounded-full bg-indigo-600 shrink-0" />
                                  )}
                                </div>
                                <p className="text-slate-600 mt-1 line-clamp-2 leading-relaxed">
                                  {n.message}
                                </p>
                              </Link>
                            ))
                          )}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Profile Menu */}
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => {
                      setUserDropdownOpen(!userDropdownOpen);
                      setNotifDropdownOpen(false);
                      setSearchOpen(false);
                    }}
                    aria-expanded={userDropdownOpen}
                    className="flex items-center gap-2 p-1 pl-1.5 pr-2.5 rounded-full border border-slate-200/80 bg-white/80 hover:bg-white hover:border-indigo-200 cursor-pointer transition-all duration-200 shadow-2xs"
                  >
                    <Avatar
                      src={currentUser.avatar}
                      name={currentUser.name}
                      size="xs"
                      rounded="rounded-full"
                    />
                    <div className="hidden sm:flex flex-col text-left leading-tight">
                      <span className="text-xs font-bold text-slate-800 max-w-[100px] truncate">
                        {currentUser.name}
                      </span>
                      <span className="text-[10px] font-medium text-slate-500 capitalize">
                        {currentUser.role}
                      </span>
                    </div>
                    <span
                      className={`hidden xl:inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border ${roleBadge?.classes}`}
                    >
                      <span className={`w-1.5 h-1.5 rounded-full ${roleBadge?.dot}`} />
                      {roleBadge?.label}
                    </span>
                    <ChevronDown
                      className={`w-3.5 h-3.5 text-slate-400 transition-transform duration-200 ${
                        userDropdownOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>

                  <AnimatePresence>
                    {userDropdownOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: 8, scale: 0.97 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 6, scale: 0.97 }}
                        transition={{ duration: 0.16, ease: 'easeOut' }}
                        className="absolute right-0 mt-2.5 w-60 bg-white/95 backdrop-blur-xl rounded-2xl shadow-xl shadow-slate-900/10 border border-slate-200/80 py-2 z-50"
                      >
                        <div className="px-4 py-2.5 border-b border-slate-100">
                          <div className="flex items-center justify-between gap-2">
                            <div className="text-xs font-bold text-slate-900 truncate">
                              {currentUser.name}
                            </div>
                            <span
                              className={`text-[10px] font-bold px-2 py-0.5 rounded-full border capitalize ${roleBadge?.classes}`}
                            >
                              {roleBadge?.label}
                            </span>
                          </div>
                          <div className="text-[11px] text-slate-500 truncate mt-0.5">
                            {currentUser.email}
                          </div>
                        </div>

                        <div className="py-1 text-xs">
                          <Link
                            to={getDashboardPath()}
                            onClick={() => setUserDropdownOpen(false)}
                            className="flex items-center gap-2.5 px-4 py-2 text-slate-700 hover:bg-slate-50 hover:text-indigo-600 transition-colors font-semibold"
                          >
                            <LayoutDashboard className="w-4 h-4 text-slate-400" />
                            <span>Console Dashboard</span>
                          </Link>

                          {dropdownLinks.map((item) => {
                            const Icon = item.icon;
                            return (
                              <Link
                                key={item.to}
                                to={item.to}
                                onClick={() => setUserDropdownOpen(false)}
                                className={`flex items-center gap-2.5 px-4 py-2 transition-colors ${
                                  item.accent
                                    ? 'text-[#5942E8] bg-indigo-50/80 hover:bg-indigo-100 font-bold'
                                    : item.bold
                                    ? 'text-slate-700 hover:bg-slate-50 hover:text-[#3158ED] font-semibold'
                                    : 'text-slate-700 hover:bg-slate-50 hover:text-[#3158ED]'
                                }`}
                              >
                                <Icon
                                  className={`w-4 h-4 ${
                                    item.accent ? 'text-[#5942E8]' : 'text-slate-400'
                                  }`}
                                />
                                <span>{item.label}</span>
                              </Link>
                            );
                          })}
                        </div>

                        <div className="border-t border-slate-100 pt-1 text-xs">
                          <button
                            type="button"
                            onClick={handleLogout}
                            className="w-full flex items-center gap-2.5 px-4 py-2 text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer text-left font-semibold"
                          >
                            <LogOut className="w-4 h-4 text-rose-500" />
                            <span>Sign Out</span>
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            ) : (
              /* Guest Desktop Auth Buttons */
              <div className="hidden lg:flex items-center gap-2.5">
                <Link
                  to="/login"
                  className="rounded-full border border-[#2563EB]/30 bg-white px-5 py-2.5 text-sm font-semibold text-[#2563EB] shadow-2xs transition-all duration-200 hover:border-[#2563EB] hover:bg-blue-50/60 hover:text-[#1D4ED8] active:scale-[0.98] whitespace-nowrap"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="rounded-full bg-gradient-to-r from-[#2563EB] to-[#4F46E5] px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-blue-600/20 transition-all duration-200 hover:-translate-y-0.5 hover:scale-[1.02] hover:shadow-lg hover:shadow-indigo-600/25 active:translate-y-0 active:scale-[0.98] whitespace-nowrap"
                >
                  Get Started
                </Link>
              </div>
            )}

            {/* Animated Tablet & Mobile Hamburger Button */}
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen((prev) => !prev);
                setSearchOpen(false);
              }}
              className="lg:hidden relative w-10 h-10 flex items-center justify-center text-[#172033] hover:text-[#2563EB] hover:bg-[#F4F7FB] rounded-full cursor-pointer transition-colors"
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
            >
              <div className="w-5 h-4 flex flex-col justify-between items-center">
                <motion.span
                  animate={mobileMenuOpen ? { rotate: 45, y: 7 } : { rotate: 0, y: 0 }}
                  transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                  className="w-5 h-[2px] rounded-full bg-current origin-center block"
                />
                <motion.span
                  animate={mobileMenuOpen ? { opacity: 0, scaleX: 0 } : { opacity: 1, scaleX: 1 }}
                  transition={{ duration: 0.16 }}
                  className="w-5 h-[2px] rounded-full bg-current block"
                />
                <motion.span
                  animate={mobileMenuOpen ? { rotate: -45, y: -7 } : { rotate: 0, y: 0 }}
                  transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                  className="w-5 h-[2px] rounded-full bg-current origin-center block"
                />
              </div>
            </button>
          </div>
        </div>
      </div>

      {/* Expandable Search Panel */}
      <AnimatePresence>
        {searchOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="border-t border-slate-200/70 bg-white/95 backdrop-blur-xl shadow-lg shadow-slate-900/5"
          >
            <div className="max-w-3xl mx-auto px-4 sm:px-6 py-4">
              <form onSubmit={handleSearchSubmit} className="relative flex items-center">
                <Search className="w-4 h-4 text-indigo-500 absolute left-4 pointer-events-none" />
                <input
                  ref={searchInputRef}
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search project briefs by title, skill (React, Figma, Python), or company..."
                  className="w-full pl-11 pr-24 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 bg-slate-50/90 border border-slate-200 rounded-full focus:outline-none focus:bg-white focus:border-indigo-400 focus:ring-4 focus:ring-indigo-500/10 transition-all"
                />
                <div className="absolute right-1.5 flex items-center gap-1">
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      className="p-1.5 text-slate-400 hover:text-slate-600 rounded-full cursor-pointer"
                      aria-label="Clear search query"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                  <button
                    type="submit"
                    className="px-3.5 py-1.5 rounded-full text-xs font-semibold text-white bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 transition-all cursor-pointer"
                  >
                    Search
                  </button>
                </div>
              </form>

              {/* Live Project Matches */}
              <div className="mt-3 space-y-1">
                <div className="flex items-center justify-between px-2 pb-1">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                    <Sparkles className="w-3 h-3 text-indigo-500" />
                    {searchQuery.trim() ? 'Matching Briefs' : 'Featured Open Briefs'}
                  </span>
                  <Link
                    to="/projects"
                    onClick={() => setSearchOpen(false)}
                    className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 inline-flex items-center gap-1"
                  >
                    <span>Explore all</span>
                    <ArrowRight className="w-3 h-3" />
                  </Link>
                </div>

                {filteredSearchProjects.length === 0 ? (
                  <div className="py-4 px-3 text-center text-xs text-slate-500 bg-slate-50 rounded-xl">
                    No open briefs matched "{searchQuery}".{' '}
                    <Link
                      to="/projects"
                      onClick={() => setSearchOpen(false)}
                      className="font-semibold text-indigo-600 hover:underline"
                    >
                      Browse all projects
                    </Link>
                  </div>
                ) : (
                  <div className="divide-y divide-slate-100 rounded-xl border border-slate-100 bg-white overflow-hidden">
                    {filteredSearchProjects.map((proj) => (
                      <Link
                        key={proj.id}
                        to={`/projects/${proj.id}`}
                        onClick={() => {
                          setSearchOpen(false);
                          setSearchQuery('');
                        }}
                        className="flex items-center justify-between gap-3 px-3.5 py-2.5 hover:bg-blue-50/50 transition-colors group"
                      >
                        <div className="min-w-0">
                          <div className="text-xs sm:text-sm font-semibold text-slate-800 group-hover:text-indigo-600 truncate transition-colors">
                            {proj.title}
                          </div>
                          <div className="text-[11px] text-slate-500 flex items-center gap-2 mt-0.5 truncate">
                            <span>{proj.businessName}</span>
                            <span className="text-slate-300">•</span>
                            <span className="text-indigo-600 font-medium">{proj.category}</span>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <span className="text-xs font-semibold text-slate-700 bg-slate-100 px-2.5 py-1 rounded-full">
                            {formatINR(proj.budgetAmount)}
                          </span>
                          <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-indigo-600 group-hover:translate-x-0.5 transition-all" />
                        </div>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile Drawer Navigation */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="lg:hidden overflow-hidden border-t border-[#E8EDF5] bg-white shadow-lg"
          >
            <div className="px-4 py-5 space-y-4">
              {/* Mobile Search inside Hamburger Drawer */}
              <form
                onSubmit={(e) => {
                  setMobileMenuOpen(false);
                  handleSearchSubmit(e);
                }}
                className="sm:hidden relative flex items-center"
              >
                <Search className="w-4 h-4 text-[#5942E8] absolute left-3.5 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search projects, skills..."
                  className="w-full pl-10 pr-20 py-2.5 text-xs text-[#111827] placeholder:text-[#64748B] bg-[#F7F9FF] border border-slate-200 rounded-xl focus:outline-none focus:bg-white focus:border-[#5942E8] focus:ring-4 focus:ring-indigo-500/10 transition-all"
                />
                <button
                  type="submit"
                  className="absolute right-1.5 px-3 py-1.5 rounded-lg text-[11px] font-semibold text-white bg-gradient-to-r from-[#1769F5] to-[#7138E8] cursor-pointer"
                >
                  Search
                </button>
              </form>

              {currentUser && (
                <div className="p-3 bg-slate-50/90 border border-slate-200/80 rounded-2xl flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Avatar
                      src={currentUser.avatar}
                      name={currentUser.name}
                      size="sm"
                      rounded="rounded-full"
                    />
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-slate-900 truncate">
                        {currentUser.name}
                      </div>
                      <div className="text-[11px] text-slate-500 capitalize">
                        {currentUser.role} Account
                      </div>
                    </div>
                  </div>
                  <span
                    className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border capitalize shrink-0 ${roleBadge?.classes}`}
                  >
                    {roleBadge?.label}
                  </span>
                </div>
              )}

              <nav aria-label="Mobile Navigation" className="flex flex-col gap-1 text-sm font-medium">
                {!currentUser ? (
                  <>
                    {GUEST_LINKS.map((item) => {
                      const active = isActive(item.to);
                      const Icon = item.icon;
                      return (
                        <Link
                          key={item.to}
                          to={item.to}
                          onClick={() => handleNavClick(item.to)}
                          className={`px-3.5 py-3 rounded-xl flex items-center justify-between transition-colors ${
                            active
                              ? 'bg-blue-50 text-[#2563EB] font-semibold'
                              : 'text-[#172033] hover:bg-[#F4F7FB] hover:text-[#2563EB]'
                          }`}
                        >
                          <span>{item.label}</span>
                          <Icon
                            className={`w-4 h-4 ${active ? 'text-[#2563EB]' : 'text-[#64748B]'}`}
                          />
                        </Link>
                      );
                    })}

                    <div className="pt-3 mt-2 border-t border-[#E8EDF5] flex flex-col gap-2.5">
                      <Link
                        to="/login"
                        onClick={() => setMobileMenuOpen(false)}
                        className="w-full text-center py-2.5 rounded-full text-sm font-semibold text-[#2563EB] border border-[#2563EB]/30 bg-white hover:bg-blue-50 transition-colors"
                      >
                        Login
                      </Link>
                      <Link
                        to="/register"
                        onClick={() => setMobileMenuOpen(false)}
                        className="w-full text-center py-2.5 rounded-full text-sm font-semibold text-white bg-gradient-to-r from-[#2563EB] to-[#4F46E5] shadow-md shadow-blue-600/20"
                      >
                        Get Started
                      </Link>
                    </div>
                  </>
                ) : (
                  <>
                    {mobileRoleLinks.map((item) => {
                      const active = isActive(item.to);
                      const Icon = item.icon;
                      return (
                        <Link
                          key={item.to}
                          to={item.to}
                          onClick={() => setMobileMenuOpen(false)}
                          className={`px-3.5 py-2.5 rounded-xl flex items-center justify-between transition-colors ${
                            item.cta
                              ? 'bg-gradient-to-r from-[#1769F5] via-[#3158ED] to-[#7138E8] text-white font-semibold shadow-sm'
                              : item.highlight || active
                              ? 'bg-indigo-50 text-indigo-700 font-semibold'
                              : 'text-slate-700 hover:bg-slate-50 hover:text-indigo-600'
                          }`}
                        >
                          <span>{item.label}</span>
                          <Icon
                            className={`w-4 h-4 ${
                              item.cta
                                ? 'text-white'
                                : item.highlight || active
                                ? 'text-indigo-600'
                                : 'text-slate-400'
                            }`}
                          />
                        </Link>
                      );
                    })}

                    <div className="pt-2 mt-1 border-t border-slate-100">
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="w-full px-3.5 py-2.5 rounded-xl text-rose-600 hover:bg-rose-50 font-semibold flex items-center justify-between text-left cursor-pointer transition-colors"
                      >
                        <span>Sign Out</span>
                        <LogOut className="w-4 h-4 text-rose-500" />
                      </button>
                    </div>
                  </>
                )}
              </nav>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      </motion.header>
    </MotionConfig>
  );
};
