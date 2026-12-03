import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence, MotionConfig } from 'motion/react';
import { useApp } from '../../context/AppContext';
import {
  CheckCheck,
  ExternalLink,
  Inbox,
  Bell,
  FileText,
  Briefcase,
  CheckCircle2,
  Check,
  RefreshCw,
  AlertCircle,
  MessageSquare,
} from 'lucide-react';

const cardVariants = {
  hidden: { opacity: 0, y: 12 },
  visible: (i) => ({
    opacity: 1,
    y: 0,
    transition: {
      delay: Math.min(i * 0.04, 0.25),
      duration: 0.3,
      ease: [0.16, 1, 0.3, 1],
    },
  }),
};

const getNotificationCategory = (n) => {
  const type = (n.type || '').toLowerCase();
  const text = `${n.title || ''} ${n.message || ''}`.toLowerCase();

  if (type === 'message') return 'messages';
  if (
    type === 'application' ||
    type === 'selection' ||
    /application|applicant|shortlist|selected|proposal|candidate/.test(text)
  ) {
    return 'applications';
  }
  if (type === 'project' || /project|brief|deadline/.test(text)) {
    return 'projects';
  }
  return 'applications';
};

const getNotificationIcon = (n) => {
  const category = getNotificationCategory(n);
  if (n.type === 'selection') {
    return {
      Icon: CheckCircle2,
      style: 'from-emerald-500/15 to-teal-500/15 text-emerald-600 border-emerald-200/70',
    };
  }
  switch (category) {
    case 'messages':
      return {
        Icon: MessageSquare,
        style: 'from-[#5942E8]/15 to-[#7138E8]/15 text-[#7138E8] border-violet-200/70',
      };
    case 'projects':
      return {
        Icon: Briefcase,
        style: 'from-[#1769F5]/15 to-[#3158ED]/15 text-[#1769F5] border-blue-200/70',
      };
    default:
      return {
        Icon: FileText,
        style: 'from-[#3158ED]/15 to-[#5942E8]/15 text-[#3158ED] border-indigo-200/70',
      };
  }
};

export const BusinessNotificationsPage = () => {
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

  const businessNotifs = useMemo(() => {
    return notifications
      .filter((n) => !currentUser || n.userId === currentUser.id || n.userId === currentUser._id)
      .sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());
  }, [notifications, currentUser]);

  const unreadCount = useMemo(
    () => businessNotifs.filter((n) => !n.isRead).length,
    [businessNotifs]
  );

  const hasMessageNotifs = useMemo(
    () => businessNotifs.some((n) => (n.type || '').toLowerCase() === 'message'),
    [businessNotifs]
  );

  const filterTabs = useMemo(() => {
    const base = [
      { id: 'all', label: 'All' },
      { id: 'unread', label: 'Unread' },
      { id: 'applications', label: 'Applications' },
      { id: 'projects', label: 'Projects' },
    ];
    if (hasMessageNotifs) {
      base.push({ id: 'messages', label: 'Messages' });
    }
    return base;
  }, [hasMessageNotifs]);

  const counts = useMemo(() => {
    return {
      all: businessNotifs.length,
      unread: unreadCount,
      applications: businessNotifs.filter((n) => getNotificationCategory(n) === 'applications').length,
      projects: businessNotifs.filter((n) => getNotificationCategory(n) === 'projects').length,
      messages: businessNotifs.filter((n) => getNotificationCategory(n) === 'messages').length,
    };
  }, [businessNotifs, unreadCount]);

  const visibleNotifs = useMemo(() => {
    if (filter === 'all') return businessNotifs;
    if (filter === 'unread') return businessNotifs.filter((n) => !n.isRead);
    return businessNotifs.filter((n) => getNotificationCategory(n) === filter);
  }, [businessNotifs, filter]);

  const handleMarkOneRead = (n) => {
    if (!n.isRead) {
      markNotificationAsRead(n.id);
    }
  };

  const handleCardClick = (n) => {
    handleMarkOneRead(n);
    if (n.link) {
      navigate(n.link);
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
      setApiError(err?.message || 'Unable to load notifications right now.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
        className="max-w-[1440px] mx-auto space-y-6"
      >
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2.5 flex-wrap">
              <h1 className="text-xl sm:text-2xl font-extrabold text-[#111827] tracking-tight">
                Notifications
              </h1>
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-white text-[#111827] border border-slate-200 tabular-nums">
                {businessNotifs.length} total
              </span>
              {unreadCount > 0 && (
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-gradient-to-r from-[#1769F5]/10 to-[#7138E8]/10 text-[#3158ED] border border-indigo-200/70 tabular-nums">
                  {unreadCount} unread
                </span>
              )}
            </div>
            <p className="text-xs sm:text-sm text-[#64748B]">
              Stay updated with your projects, applicants and business activities.
            </p>
          </div>

          {unreadCount > 0 && (
            <motion.button
              type="button"
              whileHover={{ y: -1, scale: 1.01 }}
              whileTap={{ scale: 0.98 }}
              onClick={markAllNotificationsAsRead}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-white hover:bg-indigo-50/70 text-[#111827] hover:text-[#3158ED] border border-slate-200 hover:border-indigo-300 text-xs font-semibold rounded-xl transition-all cursor-pointer self-start sm:self-auto shadow-2xs"
            >
              <CheckCheck className="w-4 h-4 text-[#3158ED]" />
              <span>Mark All as Read</span>
            </motion.button>
          )}
        </div>

        {/* Notification Filter Tabs */}
        <div className="bg-white p-2 rounded-2xl border border-slate-200/85 shadow-2xs overflow-x-auto">
          <div className="flex items-center gap-1.5 min-w-max">
            {filterTabs.map((tab) => {
              const active = filter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFilter(tab.id)}
                  className={`relative px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer inline-flex items-center gap-1.5 ${
                    active ? 'text-white' : 'text-[#64748B] hover:text-[#111827]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="businessNotifsTab"
                      transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                      className="absolute inset-0 rounded-xl bg-gradient-to-r from-[#1769F5] via-[#3158ED] to-[#7138E8] shadow-xs"
                    />
                  )}
                  <span className="relative z-10">{tab.label}</span>
                  <span
                    className={`relative z-10 px-1.5 py-0.2 rounded-full text-[10px] font-bold tabular-nums ${
                      active ? 'bg-white/20 text-white' : 'bg-slate-100 text-[#64748B]'
                    }`}
                  >
                    {counts[tab.id] || 0}
                  </span>
                </button>
              );
            })}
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

        {/* Loading / Empty / Notification List */}
        {isLoading ? (
          <div className="space-y-3 animate-pulse">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="bg-white rounded-2xl border border-slate-200/85 p-5 flex items-start gap-4"
              >
                <div className="w-10 h-10 rounded-xl bg-slate-200 shrink-0" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-slate-200 rounded w-1/3" />
                  <div className="h-3 bg-slate-100 rounded w-2/3" />
                </div>
              </div>
            ))}
          </div>
        ) : visibleNotifs.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-2xl border border-slate-200/85 p-10 sm:p-12 text-center space-y-3.5 shadow-2xs"
          >
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#1769F5]/10 to-[#7138E8]/15 text-[#3158ED] border border-indigo-100 flex items-center justify-center mx-auto">
              {filter === 'unread' ? <Bell className="w-7 h-7" /> : <Inbox className="w-7 h-7" />}
            </div>
            <div className="space-y-1">
              <h3 className="text-base font-bold text-[#111827]">You&apos;re all caught up!</h3>
              <p className="text-xs sm:text-sm text-[#64748B] max-w-md mx-auto leading-relaxed">
                New updates about your projects and applicants will appear here.
              </p>
            </div>
          </motion.div>
        ) : (
          <AnimatePresence mode="popLayout">
            <div className="space-y-3">
              {visibleNotifs.map((n, idx) => {
                const { Icon, style } = getNotificationIcon(n);
                return (
                  <motion.div
                    key={n.id}
                    custom={idx}
                    initial="hidden"
                    animate="visible"
                    exit={{ opacity: 0, y: -6 }}
                    variants={cardVariants}
                    onClick={() => handleCardClick(n)}
                    className={`bg-white rounded-2xl border p-4 sm:p-5 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all ${
                      n.link ? 'cursor-pointer' : ''
                    } ${
                      !n.isRead
                        ? 'border-indigo-200 border-l-4 border-l-[#1769F5] bg-indigo-50/20 hover:border-indigo-300 hover:shadow-sm'
                        : 'border-slate-200/85 hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-start gap-3.5 min-w-0">
                      <div
                        className={`w-10 h-10 rounded-xl bg-gradient-to-br border flex items-center justify-center shrink-0 mt-0.5 ${style}`}
                      >
                        <Icon className="w-4 h-4" />
                      </div>

                      <div className="space-y-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h4
                            className={`text-xs sm:text-sm ${
                              !n.isRead ? 'font-bold text-[#111827]' : 'font-semibold text-slate-700'
                            }`}
                          >
                            {n.title}
                          </h4>
                          {!n.isRead && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-blue-50 text-[#1769F5] text-[10px] font-bold">
                              <span className="w-1.5 h-1.5 rounded-full bg-[#1769F5]" />
                              New
                            </span>
                          )}
                        </div>

                        <p className="text-xs text-[#64748B] leading-relaxed">{n.message}</p>

                        <div className="text-[11px] text-[#64748B]/80">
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
                            handleMarkOneRead(n);
                          }}
                          className="px-3 py-1.5 rounded-xl bg-[#F7F9FF] border border-slate-200 hover:border-indigo-300 text-[#111827] hover:text-[#3158ED] text-xs font-semibold inline-flex items-center gap-1 cursor-pointer transition-colors"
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
                          className="px-3.5 py-1.5 bg-gradient-to-r from-[#1769F5] to-[#5942E8] hover:from-[#155EE0] hover:to-[#4B36D1] text-white font-semibold text-xs rounded-xl inline-flex items-center gap-1 cursor-pointer shadow-2xs transition-all"
                        >
                          <span>Open</span>
                          <ExternalLink className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </AnimatePresence>
        )}
      </motion.div>
    </MotionConfig>
  );
};
