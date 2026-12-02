import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, MotionConfig } from 'motion/react';
import { useApp } from '../../context/AppContext';
import {
  CheckCheck,
  ExternalLink,
  Inbox,
  Bell,
  Users,
  FileText,
  Sparkles,
  CheckCircle2,
  Settings,
  Check,
  RefreshCw,
  AlertCircle,
} from 'lucide-react';

const FILTER_TABS = [
  { id: 'all', label: 'All' },
  { id: 'unread', label: 'Unread' },
  { id: 'applications', label: 'Applications' },
  { id: 'teams', label: 'Teams' },
  { id: 'projects', label: 'Projects' },
  { id: 'system', label: 'System' },
];

const getNotificationCategory = (n) => {
  const type = (n.type || '').toLowerCase();
  const text = `${n.title || ''} ${n.message || ''}`.toLowerCase();

  if (type === 'team' || /team|squad|invitation|joined/.test(text)) return 'teams';
  if (
    type === 'application' ||
    type === 'selection' ||
    /application|shortlist|accepted|rejected|feedback/.test(text)
  ) {
    return 'applications';
  }
  if (type === 'project' || /project|brief/.test(text)) return 'projects';
  return 'system';
};

const getNotificationIcon = (n) => {
  const category = getNotificationCategory(n);
  if (n.type === 'selection') {
    return { Icon: CheckCircle2, style: 'bg-emerald-50 text-emerald-600 border-emerald-200/80' };
  }
  switch (category) {
    case 'teams':
      return { Icon: Users, style: 'bg-violet-50 text-violet-600 border-violet-200/80' };
    case 'applications':
      return { Icon: FileText, style: 'bg-indigo-50 text-[#3048D8] border-indigo-200/80' };
    case 'projects':
      return { Icon: Sparkles, style: 'bg-blue-50 text-[#3048D8] border-blue-200/80' };
    default:
      return { Icon: Settings, style: 'bg-slate-100 text-slate-600 border-slate-200/80' };
  }
};

export const StudentNotificationsPage = () => {
  const {
    notifications,
    currentUser,
    markNotificationAsRead,
    markAllNotificationsAsRead,
    refreshData,
  } = useApp();
  const navigate = useNavigate();

  const [filter, setFilter] = useState('all');
  const [isLoading, setIsLoading] = useState(false);
  const [apiError, setApiError] = useState('');

  const userNotifs = useMemo(() => {
    return notifications
      .filter((n) => !currentUser || n.userId === currentUser.id || n.userId === currentUser._id)
      .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
  }, [notifications, currentUser]);

  const unreadCount = useMemo(
    () => userNotifs.filter((n) => !n.isRead).length,
    [userNotifs]
  );

  const visibleNotifs = useMemo(() => {
    if (filter === 'all') return userNotifs;
    if (filter === 'unread') return userNotifs.filter((n) => !n.isRead);
    return userNotifs.filter((n) => getNotificationCategory(n) === filter);
  }, [userNotifs, filter]);

  const counts = useMemo(() => {
    return {
      all: userNotifs.length,
      unread: unreadCount,
      applications: userNotifs.filter((n) => getNotificationCategory(n) === 'applications').length,
      teams: userNotifs.filter((n) => getNotificationCategory(n) === 'teams').length,
      projects: userNotifs.filter((n) => getNotificationCategory(n) === 'projects').length,
      system: userNotifs.filter((n) => getNotificationCategory(n) === 'system').length,
    };
  }, [userNotifs, unreadCount]);

  const handleRetry = async () => {
    setApiError('');
    setIsLoading(true);
    try {
      if (typeof refreshData === 'function') {
        await refreshData();
      }
    } catch (err) {
      setApiError(err?.message || 'Unable to load notifications right now.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCardClick = (n) => {
    if (!n.isRead) {
      markNotificationAsRead(n.id);
    }
    if (n.link) {
      navigate(n.link);
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="space-y-6"
      >
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <h1 className="text-xl sm:text-2xl font-extrabold text-[#172044] tracking-tight">
                Notifications
              </h1>
              {unreadCount > 0 && (
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-blue-50 text-[#3048D8] border border-blue-200/80 tabular-nums">
                  {unreadCount} unread
                </span>
              )}
            </div>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Stay updated with your applications, teams and project activities.
            </p>
          </div>

          {unreadCount > 0 && (
            <button
              type="button"
              onClick={markAllNotificationsAsRead}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-white hover:bg-blue-50/70 text-[#172044] border border-slate-200 hover:border-blue-300 text-xs font-semibold rounded-xl transition-all cursor-pointer self-start sm:self-auto shadow-2xs"
            >
              <CheckCheck className="w-4 h-4 text-[#3048D8]" />
              <span>Mark All as Read</span>
            </button>
          )}
        </div>

        {/* Filter Tabs */}
        <div className="bg-white p-2 rounded-2xl border border-slate-200/85 shadow-2xs flex items-center gap-1.5 flex-wrap">
          {FILTER_TABS.map((tab) => {
            const active = filter === tab.id;
            const count = counts[tab.id] || 0;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer inline-flex items-center gap-1.5 ${
                  active
                    ? 'bg-[#3048D8] text-white shadow-xs'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`px-1.5 py-0.2 rounded-full text-[10px] font-bold tabular-nums ${
                    active ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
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

        {/* Notifications List */}
        {isLoading ? (
          <div className="bg-white rounded-2xl border border-slate-200/85 p-5 space-y-4 animate-pulse">
            {[1, 2, 3].map((i) => (
              <div key={i} className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-slate-200 shrink-0" />
                <div className="space-y-2 flex-1">
                  <div className="h-4 bg-slate-200 rounded w-1/3" />
                  <div className="h-3 bg-slate-100 rounded w-2/3" />
                </div>
              </div>
            ))}
          </div>
        ) : visibleNotifs.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200/85 p-10 sm:p-12 text-center space-y-3 shadow-2xs">
            <div className="w-12 h-12 rounded-2xl bg-blue-50 border border-blue-100 text-[#3048D8] flex items-center justify-center mx-auto">
              {filter === 'unread' ? <Bell className="w-6 h-6" /> : <Inbox className="w-6 h-6" />}
            </div>
            <h3 className="text-base font-bold text-[#172044]">
              {filter === 'unread' ? 'No unread notifications' : 'No notifications in this category'}
            </h3>
            <p className="text-xs sm:text-sm text-slate-500 max-w-md mx-auto">
              You&apos;re all caught up! Real-time updates about your applications, teams, and projects will appear here.
            </p>
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-slate-200/85 shadow-2xs divide-y divide-slate-100 overflow-hidden">
            {visibleNotifs.map((n) => {
              const { Icon, style } = getNotificationIcon(n);
              return (
                <div
                  key={n.id}
                  onClick={() => handleCardClick(n)}
                  className={`p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors ${
                    n.link ? 'cursor-pointer' : ''
                  } ${
                    !n.isRead
                      ? 'bg-blue-50/40 hover:bg-blue-50/65'
                      : 'hover:bg-slate-50/80'
                  }`}
                >
                  <div className="flex items-start gap-3.5 min-w-0">
                    <div
                      className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 mt-0.5 ${style}`}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="space-y-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <h4
                          className={`text-xs sm:text-sm ${
                            !n.isRead ? 'font-bold text-[#172044]' : 'font-semibold text-slate-700'
                          }`}
                        >
                          {n.title}
                        </h4>
                        {!n.isRead && (
                          <span
                            className="w-2 h-2 rounded-full bg-[#3048D8] shrink-0"
                            title="Unread"
                          />
                        )}
                      </div>
                      <p className="text-xs text-slate-600 leading-relaxed">{n.message}</p>
                      <div className="text-[11px] text-slate-400">
                        {n.createdAt
                          ? `${new Date(n.createdAt).toLocaleDateString('en-IN', {
                              day: 'numeric',
                              month: 'short',
                              year: 'numeric',
                            })} at ${new Date(n.createdAt).toLocaleTimeString([], {
                              hour: '2-digit',
                              minute: '2-digit',
                            })}`
                          : 'Recent'}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                    {!n.isRead && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          markNotificationAsRead(n.id);
                        }}
                        className="px-3 py-1.5 rounded-xl bg-white border border-slate-200 hover:border-blue-300 text-slate-700 hover:text-[#3048D8] text-xs font-semibold inline-flex items-center gap-1 cursor-pointer transition-colors"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>Mark as Read</span>
                      </button>
                    )}

                    {n.link && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleCardClick(n);
                        }}
                        className="px-3.5 py-1.5 bg-[#3048D8] hover:bg-[#253BB8] text-white font-semibold text-xs rounded-xl inline-flex items-center gap-1 cursor-pointer transition-colors shadow-2xs"
                      >
                        <span>Open</span>
                        <ExternalLink className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </motion.div>
    </MotionConfig>
  );
};
