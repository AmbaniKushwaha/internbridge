import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { Avatar } from '../../components/ui/Avatar';
import { AvatarUpload } from '../../components/ui/AvatarUpload';
import { CoverUpload } from '../../components/ui/CoverUpload';
import {
  User,
  Mail,
  GraduationCap,
  Building,
  MapPin,
  Calendar,
  Briefcase,
  Clock,
  Globe,
  Github,
  Linkedin,
  Edit3,
  Eye,
  Save,
  X,
  ExternalLink,
  ShieldCheck,
  Sparkles,
  Layers,
  CheckCircle2,
  AlertCircle,
  Loader2,
} from 'lucide-react';

export const UserProfilePage = ({ defaultEdit = false }) => {
  const {
    currentUser,
    currentStudent,
    currentBusiness,
    students,
    businesses,
    projects,
    teams,
    applications,
    updateUserProfile,
    updateStudentProfile,
    updateBusinessProfile,
    addToast,
  } = useApp();

  const navigate = useNavigate();

  const [isEditing, setIsEditing] = useState(defaultEdit);
  const [isSaving, setIsSaving] = useState(false);
  const [formError, setFormError] = useState('');

  // Common fields
  const [name, setName] = useState('');
  const [avatar, setAvatar] = useState('');
  const [coverImage, setCoverImage] = useState('');

  // Student specific fields
  const [college, setCollege] = useState('');
  const [course, setCourse] = useState('');
  const [graduationYear, setGraduationYear] = useState(2026);
  const [bio, setBio] = useState('');
  const [skillsStr, setSkillsStr] = useState('');
  const [interestsStr, setInterestsStr] = useState('');
  const [availability, setAvailability] = useState('15-25 hrs/week');
  const [preferredArrangement, setPreferredArrangement] = useState('Remote');
  const [experienceLevel, setExperienceLevel] = useState('Intermediate');
  const [githubUrl, setGithubUrl] = useState('');
  const [linkedinUrl, setLinkedinUrl] = useState('');
  const [websiteUrl, setWebsiteUrl] = useState('');

  // Business specific fields
  const [companyName, setCompanyName] = useState('');
  const [businessType, setBusinessType] = useState('Retail & D2C');
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState('India');
  const [contactPerson, setContactPerson] = useState('');
  const [contactEmail, setContactEmail] = useState('');

  // Populate data when current user / profiles load
  useEffect(() => {
    if (currentUser) {
      setName(currentUser.name || '');
      setAvatar(currentUser.avatar || '');
      setCoverImage(currentUser.coverImage || '');
    }

    if (currentUser?.role === 'student') {
      const student = currentStudent || students[0];
      if (student) {
        setName(student.name || currentUser?.name || '');
        setAvatar(student.avatar || currentUser?.avatar || '');
        setCoverImage(student.coverImage || currentUser?.coverImage || '');
        setCollege(student.college || '');
        setCourse(student.course || '');
        setGraduationYear(student.graduationYear || 2026);
        setBio(student.bio || '');
        setSkillsStr((student.selfReportedSkills || []).join(', '));
        setInterestsStr((student.interests || []).join(', '));
        setAvailability(student.availability || '15-25 hrs/week');
        setPreferredArrangement(student.preferredArrangement || 'Remote');
        setExperienceLevel(student.experienceLevel || 'Intermediate');
        setGithubUrl(student.githubUrl || '');
        setLinkedinUrl(student.linkedinUrl || '');
        setWebsiteUrl(student.websiteUrl || '');
      }
    } else if (currentUser?.role === 'business') {
      const business = currentBusiness || businesses[0];
      if (business) {
        setName(business.name || business.companyName || currentUser?.name || '');
        setCompanyName(business.companyName || business.name || currentUser?.name || '');
        setAvatar(business.logo || currentUser?.avatar || '');
        setCoverImage(business.coverImage || currentUser?.coverImage || '');
        setBusinessType(business.businessType || 'Retail & D2C');
        setDescription(business.description || '');
        setLocation(business.location || 'India');
        setContactPerson(business.contactPerson || currentUser?.name || '');
        setContactEmail(business.contactEmail || currentUser?.email || '');
        setWebsiteUrl(business.websiteUrl || '');
      }
    }
  }, [currentUser, currentStudent, currentBusiness, students, businesses]);

  if (!currentUser) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center space-y-4">
        <h2 className="text-xl font-bold text-slate-900">Please Sign In</h2>
        <p className="text-xs text-slate-500">You must be logged in to view your profile.</p>
        <Link
          to="/login"
          className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white text-xs font-semibold rounded-xl"
        >
          Sign In to Your Account
        </Link>
      </div>
    );
  }

  const role = currentUser.role || 'student';
  const student = currentStudent || students[0];
  const business = currentBusiness || businesses[0];

  // Stats calculation
  const myApplicationsCount = applications.filter(
    (a) => a.studentId === student?.id || a.studentId === currentUser.id || a.businessId === business?.id
  ).length;

  const myTeamsCount = teams.filter(
    (t) =>
      t.leaderId === student?.id ||
      t.members?.some((m) => m.studentId === student?.id || m.studentId === currentUser.id)
  ).length;

  const myProjectsCount = projects.filter(
    (p) => p.businessId === business?.id || p.businessUser === currentUser.id
  ).length;

  const handleSave = async (e) => {
    e.preventDefault();
    setFormError('');

    if (!name.trim() || name.trim().length < 2) {
      setFormError('Full name must be at least 2 characters long.');
      return;
    }

    if (role === 'student' && graduationYear) {
      const yr = Number(graduationYear);
      if (isNaN(yr) || yr < 1980 || yr > 2040) {
        setFormError('Graduation year must be between 1980 and 2040.');
        return;
      }
    }

    if (role === 'business' && companyName && companyName.trim().length < 2) {
      setFormError('Company name must be at least 2 characters long.');
      return;
    }

    setIsSaving(true);

    try {
      if (role === 'student') {
        const skills = skillsStr.split(',').map((s) => s.trim()).filter(Boolean);
        const interests = interestsStr.split(',').map((s) => s.trim()).filter(Boolean);

        await updateStudentProfile({
          name: name.trim(),
          avatar,
          coverImage,
          college: college.trim(),
          course: course.trim(),
          graduationYear: Number(graduationYear),
          bio: bio.trim(),
          selfReportedSkills: skills,
          interests,
          availability,
          preferredArrangement,
          experienceLevel,
          githubUrl: githubUrl.trim(),
          linkedinUrl: linkedinUrl.trim(),
          websiteUrl: websiteUrl.trim(),
        });
      } else if (role === 'business') {
        await updateBusinessProfile({
          name: name.trim(),
          companyName: (companyName || name).trim(),
          avatar,
          logo: avatar,
          coverImage,
          businessType,
          description: description.trim(),
          location: location.trim(),
          contactPerson: (contactPerson || name).trim(),
          contactEmail: (contactEmail || currentUser.email).trim(),
          websiteUrl: websiteUrl.trim(),
        });
      } else {
        await updateUserProfile({
          name: name.trim(),
          avatar,
          coverImage,
        });
      }

      setIsEditing(false);
      addToast('Profile Saved', 'Your profile details and picture have been updated in the database.');
    } catch (err) {
      console.error('Failed to save profile:', err);
      setFormError(err.message || 'Failed to save profile changes. Please try again.');
      addToast('Update Failed', err.message || 'Could not save profile.', 'error');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in duration-200">
      {/* Top Header / Breadcrumb */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
            {isEditing ? 'Edit Profile' : 'My Profile'}
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            {isEditing
              ? 'Update your personal details, credentials, and profile picture.'
              : 'View and manage your account credentials and public profile information.'}
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          {isEditing ? (
            <button
              type="button"
              onClick={() => setIsEditing(false)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-white hover:bg-slate-100 rounded-xl border border-slate-200 shadow-2xs transition-colors cursor-pointer"
            >
              <Eye className="w-3.5 h-3.5 text-slate-500" />
              <span>Cancel & View</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setIsEditing(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-xs transition-colors cursor-pointer"
            >
              <Edit3 className="w-3.5 h-3.5" />
              <span>Edit Profile</span>
            </button>
          )}

          {role === 'student' && student && (
            <Link
              to={`/students/${student.id}`}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 rounded-xl border border-indigo-200/80 transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Public View</span>
            </Link>
          )}
        </div>
      </div>

      {formError && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2.5">
          <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
          <span>{formError}</span>
        </div>
      )}

      {/* Hero Overview Card */}
      <div className="bg-white rounded-3xl border border-slate-200/90 shadow-xs overflow-hidden">
        <div className="h-32 sm:h-44 bg-gradient-to-r from-indigo-600 via-indigo-700 to-purple-700 relative group overflow-hidden">
          {(coverImage || currentUser.coverImage) && (
            <img
              src={coverImage || currentUser.coverImage}
              alt={`${name || currentUser.name} cover banner`}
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
              <span>{(coverImage || currentUser.coverImage) ? 'Change Cover' : 'Add Cover Photo'}</span>
            </button>
          )}
        </div>

        <div className="px-6 sm:px-8 pb-6 sm:pb-8 relative">
          <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4 -mt-14 sm:-mt-16 mb-5">
            <div className="relative group">
              <Avatar
                src={avatar || currentUser.avatar}
                name={name || currentUser.name}
                size="2xl"
                rounded="rounded-2xl"
                className="w-24 h-24 sm:w-28 sm:h-28 ring-4 ring-white shadow-lg bg-white"
              />
              {!isEditing && (
                <button
                  type="button"
                  onClick={() => setIsEditing(true)}
                  title="Click to change profile picture"
                  className="absolute inset-0 rounded-2xl bg-black/40 text-white flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer text-[10px] font-bold"
                >
                  <Edit3 className="w-4 h-4 mb-0.5" />
                  <span>Change</span>
                </button>
              )}
            </div>

            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border capitalize bg-emerald-50 text-emerald-700 border-emerald-200">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                {role} Account
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-slate-100 text-slate-700 border border-slate-200">
                <ShieldCheck className="w-3.5 h-3.5 text-indigo-600" />
                Verified
              </span>
            </div>
          </div>

          <div className="space-y-1">
            <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
              {name || currentUser.name}
            </h2>
            <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500">
              <span className="flex items-center gap-1">
                <Mail className="w-3.5 h-3.5 text-slate-400" />
                {currentUser.email}
              </span>
              {role === 'student' && college && (
                <span className="flex items-center gap-1">
                  <GraduationCap className="w-3.5 h-3.5 text-slate-400" />
                  {college}
                </span>
              )}
              {role === 'business' && location && (
                <span className="flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-slate-400" />
                  {location}
                </span>
              )}
            </div>
          </div>

          {/* Quick Stats Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6 pt-6 border-t border-slate-100">
            {role === 'student' ? (
              <>
                <div className="bg-slate-50/70 p-3 rounded-2xl border border-slate-100">
                  <div className="text-[11px] font-medium text-slate-500">Applications</div>
                  <div className="text-lg font-black text-slate-900">{myApplicationsCount}</div>
                </div>
                <div className="bg-slate-50/70 p-3 rounded-2xl border border-slate-100">
                  <div className="text-[11px] font-medium text-slate-500">Squads & Teams</div>
                  <div className="text-lg font-black text-slate-900">{myTeamsCount}</div>
                </div>
                <div className="bg-slate-50/70 p-3 rounded-2xl border border-slate-100">
                  <div className="text-[11px] font-medium text-slate-500">Skills Listed</div>
                  <div className="text-lg font-black text-slate-900">
                    {skillsStr ? skillsStr.split(',').filter(Boolean).length : 0}
                  </div>
                </div>
                <div className="bg-slate-50/70 p-3 rounded-2xl border border-slate-100">
                  <div className="text-[11px] font-medium text-slate-500">Graduation</div>
                  <div className="text-lg font-black text-slate-900">{graduationYear || 2026}</div>
                </div>
              </>
            ) : role === 'business' ? (
              <>
                <div className="bg-slate-50/70 p-3 rounded-2xl border border-slate-100">
                  <div className="text-[11px] font-medium text-slate-500">Active Briefs</div>
                  <div className="text-lg font-black text-slate-900">{myProjectsCount}</div>
                </div>
                <div className="bg-slate-50/70 p-3 rounded-2xl border border-slate-100">
                  <div className="text-[11px] font-medium text-slate-500">Domain</div>
                  <div className="text-xs font-black text-slate-900 truncate mt-1">{businessType}</div>
                </div>
                <div className="bg-slate-50/70 p-3 rounded-2xl border border-slate-100">
                  <div className="text-[11px] font-medium text-slate-500">Applications</div>
                  <div className="text-lg font-black text-slate-900">{myApplicationsCount}</div>
                </div>
                <div className="bg-slate-50/70 p-3 rounded-2xl border border-slate-100">
                  <div className="text-[11px] font-medium text-slate-500">Arrangement</div>
                  <div className="text-xs font-black text-slate-900 truncate mt-1">{preferredArrangement}</div>
                </div>
              </>
            ) : (
              <>
                <div className="bg-slate-50/70 p-3 rounded-2xl border border-slate-100">
                  <div className="text-[11px] font-medium text-slate-500">Access Level</div>
                  <div className="text-base font-black text-indigo-700">Super Admin</div>
                </div>
                <div className="bg-slate-50/70 p-3 rounded-2xl border border-slate-100">
                  <div className="text-[11px] font-medium text-slate-500">System Mode</div>
                  <div className="text-base font-black text-slate-900">Console</div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Main Body: View vs Edit Mode */}
      {isEditing ? (
        /* EDIT MODE FORM */
        <form onSubmit={handleSave} className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/90 shadow-xs space-y-8">
          {/* Section 1: Cover & Profile Photo Uploads */}
          <CoverUpload
            currentCover={coverImage}
            onCoverChange={(newUrl) => setCoverImage(newUrl)}
            label="Cover / Banner Photo"
            helperText="Displayed behind your profile photo. JPG, PNG, WEBP, or GIF up to 5MB."
          />

          <AvatarUpload
            currentAvatar={avatar}
            name={name || currentUser.name}
            onAvatarChange={(newUrl) => setAvatar(newUrl)}
            label="Profile Picture / Brand Avatar"
            helperText="Upload your headshot or logo. Supports JPG, PNG, WEBP, GIF up to 5MB."
            role={role}
          />

          {/* Section 2: Basic Account Details */}
          <div className="border-t border-slate-100 pt-6 space-y-4">
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">Account Credentials</h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-800 mb-1">
                  Full Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Rohan Verma"
                  className="w-full text-xs p-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-800 mb-1">Email Address</label>
                <input
                  type="email"
                  disabled
                  value={currentUser.email}
                  className="w-full text-xs p-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-500 cursor-not-allowed"
                />
              </div>
            </div>
          </div>

          {/* Section 3: Role Specific Fields */}
          {role === 'student' ? (
            <div className="border-t border-slate-100 pt-6 space-y-4">
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">Academic & Skills Profile</h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-800 mb-1">College / University</label>
                  <input
                    type="text"
                    value={college}
                    onChange={(e) => setCollege(e.target.value)}
                    placeholder="e.g. Gyan Ganga College of Technology"
                    className="w-full text-xs p-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-800 mb-1">Degree / Course</label>
                  <input
                    type="text"
                    value={course}
                    onChange={(e) => setCourse(e.target.value)}
                    placeholder="e.g. B.Tech Computer Science & Engg"
                    className="w-full text-xs p-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-800 mb-1">Graduation Year</label>
                  <input
                    type="number"
                    min="1980"
                    max="2040"
                    value={graduationYear}
                    onChange={(e) => setGraduationYear(Number(e.target.value))}
                    className="w-full text-xs p-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-800 mb-1">Weekly Availability</label>
                  <select
                    value={availability}
                    onChange={(e) => setAvailability(e.target.value)}
                    className="w-full text-xs p-2.5 rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="10-15 hrs/week">10-15 hrs/week</option>
                    <option value="15-25 hrs/week">15-25 hrs/week</option>
                    <option value="Full-time / Summer">Full-time / Summer</option>
                    <option value="Flexible">Flexible</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-800 mb-1">Work Mode</label>
                  <select
                    value={preferredArrangement}
                    onChange={(e) => setPreferredArrangement(e.target.value)}
                    className="w-full text-xs p-2.5 rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="Remote">Remote</option>
                    <option value="Hybrid">Hybrid</option>
                    <option value="In-Person">In-Person</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-800 mb-1">Short Bio</label>
                <textarea
                  rows={3}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="Share a brief overview of your engineering passions, technical interests, and projects..."
                  className="w-full text-xs p-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-800 mb-1">
                  Core Skills (comma separated)
                </label>
                <input
                  type="text"
                  value={skillsStr}
                  onChange={(e) => setSkillsStr(e.target.value)}
                  placeholder="React, TypeScript, Tailwind CSS, Python, Node.js, Next.js"
                  className="w-full text-xs p-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-800 mb-1">
                  Interests & Focus Areas (comma separated)
                </label>
                <input
                  type="text"
                  value={interestsStr}
                  onChange={(e) => setInterestsStr(e.target.value)}
                  placeholder="Web Development, UI/UX Design, E-commerce, Machine Learning"
                  className="w-full text-xs p-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              {/* Online Links */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-800 mb-1">GitHub Profile</label>
                  <input
                    type="url"
                    value={githubUrl}
                    onChange={(e) => setGithubUrl(e.target.value)}
                    placeholder="https://github.com/..."
                    className="w-full text-xs p-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-800 mb-1">LinkedIn Profile</label>
                  <input
                    type="url"
                    value={linkedinUrl}
                    onChange={(e) => setLinkedinUrl(e.target.value)}
                    placeholder="https://linkedin.com/in/..."
                    className="w-full text-xs p-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-800 mb-1">Personal Portfolio / Website</label>
                  <input
                    type="url"
                    value={websiteUrl}
                    onChange={(e) => setWebsiteUrl(e.target.value)}
                    placeholder="https://portfolio.dev"
                    className="w-full text-xs p-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>
            </div>
          ) : role === 'business' ? (
            <div className="border-t border-slate-100 pt-6 space-y-4">
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">Company Information</h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-800 mb-1">
                    Company Name <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    placeholder="e.g. Bangalore TechRetail"
                    className="w-full text-xs p-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-800 mb-1">Business Domain</label>
                  <select
                    value={businessType}
                    onChange={(e) => setBusinessType(e.target.value)}
                    className="w-full text-xs p-2.5 rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="Retail & D2C">Retail & D2C</option>
                    <option value="Tech Startup">Tech Startup</option>
                    <option value="Food & Beverage">Food & Beverage</option>
                    <option value="Education">Education</option>
                    <option value="Agency & Creative">Agency & Creative</option>
                    <option value="Logistics">Logistics</option>
                    <option value="Healthcare">Healthcare</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-800 mb-1">Headquarters Location</label>
                  <input
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="e.g. Bangalore, Karnataka"
                    className="w-full text-xs p-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-800 mb-1">Website URL</label>
                  <input
                    type="url"
                    value={websiteUrl}
                    onChange={(e) => setWebsiteUrl(e.target.value)}
                    placeholder="https://company.in"
                    className="w-full text-xs p-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-800 mb-1">About Company</label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe your company and the products you build..."
                  className="w-full text-xs p-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-800 mb-1">Contact Person</label>
                  <input
                    type="text"
                    value={contactPerson}
                    onChange={(e) => setContactPerson(e.target.value)}
                    placeholder="e.g. Suresh Menon"
                    className="w-full text-xs p-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-800 mb-1">Contact Email</label>
                  <input
                    type="email"
                    value={contactEmail}
                    onChange={(e) => setContactEmail(e.target.value)}
                    placeholder="contact@company.in"
                    className="w-full text-xs p-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>
            </div>
          ) : null}

          {/* Action Buttons */}
          <div className="pt-6 border-t border-slate-100 flex items-center justify-between">
            <button
              type="button"
              onClick={() => setIsEditing(false)}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900 cursor-pointer"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={isSaving}
              className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl flex items-center gap-2 shadow-xs transition-colors cursor-pointer disabled:opacity-50"
            >
              {isSaving ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Saving to Database...</span>
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  <span>Save Profile</span>
                </>
              )}
            </button>
          </div>
        </form>
      ) : (
        /* VIEW MODE */
        <div className="space-y-6">
          {/* Bio / Summary Box */}
          <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/90 shadow-xs space-y-3">
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
              <User className="w-4 h-4 text-indigo-600" />
              <span>About & Summary</span>
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed whitespace-pre-line">
              {role === 'student'
                ? bio || 'No bio provided yet. Click "Edit Profile" to share your background and engineering interests.'
                : role === 'business'
                ? description || 'No company overview provided yet. Click "Edit Profile" to add details about your products.'
                : 'Platform Administrator account with full management capabilities.'}
            </p>
          </div>

          {/* Role-Specific Information Card */}
          {role === 'student' ? (
            <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/90 shadow-xs space-y-6">
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
                <GraduationCap className="w-4 h-4 text-indigo-600" />
                <span>Academic & Work Preferences</span>
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <div className="p-3.5 rounded-2xl bg-slate-50/70 border border-slate-100">
                  <div className="text-[11px] text-slate-400 font-medium">College / University</div>
                  <div className="text-xs font-bold text-slate-800 mt-0.5">{college || 'Not specified'}</div>
                </div>

                <div className="p-3.5 rounded-2xl bg-slate-50/70 border border-slate-100">
                  <div className="text-[11px] text-slate-400 font-medium">Degree & Major</div>
                  <div className="text-xs font-bold text-slate-800 mt-0.5">{course || 'Not specified'}</div>
                </div>

                <div className="p-3.5 rounded-2xl bg-slate-50/70 border border-slate-100">
                  <div className="text-[11px] text-slate-400 font-medium">Graduation Year</div>
                  <div className="text-xs font-bold text-slate-800 mt-0.5">{graduationYear || 2026}</div>
                </div>

                <div className="p-3.5 rounded-2xl bg-slate-50/70 border border-slate-100">
                  <div className="text-[11px] text-slate-400 font-medium">Weekly Availability</div>
                  <div className="text-xs font-bold text-slate-800 mt-0.5 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-indigo-500" />
                    <span>{availability}</span>
                  </div>
                </div>

                <div className="p-3.5 rounded-2xl bg-slate-50/70 border border-slate-100">
                  <div className="text-[11px] text-slate-400 font-medium">Work Arrangement</div>
                  <div className="text-xs font-bold text-slate-800 mt-0.5">{preferredArrangement} Mode</div>
                </div>

                <div className="p-3.5 rounded-2xl bg-slate-50/70 border border-slate-100">
                  <div className="text-[11px] text-slate-400 font-medium">Experience Depth</div>
                  <div className="text-xs font-bold text-slate-800 mt-0.5">{experienceLevel}</div>
                </div>
              </div>

              {/* Skills Section */}
              <div className="space-y-2 pt-2">
                <div className="text-xs font-bold text-slate-800">Technical Skills & Strengths</div>
                <div className="flex flex-wrap gap-2">
                  {skillsStr
                    ? skillsStr.split(',').map((skill) => (
                        <span
                          key={skill.trim()}
                          className="px-2.5 py-1 text-xs font-semibold rounded-lg bg-indigo-50 text-indigo-700 border border-indigo-100"
                        >
                          {skill.trim()}
                        </span>
                      ))
                    : (
                      <span className="text-xs text-slate-400 italic">No skills listed yet.</span>
                    )}
                </div>
              </div>

              {/* Interests Section */}
              {interestsStr && (
                <div className="space-y-2 pt-2">
                  <div className="text-xs font-bold text-slate-800">Interests & Domains</div>
                  <div className="flex flex-wrap gap-2">
                    {interestsStr.split(',').map((int) => (
                      <span
                        key={int.trim()}
                        className="px-2.5 py-1 text-xs font-semibold rounded-lg bg-slate-100 text-slate-700 border border-slate-200"
                      >
                        {int.trim()}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Links Section */}
              <div className="space-y-2 pt-2">
                <div className="text-xs font-bold text-slate-800">Online Profiles</div>
                <div className="flex flex-wrap gap-3">
                  {githubUrl && (
                    <a
                      href={githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      <Github className="w-3.5 h-3.5" />
                      <span>GitHub</span>
                    </a>
                  )}
                  {linkedinUrl && (
                    <a
                      href={linkedinUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      <Linkedin className="w-3.5 h-3.5 text-blue-600" />
                      <span>LinkedIn</span>
                    </a>
                  )}
                  {websiteUrl && (
                    <a
                      href={websiteUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      <Globe className="w-3.5 h-3.5 text-teal-600" />
                      <span>Portfolio Website</span>
                    </a>
                  )}
                  {!githubUrl && !linkedinUrl && !websiteUrl && (
                    <span className="text-xs text-slate-400 italic">No external links connected.</span>
                  )}
                </div>
              </div>
            </div>
          ) : role === 'business' ? (
            <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/90 shadow-xs space-y-6">
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
                <Building className="w-4 h-4 text-teal-600" />
                <span>Company Credentials</span>
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-3.5 rounded-2xl bg-slate-50/70 border border-slate-100">
                  <div className="text-[11px] text-slate-400 font-medium">Company Name</div>
                  <div className="text-xs font-bold text-slate-800 mt-0.5">{companyName || name}</div>
                </div>

                <div className="p-3.5 rounded-2xl bg-slate-50/70 border border-slate-100">
                  <div className="text-[11px] text-slate-400 font-medium">Industry / Domain</div>
                  <div className="text-xs font-bold text-slate-800 mt-0.5">{businessType}</div>
                </div>

                <div className="p-3.5 rounded-2xl bg-slate-50/70 border border-slate-100">
                  <div className="text-[11px] text-slate-400 font-medium">Location</div>
                  <div className="text-xs font-bold text-slate-800 mt-0.5">{location}</div>
                </div>

                <div className="p-3.5 rounded-2xl bg-slate-50/70 border border-slate-100">
                  <div className="text-[11px] text-slate-400 font-medium">Contact Person</div>
                  <div className="text-xs font-bold text-slate-800 mt-0.5">{contactPerson || name}</div>
                </div>
              </div>

              {websiteUrl && (
                <div className="pt-2">
                  <a
                    href={websiteUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    <Globe className="w-3.5 h-3.5 text-teal-600" />
                    <span>{websiteUrl}</span>
                  </a>
                </div>
              )}
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
};

