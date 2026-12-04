import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence, MotionConfig } from 'motion/react';
import { useApp } from '../../context/AppContext';
import { Avatar } from '../../components/ui/Avatar';
import { AvatarUpload } from '../../components/ui/AvatarUpload';
import { CoverUpload } from '../../components/ui/CoverUpload';
import { AnimatedCounter } from '../../components/ui/AnimatedCounter';
import {
  Save,
  Building2,
  Globe,
  Mail,
  MapPin,
  User,
  ShieldCheck,
  Edit3,
  X,
  Briefcase,
  FolderKanban,
  Users,
  CheckCircle2,
  Sparkles,
  ExternalLink,
  AlertCircle,
  Loader2,
  Phone,
  Layers,
} from 'lucide-react';

const INPUT_CLASS =
  'w-full text-xs sm:text-sm text-[#111827] px-3.5 py-2.5 rounded-xl bg-[#F7F9FF] border border-slate-200 focus:bg-white focus:outline-none focus:border-[#5942E8] focus:ring-4 focus:ring-indigo-500/10 transition-all';

const cardVariants = {
  hidden: { opacity: 0, y: 14 },
  visible: (i) => ({
    opacity: 1,
    y: 0,
    transition: {
      delay: Math.min(i * 0.05, 0.3),
      duration: 0.35,
      ease: [0.16, 1, 0.3, 1],
    },
  }),
};

const isValidOptionalUrl = (val) => {
  if (!val || !val.trim()) return true;
  try {
    const parsed = new URL(val.trim());
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
};

export const BusinessProfilePage = () => {
  const {
    currentBusiness,
    businesses,
    projects,
    applications,
    currentUser,
    updateBusinessProfile,
    addToast,
  } = useApp();

  const business = currentBusiness || businesses[0] || null;

  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [formError, setFormError] = useState('');

  // Form fields (strictly backed by existing business model)
  const [name, setName] = useState('');
  const [logo, setLogo] = useState('');
  const [coverImage, setCoverImage] = useState('');
  const [businessType, setBusinessType] = useState('Retail & D2C');
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState('India');
  const [contactPerson, setContactPerson] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [websiteUrl, setWebsiteUrl] = useState('');

  useEffect(() => {
    if (business) {
      setName(business.companyName || business.name || currentUser?.name || '');
      setLogo(business.logo || currentUser?.avatar || '');
      setCoverImage(business.coverImage || currentUser?.coverImage || '');
      setBusinessType(business.businessType || 'Retail & D2C');
      setDescription(business.description || '');
      setLocation(business.location || 'India');
      setContactPerson(business.contactPerson || currentUser?.name || '');
      setContactEmail(business.contactEmail || currentUser?.email || '');
      setWebsiteUrl(business.websiteUrl || '');
    }
  }, [business, currentUser]);

  // Real company statistics from backend/context data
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

  const myApplications = useMemo(() => {
    if (!business && !currentUser) return [];
    return applications.filter(
      (a) =>
        a.businessId === business?.id ||
        a.businessId === business?._id ||
        myProjectIds.has(a.projectId)
    );
  }, [applications, business, currentUser, myProjectIds]);

  const stats = useMemo(() => {
    const totalProjects = myProjects.length;
    const activeProjects = myProjects.filter(
      (p) => p.status === 'Open' || p.status === 'Under Review'
    ).length;
    const totalApplicants = myApplications.length;
    const selectedStudents = myApplications.filter(
      (a) => a.status === 'Selected' || a.status === 'Accepted'
    ).length;
    return { totalProjects, activeProjects, totalApplicants, selectedStudents };
  }, [myProjects, myApplications]);

  const handleCancelEdit = () => {
    setFormError('');
    if (business) {
      setName(business.companyName || business.name || currentUser?.name || '');
      setLogo(business.logo || currentUser?.avatar || '');
      setCoverImage(business.coverImage || currentUser?.coverImage || '');
      setBusinessType(business.businessType || 'Retail & D2C');
      setDescription(business.description || '');
      setLocation(business.location || 'India');
      setContactPerson(business.contactPerson || currentUser?.name || '');
      setContactEmail(business.contactEmail || currentUser?.email || '');
      setWebsiteUrl(business.websiteUrl || '');
    }
    setIsEditing(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    if (!name.trim() || name.trim().length < 2) {
      setFormError('Company name must be at least 2 characters.');
      return;
    }
    if (!location.trim()) {
      setFormError('Location is required.');
      return;
    }
    if (!contactPerson.trim()) {
      setFormError('Contact person is required.');
      return;
    }
    if (!contactEmail.trim() || !contactEmail.includes('@')) {
      setFormError('Please enter a valid business email address.');
      return;
    }
    if (!isValidOptionalUrl(websiteUrl)) {
      setFormError('Website URL must start with http:// or https://');
      return;
    }

    setIsSaving(true);
    try {
      await Promise.resolve(
        updateBusinessProfile({
          name: name.trim(),
          companyName: name.trim(),
          logo,
          avatar: logo,
          coverImage,
          businessType,
          description: description.trim(),
          location: location.trim(),
          contactPerson: contactPerson.trim(),
          contactEmail: contactEmail.trim(),
          websiteUrl: websiteUrl.trim(),
        })
      );
      setIsEditing(false);
      addToast('Profile Updated', 'Your company profile has been saved.');
    } catch (err) {
      const msg = err?.message || 'Unable to update company profile right now.';
      setFormError(msg);
      addToast('Update Failed', msg, 'error');
    } finally {
      setIsSaving(false);
    }
  };

  const displayName = business?.companyName || business?.name || currentUser?.name || 'Business Partner';

  return (
    <MotionConfig reducedMotion="user">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
        className="max-w-[1440px] mx-auto space-y-6"
      >
        {/* Profile Header Card */}
        <section className="relative overflow-hidden rounded-2xl bg-white border border-slate-200/85 shadow-[0_6px_28px_rgba(16,27,60,0.05)]">
          {/* Cover / Banner Photo displayed behind profile photo */}
          <div className="relative h-28 sm:h-40 w-full bg-gradient-to-r from-[#1769F5] via-[#3158ED] to-[#7138E8] group overflow-hidden">
            {(coverImage || business?.coverImage || currentUser?.coverImage) && (
              <img
                src={coverImage || business?.coverImage || currentUser?.coverImage}
                alt={`${displayName} cover banner`}
                className="w-full h-full object-cover"
              />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/35 via-transparent to-transparent" />
            {!isEditing && (
              <button
                type="button"
                onClick={() => setIsEditing(true)}
                className="absolute top-3 right-3 px-3 py-1.5 rounded-xl bg-slate-900/55 hover:bg-slate-900/75 text-white text-[11px] font-semibold inline-flex items-center gap-1.5 backdrop-blur-xs opacity-90 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity cursor-pointer"
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>{(coverImage || business?.coverImage || currentUser?.coverImage) ? 'Change Cover' : 'Add Cover Photo'}</span>
              </button>
            )}
          </div>

          <div className="relative px-5 sm:px-7 pb-5 sm:pb-7 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="flex flex-col sm:flex-row sm:items-end gap-5 min-w-0">
              <div className="relative group self-start sm:self-auto shrink-0 -mt-12 sm:-mt-14">
                <div className="p-1 rounded-2xl bg-white shadow-md ring-1 ring-slate-200/80">
                  <Avatar
                    src={logo || business?.logo || currentUser?.avatar}
                    name={displayName}
                    size="2xl"
                    rounded="rounded-2xl"
                  />
                </div>
                {!isEditing && (
                  <button
                    type="button"
                    onClick={() => setIsEditing(true)}
                    title="Change company logo"
                    className="absolute inset-0 rounded-2xl bg-slate-950/45 text-white flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer text-[11px] font-bold"
                  >
                    <Edit3 className="w-4 h-4 mb-0.5" />
                    <span>Change Logo</span>
                  </button>
                )}
              </div>

              <div className="space-y-1.5 min-w-0 pt-1 sm:pt-3">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-indigo-50 border border-indigo-200/70 text-[11px] font-bold text-[#5942E8]">
                    <Building2 className="w-3 h-3 text-[#1769F5]" />
                    <span>{business?.businessType || businessType}</span>
                  </span>

                  {business?.isVerified && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200/80 text-[11px] font-bold text-emerald-700">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      <span>Verified Business</span>
                    </span>
                  )}
                </div>

                <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#111827] truncate">
                  {displayName}
                </h1>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs sm:text-sm text-[#64748B]">
                  {(business?.location || location) && (
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="w-4 h-4 text-[#3158ED]" />
                      <span>{business?.location || location}</span>
                    </span>
                  )}
                  {(business?.contactEmail || currentUser?.email) && (
                    <span className="inline-flex items-center gap-1.5">
                      <Mail className="w-4 h-4 text-[#5942E8]" />
                      <span>{business?.contactEmail || currentUser?.email}</span>
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2.5 shrink-0 self-start lg:self-center">
              {isEditing ? (
                <button
                  type="button"
                  onClick={handleCancelEdit}
                  className="px-4 py-2.5 rounded-xl bg-white border border-slate-200 hover:border-slate-300 text-xs font-semibold text-[#111827] inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                >
                  <X className="w-4 h-4 text-[#64748B]" />
                  <span>Cancel</span>
                </button>
              ) : (
                <motion.button
                  type="button"
                  whileHover={{ y: -1.5, scale: 1.01 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setIsEditing(true)}
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#1769F5] via-[#3158ED] to-[#7138E8] hover:from-[#155EE0] hover:to-[#632CD9] text-white text-xs sm:text-sm font-bold inline-flex items-center gap-2 shadow-md shadow-indigo-600/20 cursor-pointer transition-all"
                >
                  <Edit3 className="w-4 h-4" />
                  <span>Edit Profile</span>
                </motion.button>
              )}
            </div>
          </div>
        </section>

        {/* 4 Company Statistics Cards */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              label: 'Total Projects',
              value: stats.totalProjects,
              icon: FolderKanban,
              iconBg: 'from-[#1769F5]/15 to-[#3158ED]/15 text-[#1769F5]',
            },
            {
              label: 'Active Projects',
              value: stats.activeProjects,
              icon: Briefcase,
              iconBg: 'from-[#3158ED]/15 to-[#5942E8]/15 text-[#3158ED]',
            },
            {
              label: 'Total Applicants',
              value: stats.totalApplicants,
              icon: Users,
              iconBg: 'from-[#5942E8]/15 to-[#7138E8]/15 text-[#5942E8]',
            },
            {
              label: 'Selected Students',
              value: stats.selectedStudents,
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
                whileHover={{ y: -2 }}
                className="bg-white rounded-2xl border border-slate-200/85 p-4 sm:p-5 shadow-2xs hover:border-indigo-200 transition-all"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#64748B]">{stat.label}</span>
                  <div
                    className={`w-8 h-8 rounded-xl bg-gradient-to-br flex items-center justify-center ${stat.iconBg}`}
                  >
                    <StatIcon className="w-4 h-4" />
                  </div>
                </div>
                <div className="mt-2 text-2xl font-extrabold text-[#111827]">
                  <AnimatedCounter value={stat.value} />
                </div>
              </motion.div>
            );
          })}
        </section>

        {/* Form Error */}
        {formError && (
          <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2.5">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>{formError}</span>
          </div>
        )}

        {/* View Mode vs Edit Mode */}
        <AnimatePresence mode="wait">
          {isEditing ? (
            <motion.form
              key="edit-form"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
              onSubmit={handleSubmit}
              className="bg-white rounded-2xl border border-slate-200/85 p-5 sm:p-7 shadow-2xs space-y-6"
            >
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <div>
                  <h2 className="text-base font-bold text-[#111827]">Edit Company Profile</h2>
                  <p className="text-xs text-[#64748B] mt-0.5">
                    Update your brand identity, domain, and contact details.
                  </p>
                </div>
              </div>

              {/* Cover & Logo Upload */}
              <CoverUpload
                currentCover={coverImage}
                onCoverChange={(newUrl) => setCoverImage(newUrl)}
                label="Company Cover / Banner Photo"
                helperText="Displayed behind your company logo on your profile. JPG, PNG, WEBP, or GIF up to 5MB."
              />

              <AvatarUpload
                currentAvatar={logo}
                name={name || 'Company'}
                onAvatarChange={(newUrl) => setLogo(newUrl)}
                label="Company Brand Logo"
                helperText="Upload your official company logo or emblem. JPG, PNG, WEBP, or GIF up to 5MB."
                role="business"
              />

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-2 border-t border-slate-100">
                {/* Left Column: Company Info */}
                <div className="space-y-4">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[#64748B]">
                    Company Information
                  </h3>

                  <div>
                    <label className="block text-xs font-semibold text-[#111827] mb-1.5">
                      Company Name <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Bangalore TechRetail Solutions"
                      className={INPUT_CLASS}
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-[#111827] mb-1.5">
                        Industry / Company Type
                      </label>
                      <select
                        value={businessType}
                        onChange={(e) => setBusinessType(e.target.value)}
                        className={INPUT_CLASS}
                      >
                        <option value="Retail & D2C">Retail &amp; D2C</option>
                        <option value="Tech Startup">Tech Startup</option>
                        <option value="Food & Beverage">Food &amp; Beverage</option>
                        <option value="Education">Education</option>
                        <option value="Agency & Creative">Agency &amp; Creative</option>
                        <option value="Logistics">Logistics</option>
                        <option value="Healthcare">Healthcare</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-[#111827] mb-1.5">
                        Location <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={location}
                        onChange={(e) => setLocation(e.target.value)}
                        placeholder="e.g. Bengaluru, India"
                        className={INPUT_CLASS}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#111827] mb-1.5">
                      Company Description
                    </label>
                    <textarea
                      rows={4}
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="Describe your company's mission, products, and collaboration style..."
                      className={INPUT_CLASS}
                    />
                  </div>
                </div>

                {/* Right Column: Contact Info */}
                <div className="space-y-4">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[#64748B]">
                    Contact &amp; Website
                  </h3>

                  <div>
                    <label className="block text-xs font-semibold text-[#111827] mb-1.5">
                      Contact Person <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={contactPerson}
                      onChange={(e) => setContactPerson(e.target.value)}
                      placeholder="e.g. Priya Sharma (Product Lead)"
                      className={INPUT_CLASS}
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#111827] mb-1.5">
                      Business Email <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="email"
                      required
                      value={contactEmail}
                      onChange={(e) => setContactEmail(e.target.value)}
                      placeholder="contact@company.in"
                      className={INPUT_CLASS}
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#111827] mb-1.5">
                      Official Website URL (Optional)
                    </label>
                    <input
                      type="url"
                      value={websiteUrl}
                      onChange={(e) => setWebsiteUrl(e.target.value)}
                      placeholder="https://company.in"
                      className={INPUT_CLASS}
                    />
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <p className="text-[11px] text-[#64748B]">
                  Updates automatically reflect on your posted project briefs and applicant views.
                </p>

                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={handleCancelEdit}
                    className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-[#111827] text-xs font-semibold cursor-pointer transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSaving}
                    className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#1769F5] via-[#3158ED] to-[#7138E8] hover:from-[#155EE0] hover:to-[#632CD9] disabled:opacity-60 text-white text-xs font-bold inline-flex items-center gap-2 shadow-md shadow-indigo-600/20 cursor-pointer transition-all"
                  >
                    {isSaving ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Save className="w-4 h-4" />
                    )}
                    <span>{isSaving ? 'Saving...' : 'Save Changes'}</span>
                  </button>
                </div>
              </div>
            </motion.form>
          ) : (
            <motion.div
              key="view-profile"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
              className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start"
            >
              {/* Left (2 cols): Company Description & Details */}
              <div className="lg:col-span-2 space-y-6">
                <div className="bg-white rounded-2xl border border-slate-200/85 p-5 sm:p-6 shadow-2xs space-y-3">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-[#3158ED]" />
                    <h2 className="text-base font-bold text-[#111827]">Company Description</h2>
                  </div>
                  <p className="text-xs sm:text-sm text-[#64748B] leading-relaxed">
                    {business?.description ||
                      'No company description added yet. Click Edit Profile to tell student applicants about your mission and products.'}
                  </p>
                </div>

                <div className="bg-white rounded-2xl border border-slate-200/85 p-5 sm:p-6 shadow-2xs space-y-4">
                  <h2 className="text-base font-bold text-[#111827]">Company Information</h2>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                    <div className="p-3.5 rounded-xl bg-[#F7F9FF] border border-slate-200/80 space-y-1">
                      <div className="text-[11px] font-semibold text-[#64748B] flex items-center gap-1.5">
                        <Building2 className="w-3.5 h-3.5 text-[#1769F5]" />
                        <span>Company Name</span>
                      </div>
                      <div className="font-bold text-[#111827]">{displayName}</div>
                    </div>

                    <div className="p-3.5 rounded-xl bg-[#F7F9FF] border border-slate-200/80 space-y-1">
                      <div className="text-[11px] font-semibold text-[#64748B] flex items-center gap-1.5">
                        <Layers className="w-3.5 h-3.5 text-[#5942E8]" />
                        <span>Industry / Company Type</span>
                      </div>
                      <div className="font-bold text-[#111827]">
                        {business?.industry || business?.businessType || 'Not specified'}
                      </div>
                    </div>

                    <div className="p-3.5 rounded-xl bg-[#F7F9FF] border border-slate-200/80 space-y-1">
                      <div className="text-[11px] font-semibold text-[#64748B] flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-[#3158ED]" />
                        <span>Location</span>
                      </div>
                      <div className="font-bold text-[#111827]">
                        {business?.location || 'Not specified'}
                      </div>
                    </div>

                    <div className="p-3.5 rounded-xl bg-[#F7F9FF] border border-slate-200/80 space-y-1">
                      <div className="text-[11px] font-semibold text-[#64748B] flex items-center gap-1.5">
                        <Globe className="w-3.5 h-3.5 text-[#7138E8]" />
                        <span>Website</span>
                      </div>
                      {business?.websiteUrl ? (
                        <a
                          href={business.websiteUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="font-bold text-[#3158ED] hover:underline inline-flex items-center gap-1 break-all"
                        >
                          <span>{business.websiteUrl}</span>
                          <ExternalLink className="w-3 h-3 shrink-0" />
                        </a>
                      ) : (
                        <div className="font-semibold text-[#64748B]">Not provided</div>
                      )}
                    </div>

                    {business?.phone && (
                      <div className="p-3.5 rounded-xl bg-[#F7F9FF] border border-slate-200/80 space-y-1">
                        <div className="text-[11px] font-semibold text-[#64748B] flex items-center gap-1.5">
                          <Phone className="w-3.5 h-3.5 text-[#1769F5]" />
                          <span>Phone Number</span>
                        </div>
                        <div className="font-bold text-[#111827]">{business.phone}</div>
                      </div>
                    )}

                    {business?.companySize && (
                      <div className="p-3.5 rounded-xl bg-[#F7F9FF] border border-slate-200/80 space-y-1">
                        <div className="text-[11px] font-semibold text-[#64748B] flex items-center gap-1.5">
                          <Users className="w-3.5 h-3.5 text-[#5942E8]" />
                          <span>Company Size</span>
                        </div>
                        <div className="font-bold text-[#111827]">{business.companySize}</div>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Right (1 col): Contact & Quick Actions */}
              <div className="space-y-6">
                <div className="bg-white rounded-2xl border border-slate-200/85 p-5 sm:p-6 shadow-2xs space-y-4">
                  <h2 className="text-base font-bold text-[#111827]">Primary Contact</h2>

                  <div className="space-y-3 text-xs">
                    <div className="p-3.5 rounded-xl bg-[#F7F9FF] border border-slate-200/80 space-y-1">
                      <div className="text-[11px] font-semibold text-[#64748B] flex items-center gap-1.5">
                        <User className="w-3.5 h-3.5 text-[#3158ED]" />
                        <span>Contact Person</span>
                      </div>
                      <div className="font-bold text-[#111827]">
                        {business?.contactPerson || currentUser?.name || 'Not specified'}
                      </div>
                    </div>

                    <div className="p-3.5 rounded-xl bg-[#F7F9FF] border border-slate-200/80 space-y-1">
                      <div className="text-[11px] font-semibold text-[#64748B] flex items-center gap-1.5">
                        <Mail className="w-3.5 h-3.5 text-[#5942E8]" />
                        <span>Business Email</span>
                      </div>
                      <div className="font-bold text-[#111827] break-all">
                        {business?.contactEmail || currentUser?.email || 'Not specified'}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="bg-white rounded-2xl border border-slate-200/85 p-5 sm:p-6 shadow-2xs space-y-3">
                  <h3 className="text-sm font-bold text-[#111827]">Quick Workspace Links</h3>
                  <div className="flex flex-col gap-2 text-xs">
                    <Link
                      to="/business/projects"
                      className="px-3.5 py-2.5 rounded-xl bg-[#F7F9FF] hover:bg-indigo-50 text-[#111827] hover:text-[#3158ED] border border-slate-200/80 font-semibold flex items-center justify-between transition-colors"
                    >
                      <span>View Active Projects</span>
                      <Briefcase className="w-3.5 h-3.5" />
                    </Link>
                    <Link
                      to="/business/applicants"
                      className="px-3.5 py-2.5 rounded-xl bg-[#F7F9FF] hover:bg-indigo-50 text-[#111827] hover:text-[#3158ED] border border-slate-200/80 font-semibold flex items-center justify-between transition-colors"
                    >
                      <span>Review Applicants</span>
                      <Users className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </MotionConfig>
  );
};
