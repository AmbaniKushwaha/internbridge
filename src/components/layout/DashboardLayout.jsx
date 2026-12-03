import React, { useState, useRef, useEffect } from 'react';
import { Outlet, useLocation, Link, useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { Navbar } from './Navbar';
import { Sidebar } from './Sidebar';
import { StudentFooter } from './StudentFooter';
import { Footer } from './Footer';
import { ToastContainer } from '../common/Toast';
import { Avatar } from '../ui/Avatar';
import {
  ChevronRight,
  Menu,
  X,
  Compass,
  PlusCircle,
  Search,
  Bell,
  ChevronDown,
  LayoutDashboard,
  User as UserIcon,
  FolderGit2,
  LogOut,
  Briefcase,
  Layers,
} from 'lucide-react';

export const DashboardLayout = ({ role }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { currentUser, notifications, logout } = useApp();

  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const topBarRef = useRef(null);

  useEffect(() => {
    setMobileSidebarOpen(false);
    setNotifOpen(false);
    setProfileOpen(false);
  }, [location.pathname]);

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

  const unreadCount = notifications.filter(
    (n) => !n.isRead && (!currentUser || n.userId === currentUser.id || n.userId === currentUser._id)
  ).length;
  const userNotifs = notifications
    .filter((n) => !currentUser || n.userId === currentUser.id || n.userId === currentUser._id)
    .slice(0, 5);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const q = searchQuery.trim();
    navigate(q ? `/projects?q=${encodeURIComponent(q)}` : '/projects');
  };

  // Dedicated Student Workspace Shell: Fixed Sidebar + Sticky Header (~70px) + Independently Scrollable Main + Footer
  if (role === 'student') {
    return (
      <div className="h-dvh w-full flex overflow-hidden bg-[#F7F9FD] text-slate-900 selection:bg-[#3048D8] selection:text-white">
        {/* Desktop Fixed Left Sidebar (~250px) */}
        <div className="hidden lg:flex lg:w-[252px] shrink-0 h-dvh z-30">
          <Sidebar role="student" />
        </div>

        {/* Tablet & Mobile Slide-Out Sidebar Drawer */}
        {mobileSidebarOpen && (
          <div
            className="lg:hidden fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-xs flex"
            onClick={() => setMobileSidebarOpen(false)}
          >
            <div
              className="w-[252px] h-full shadow-2xl flex flex-col"
              onClick={(e) => e.stopPropagation()}
            >
              <Sidebar role="student" onNavigate={() => setMobileSidebarOpen(false)} />
            </div>
          </div>
        )}

        {/* Right Column: Sticky Navbar + Independently Scrollable Main Content */}
        <div className="flex-1 min-w-0 min-h-0 h-dvh flex flex-col overflow-hidden">
          {/* Top Sticky White Navbar (~70px) */}
          <header
            ref={topBarRef}
            className="h-[70px] shrink-0 bg-white border-b border-slate-200/80 px-4 sm:px-6 lg:px-7 flex items-center justify-between gap-4 z-30"
          >
            <div className="flex items-center gap-3 flex-1 min-w-0">
              <button
                type="button"
                onClick={() => setMobileSidebarOpen(true)}
                className="lg:hidden p-2 rounded-xl text-slate-600 hover:bg-slate-100 cursor-pointer"
                aria-label="Open student menu"
              >
                <Menu className="w-5 h-5" />
              </button>

              {/* Search Bar on Left */}
              <form onSubmit={handleSearchSubmit} className="relative flex-1 max-w-md">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search projects, skills, or squads..."
                  className="w-full pl-10 pr-4 py-2 text-xs sm:text-sm rounded-xl bg-[#F7F9FD] border border-slate-200/90 text-slate-800 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:border-[#3048D8] focus:ring-2 focus:ring-blue-500/10 transition-all"
                />
              </form>
            </div>

            {/* Right: Notification Bell & Student Profile Dropdown */}
            <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
              {/* Notification Bell */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setNotifOpen((prev) => !prev);
                    setProfileOpen(false);
                  }}
                  aria-label="View notifications"
                  className="p-2 rounded-xl text-slate-500 hover:text-[#3048D8] hover:bg-slate-100 relative cursor-pointer transition-colors"
                >
                  <Bell className="w-5 h-5" />
                  {unreadCount > 0 && (
                    <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center ring-2 ring-white">
                      {unreadCount}
                    </span>
                  )}
                </button>

                {notifOpen && (
                  <div className="absolute right-0 mt-2 w-80 bg-white rounded-2xl shadow-xl border border-slate-200 py-2 z-50">
                    <div className="px-4 py-2 border-b border-slate-100 flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-900">Notifications</span>
                      <Link
                        to="/student/notifications"
                        onClick={() => setNotifOpen(false)}
                        className="text-[11px] font-semibold text-[#3048D8] hover:underline"
                      >
                        View all
                      </Link>
                    </div>
                    <div className="max-h-64 overflow-y-auto divide-y divide-slate-100">
                      {userNotifs.length === 0 ? (
                        <div className="py-6 text-center text-xs text-slate-400">
                          No notifications yet
                        </div>
                      ) : (
                        userNotifs.map((n) => (
                          <Link
                            key={n.id}
                            to={n.link || '/student/notifications'}
                            onClick={() => setNotifOpen(false)}
                            className={`block px-4 py-2.5 text-xs hover:bg-slate-50 ${
                              !n.isRead ? 'bg-blue-50/40' : ''
                            }`}
                          >
                            <div className="font-semibold text-slate-900 truncate">{n.title}</div>
                            <div className="text-slate-500 line-clamp-2 mt-0.5">{n.message}</div>
                          </Link>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Profile Dropdown */}
              {currentUser && (
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => {
                      setProfileOpen((prev) => !prev);
                      setNotifOpen(false);
                    }}
                    className="flex items-center gap-2.5 p-1 pr-2.5 rounded-full border border-slate-200 hover:border-blue-200 bg-white cursor-pointer transition-colors"
                  >
                    <Avatar
                      src={currentUser.avatar}
                      name={currentUser.name}
                      size="xs"
                      rounded="rounded-full"
                    />
                    <span className="hidden sm:inline text-xs font-bold text-slate-800 max-w-[120px] truncate">
                      {currentUser.name}
                    </span>
                    <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                  </button>

                  {profileOpen && (
                    <div className="absolute right-0 mt-2 w-52 bg-white rounded-2xl shadow-xl border border-slate-200 py-2 z-50 text-xs">
                      <div className="px-4 py-2 border-b border-slate-100">
                        <div className="font-bold text-slate-900 truncate">{currentUser.name}</div>
                        <div className="text-[11px] text-slate-500 truncate">{currentUser.email}</div>
                      </div>
                      <Link
                        to="/student/dashboard"
                        onClick={() => setProfileOpen(false)}
                        className="flex items-center gap-2 px-4 py-2 text-slate-700 hover:bg-slate-50 hover:text-[#3048D8]"
                      >
                        <LayoutDashboard className="w-3.5 h-3.5" />
                        <span>Dashboard</span>
                      </Link>
                      <Link
                        to="/student/portfolio"
                        onClick={() => setProfileOpen(false)}
                        className="flex items-center gap-2 px-4 py-2 text-slate-700 hover:bg-slate-50 hover:text-[#3048D8]"
                      >
                        <FolderGit2 className="w-3.5 h-3.5" />
                        <span>My Portfolio</span>
                      </Link>
                      <Link
                        to="/student/profile"
                        onClick={() => setProfileOpen(false)}
                        className="flex items-center gap-2 px-4 py-2 text-slate-700 hover:bg-slate-50 hover:text-[#3048D8]"
                      >
                        <UserIcon className="w-3.5 h-3.5" />
                        <span>Edit Profile</span>
                      </Link>
                      <div className="border-t border-slate-100 mt-1 pt-1">
                        <button
                          type="button"
                          onClick={() => {
                            logout();
                            navigate('/', { replace: true });
                          }}
                          className="w-full flex items-center gap-2 px-4 py-2 text-rose-600 hover:bg-rose-50 font-semibold cursor-pointer text-left"
                        >
                          <LogOut className="w-3.5 h-3.5" />
                          <span>Logout</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </header>

          {/* Independently Scrollable Main Content + Natural Bottom Footer */}
          <div className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden flex flex-col">
            <main className="flex-1 w-full p-4 sm:p-6 lg:px-7 lg:py-6">
              <Outlet />
            </main>

            <StudentFooter />
          </div>
        </div>

        <ToastContainer />
      </div>
    );
  }

  // Dedicated Business Workspace Shell matching BusinessDashboard
  if (role === 'business') {
    return (
      <div className="h-dvh w-full flex overflow-hidden bg-[#F7F9FF] text-[#111827] selection:bg-[#5942E8] selection:text-white">
        <div className="hidden lg:flex lg:w-[252px] shrink-0 h-dvh z-30">
          <Sidebar role="business" />
        </div>

        {mobileSidebarOpen && (
          <div
            className="lg:hidden fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-xs flex"
            onClick={() => setMobileSidebarOpen(false)}
          >
            <div
              className="w-[252px] h-full shadow-2xl flex flex-col"
              onClick={(e) => e.stopPropagation()}
            >
              <Sidebar role="business" onNavigate={() => setMobileSidebarOpen(false)} />
            </div>
          </div>
        )}

        <div className="flex-1 min-w-0 min-h-0 h-dvh flex flex-col overflow-hidden">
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

              <Link to="/" className="lg:hidden inline-flex items-center gap-2 shrink-0">
                <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-[#1769F5] to-[#7138E8] flex items-center justify-center text-white">
                  <Layers className="w-3.5 h-3.5" />
                </div>
                <span className="text-sm font-extrabold text-[#101B3C]">
                  Intern<span className="text-[#3158ED]">Bridge</span>
                </span>
              </Link>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  navigate('/business/projects');
                }}
                className="relative flex-1 max-w-md hidden sm:block"
              >
                <Search className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search projects or applicants..."
                  className="w-full pl-10 pr-4 py-2 text-xs sm:text-sm rounded-xl bg-[#F7F9FF] border border-slate-200/90 text-[#111827] placeholder:text-[#64748B]/75 focus:bg-white focus:outline-none focus:border-[#5942E8] focus:ring-4 focus:ring-indigo-500/10 transition-all"
                />
              </form>
            </div>

            <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
              <div className="relative">
                <button
                  type="button"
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
                </button>

                {notifOpen && (
                  <div className="absolute right-0 mt-2 w-80 bg-white rounded-2xl shadow-xl border border-slate-200 py-2 z-50">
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
                        userNotifs.map((n) => (
                          <Link
                            key={n.id}
                            to={n.link || '/business/notifications'}
                            onClick={() => setNotifOpen(false)}
                            className={`block px-4 py-2.5 text-xs hover:bg-slate-50 ${
                              !n.isRead ? 'bg-indigo-50/40' : ''
                            }`}
                          >
                            <div className="font-semibold text-[#111827] truncate">{n.title}</div>
                            <div className="text-[#64748B] line-clamp-2 mt-0.5">{n.message}</div>
                          </Link>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>

              {currentUser && (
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
                      src={currentUser.avatar}
                      name={currentUser.name}
                      size="xs"
                      rounded="rounded-full"
                    />
                    <span className="hidden sm:inline text-xs font-bold text-[#111827] max-w-[140px] truncate">
                      {currentUser.name}
                    </span>
                    <ChevronDown className="w-3.5 h-3.5 text-[#64748B]" />
                  </button>

                  {profileOpen && (
                    <div className="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-xl border border-slate-200 py-2 z-50 text-xs">
                      <div className="px-4 py-2 border-b border-slate-100">
                        <div className="font-bold text-[#111827] truncate">{currentUser.name}</div>
                        <div className="text-[11px] text-[#64748B] truncate">{currentUser.email}</div>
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
                          onClick={() => {
                            logout();
                            navigate('/', { replace: true });
                          }}
                          className="w-full flex items-center gap-2 px-4 py-2 text-rose-600 hover:bg-rose-50 font-semibold cursor-pointer text-left"
                        >
                          <LogOut className="w-3.5 h-3.5" />
                          <span>Sign Out</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </header>

          <div className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden flex flex-col">
            <main className="flex-1 w-full p-4 sm:p-6 lg:px-7 lg:py-6">
              <Outlet />
            </main>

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
    );
  }

  // Clean breadcrumbs for Admin workspace (untouched)
  const pathParts = location.pathname.split('/').filter(Boolean);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 selection:bg-indigo-500 selection:text-white">
      <Navbar />

      <div className="md:hidden bg-white border-b border-slate-200 px-4 py-2.5 flex items-center justify-between sticky top-16 z-30 shadow-2xs">
        <button
          onClick={() => setMobileSidebarOpen(!mobileSidebarOpen)}
          className="flex items-center gap-2 text-xs font-bold text-slate-800 bg-slate-100 hover:bg-slate-200 px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
        >
          {mobileSidebarOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4 text-indigo-600" />}
          <span>{role === 'business' ? 'Business Menu' : 'Admin Menu'}</span>
        </button>

        <div className="flex items-center gap-2">
          {role === 'business' && (
            <Link
              to="/business/projects/new"
              className="text-xs font-bold bg-teal-700 text-white px-3 py-1.5 rounded-lg flex items-center gap-1 shadow-2xs"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              <span>Post</span>
            </Link>
          )}
        </div>
      </div>

      {mobileSidebarOpen && (
        <div
          className="md:hidden fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-xs flex"
          onClick={() => setMobileSidebarOpen(false)}
        >
          <div
            className="w-72 bg-white h-full shadow-2xl flex flex-col animate-in slide-in-from-left duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-4 border-b border-slate-200 flex items-center justify-between">
              <span className="font-extrabold text-sm text-slate-900 capitalize">{role} Workspace</span>
              <button
                onClick={() => setMobileSidebarOpen(false)}
                className="p-1 rounded-lg hover:bg-slate-100 text-slate-500"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto" onClick={() => setMobileSidebarOpen(false)}>
              <Sidebar role={role} />
            </div>
          </div>
        </div>
      )}

      <div className="flex-1 flex items-start max-w-7xl w-full mx-auto relative">
        <div className="hidden md:block shrink-0 sticky top-16 self-start z-30">
          <Sidebar role={role} />
        </div>

        <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8">
          <div className="flex items-center gap-1.5 text-xs text-slate-500 mb-6 flex-wrap">
            <Link to="/" className="hover:text-slate-900">
              Home
            </Link>
            {pathParts.map((part, index) => {
              const url = `/${pathParts.slice(0, index + 1).join('/')}`;
              const isLast = index === pathParts.length - 1;
              const formatted = part.replace(/-/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase());

              return (
                <React.Fragment key={url}>
                  <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                  {isLast ? (
                    <span className="font-bold text-slate-900">{formatted}</span>
                  ) : (
                    <Link to={url} className="hover:text-slate-900">
                      {formatted}
                    </Link>
                  )}
                </React.Fragment>
              );
            })}
          </div>

          <Outlet />
        </main>
      </div>

      <Footer />
      <ToastContainer />
    </div>
  );
};
