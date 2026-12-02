import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { useApp } from '../../context/AppContext';
import { AuthShell } from '../../components/auth/AuthShell';
import {
  User,
  UserCheck,
  Briefcase,
  Lock,
  Mail,
  GraduationCap,
  BookOpen,
  Building,
  MapPin,
  Globe,
  Eye,
  EyeOff,
  AlertCircle,
  CheckCircle2,
  Loader2,
  Sparkles,
  ArrowRight,
} from 'lucide-react';

const INPUT_CLASS =
  'w-full text-sm text-slate-900 placeholder:text-slate-400 py-2.5 rounded-xl bg-slate-50/70 border border-slate-200 focus:bg-white focus:outline-none focus:border-[#1463E8] focus:ring-4 focus:ring-blue-500/10 transition-all';

const SELECT_CLASS =
  'w-full text-sm text-slate-900 py-2.5 px-3 rounded-xl bg-slate-50/70 border border-slate-200 focus:bg-white focus:outline-none focus:border-[#1463E8] focus:ring-4 focus:ring-blue-500/10 transition-all';

export const RegisterPage = () => {
  const { registerStudent, registerBusiness, addToast } = useApp();
  const navigate = useNavigate();

  const [role, setRole] = useState('student');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  // Common Fields
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // Student Fields
  const [studentName, setStudentName] = useState('');
  const [college, setCollege] = useState('');
  const [course, setCourse] = useState('B.Tech Computer Science');
  const [graduationYear, setGraduationYear] = useState('2026');
  const [skillsStr, setSkillsStr] = useState('React, JavaScript, Node.js, Tailwind CSS');
  const [availability, setAvailability] = useState('15-25 hrs/week');
  const [preferredArrangement, setPreferredArrangement] = useState('Remote');
  const [bio, setBio] = useState('');

  // Business Fields
  const [companyName, setCompanyName] = useState('');
  const [contactPerson, setContactPerson] = useState('');
  const [bizType, setBizType] = useState('Retail & D2C');
  const [location, setLocation] = useState('Bengaluru, Karnataka');
  const [websiteUrl, setWebsiteUrl] = useState('');
  const [description, setDescription] = useState('');

  const parsedSkills = skillsStr
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');

    if (!email.trim() || !password) {
      setErrorMessage('Please fill in all required fields.');
      return;
    }

    if (password.length < 6) {
      setErrorMessage('Password must be at least 6 characters long.');
      return;
    }

    if (password !== confirmPassword) {
      setErrorMessage('Passwords do not match. Please verify.');
      return;
    }

    setIsSubmitting(true);

    try {
      if (role === 'student') {
        if (!studentName.trim()) {
          setErrorMessage('Please enter your full name.');
          setIsSubmitting(false);
          return;
        }

        await registerStudent({
          name: studentName.trim(),
          email: email.trim().toLowerCase(),
          password,
          college: college.trim() || 'Engineering College',
          course: course.trim(),
          graduationYear: Number(graduationYear) || 2026,
          selfReportedSkills: parsedSkills.length > 0 ? parsedSkills : ['JavaScript', 'React'],
          availability,
          preferredArrangement,
          bio: bio.trim(),
        });

        navigate('/student/dashboard', { replace: true });
      } else {
        if (!companyName.trim()) {
          setErrorMessage('Please enter your company / business name.');
          setIsSubmitting(false);
          return;
        }

        await registerBusiness({
          name: (companyName || '').trim(),
          companyName: (companyName || '').trim(),
          email: email.trim().toLowerCase(),
          password,
          contactPerson: (contactPerson || companyName).trim(),
          businessType: bizType,
          location: location.trim() || 'India',
          description: description.trim() || 'Enterprise digital initiatives and student project collaboration.',
          websiteUrl: websiteUrl.trim(),
          preferredArrangement,
        });

        navigate('/business/dashboard', { replace: true });
      }
    } catch (err) {
      const msg = err.message || 'Registration failed. Please try again.';
      setErrorMessage(msg);
      addToast('Registration Error', msg, 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthShell
      badgeText="Get Started"
      welcomeTitle="Create Your InternBridge Account"
      welcomeSubtitle="Join a community where students connect, collaborate and turn ideas into real-world experiences."
      highlights={[
        'Showcase real projects beyond paper resumes',
        'Form cross-disciplinary squads in minutes',
        'Connect directly with growing businesses',
      ]}
    >
      <div className="space-y-6">
        {/* Heading */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.05 }}
          className="space-y-1.5"
        >
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
            Create Your InternBridge Account
          </h1>
          <p className="text-sm text-slate-500">
            Join a community where students connect, collaborate and turn ideas into real-world experiences.
          </p>
        </motion.div>

        {/* Role Toggle */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
          className="flex p-1 bg-slate-100/90 rounded-xl border border-slate-200/80"
        >
          <button
            type="button"
            onClick={() => {
              setRole('student');
              setErrorMessage('');
            }}
            className={`flex-1 py-2.5 text-xs sm:text-sm font-semibold rounded-lg flex items-center justify-center gap-2 transition-all cursor-pointer ${
              role === 'student'
                ? 'bg-white text-[#1463E8] shadow-xs ring-1 ring-blue-100 font-bold'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <UserCheck className="w-4 h-4" />
            <span>I am a Student</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setRole('business');
              setErrorMessage('');
            }}
            className={`flex-1 py-2.5 text-xs sm:text-sm font-semibold rounded-lg flex items-center justify-center gap-2 transition-all cursor-pointer ${
              role === 'business'
                ? 'bg-white text-teal-700 shadow-xs ring-1 ring-teal-100 font-bold'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Briefcase className="w-4 h-4" />
            <span>I am a Business</span>
          </button>
        </motion.div>

        {/* Error Alert Banner */}
        {errorMessage && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            role="alert"
            className="p-3.5 bg-rose-50 border border-rose-200 rounded-2xl flex items-start gap-2.5 text-xs text-rose-800"
          >
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
            <div className="leading-relaxed font-medium">{errorMessage}</div>
          </motion.div>
        )}

        {/* Registration Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {role === 'student' ? (
            <motion.div
              key="student-fields"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35 }}
              className="space-y-4"
            >
              <div>
                <label htmlFor="reg-student-name" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Full Name <span className="text-rose-500">*</span>
                </label>
                <div className="relative group">
                  <User className="w-4 h-4 text-slate-400 group-focus-within:text-[#1463E8] transition-colors absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="reg-student-name"
                    type="text"
                    required
                    value={studentName}
                    onChange={(e) => setStudentName(e.target.value)}
                    placeholder="e.g. Rahul Sharma"
                    className={`${INPUT_CLASS} pl-10 pr-4`}
                  />
                </div>
              </div>

              <div>
                <label htmlFor="reg-student-email" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Email Address <span className="text-rose-500">*</span>
                </label>
                <div className="relative group">
                  <Mail className="w-4 h-4 text-slate-400 group-focus-within:text-[#1463E8] transition-colors absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="reg-student-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="rahul@college.edu"
                    className={`${INPUT_CLASS} pl-10 pr-4`}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="reg-student-password" className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Password <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative group">
                    <Lock className="w-4 h-4 text-slate-400 group-focus-within:text-[#1463E8] transition-colors absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="reg-student-password"
                      type={showPassword ? 'text' : 'password'}
                      required
                      minLength={6}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Min. 6 characters"
                      className={`${INPUT_CLASS} pl-10 pr-10`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600 cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div>
                  <label htmlFor="reg-student-confirm" className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Confirm Password <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative group">
                    <Lock className="w-4 h-4 text-slate-400 group-focus-within:text-[#1463E8] transition-colors absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="reg-student-confirm"
                      type={showConfirmPassword ? 'text' : 'password'}
                      required
                      minLength={6}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Confirm password"
                      className={`${INPUT_CLASS} pl-10 pr-10`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                      className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600 cursor-pointer"
                    >
                      {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="reg-college" className="block text-xs font-semibold text-slate-700 mb-1.5">
                    College / Institute <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative group">
                    <GraduationCap className="w-4 h-4 text-slate-400 group-focus-within:text-[#1463E8] transition-colors absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="reg-college"
                      type="text"
                      required
                      value={college}
                      onChange={(e) => setCollege(e.target.value)}
                      placeholder="e.g. GGCT Jabalpur, IIT, NIT"
                      className={`${INPUT_CLASS} pl-10 pr-4`}
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="reg-course" className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Course &amp; Degree <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative group">
                    <BookOpen className="w-4 h-4 text-slate-400 group-focus-within:text-[#1463E8] transition-colors absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="reg-course"
                      type="text"
                      required
                      value={course}
                      onChange={(e) => setCourse(e.target.value)}
                      placeholder="e.g. B.Tech Computer Science"
                      className={`${INPUT_CLASS} pl-10 pr-4`}
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label htmlFor="reg-grad-year" className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Graduation Year
                  </label>
                  <select
                    id="reg-grad-year"
                    value={graduationYear}
                    onChange={(e) => setGraduationYear(e.target.value)}
                    className={SELECT_CLASS}
                  >
                    <option value="2025">2025</option>
                    <option value="2026">2026</option>
                    <option value="2027">2027</option>
                    <option value="2028">2028</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="reg-availability" className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Availability
                  </label>
                  <select
                    id="reg-availability"
                    value={availability}
                    onChange={(e) => setAvailability(e.target.value)}
                    className={SELECT_CLASS}
                  >
                    <option value="10-15 hrs/week">10-15 hrs/week</option>
                    <option value="15-25 hrs/week">15-25 hrs/week</option>
                    <option value="25-40 hrs/week">25-40 hrs/week</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="reg-arrangement" className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Arrangement
                  </label>
                  <select
                    id="reg-arrangement"
                    value={preferredArrangement}
                    onChange={(e) => setPreferredArrangement(e.target.value)}
                    className={SELECT_CLASS}
                  >
                    <option value="Remote">Remote</option>
                    <option value="Hybrid">Hybrid</option>
                    <option value="In-Person">In-Person</option>
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="reg-skills" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Self-Reported Skills (comma-separated)
                </label>
                <input
                  id="reg-skills"
                  type="text"
                  value={skillsStr}
                  onChange={(e) => setSkillsStr(e.target.value)}
                  placeholder="React, JavaScript, Node.js, Python, Tailwind CSS, Figma"
                  className={`${INPUT_CLASS} px-3.5`}
                />
                {parsedSkills.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {parsedSkills.map((skill, idx) => (
                      <span
                        key={idx}
                        className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-blue-50 text-[#1463E8] text-[11px] font-semibold border border-blue-100"
                      >
                        <Sparkles className="w-3 h-3" />
                        {skill}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <label htmlFor="reg-bio" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Short Bio
                </label>
                <textarea
                  id="reg-bio"
                  rows={2}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="Tell potential squads and clients about your focus..."
                  className={`${INPUT_CLASS} px-3.5`}
                />
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="business-fields"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35 }}
              className="space-y-4"
            >
              <div>
                <label htmlFor="reg-company-name" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Company / Business Name <span className="text-rose-500">*</span>
                </label>
                <div className="relative group">
                  <Building className="w-4 h-4 text-slate-400 group-focus-within:text-[#1463E8] transition-colors absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="reg-company-name"
                    type="text"
                    required
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    placeholder="e.g. Bangalore TechRetail, Mumbai Cloud Kitchens"
                    className={`${INPUT_CLASS} pl-10 pr-4`}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="reg-biz-email" className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Contact Work Email <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative group">
                    <Mail className="w-4 h-4 text-slate-400 group-focus-within:text-[#1463E8] transition-colors absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="reg-biz-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="contact@business.in"
                      className={`${INPUT_CLASS} pl-10 pr-4`}
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="reg-contact-person" className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Contact Person / Founder
                  </label>
                  <div className="relative group">
                    <User className="w-4 h-4 text-slate-400 group-focus-within:text-[#1463E8] transition-colors absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="reg-contact-person"
                      type="text"
                      value={contactPerson}
                      onChange={(e) => setContactPerson(e.target.value)}
                      placeholder="e.g. Rajesh Kumar (Director)"
                      className={`${INPUT_CLASS} pl-10 pr-4`}
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="reg-biz-password" className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Password <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative group">
                    <Lock className="w-4 h-4 text-slate-400 group-focus-within:text-[#1463E8] transition-colors absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="reg-biz-password"
                      type={showPassword ? 'text' : 'password'}
                      required
                      minLength={6}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Min. 6 characters"
                      className={`${INPUT_CLASS} pl-10 pr-10`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600 cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div>
                  <label htmlFor="reg-biz-confirm" className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Confirm Password <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative group">
                    <Lock className="w-4 h-4 text-slate-400 group-focus-within:text-[#1463E8] transition-colors absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="reg-biz-confirm"
                      type={showConfirmPassword ? 'text' : 'password'}
                      required
                      minLength={6}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Confirm password"
                      className={`${INPUT_CLASS} pl-10 pr-10`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                      className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600 cursor-pointer"
                    >
                      {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="reg-biz-type" className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Business Industry / Type
                  </label>
                  <select
                    id="reg-biz-type"
                    value={bizType}
                    onChange={(e) => setBizType(e.target.value)}
                    className={SELECT_CLASS}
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
                  <label htmlFor="reg-biz-location" className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Location
                  </label>
                  <div className="relative group">
                    <MapPin className="w-4 h-4 text-slate-400 group-focus-within:text-[#1463E8] transition-colors absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="reg-biz-location"
                      type="text"
                      required
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      placeholder="e.g. Mumbai, Maharashtra"
                      className={`${INPUT_CLASS} pl-10 pr-4`}
                    />
                  </div>
                </div>
              </div>

              <div>
                <label htmlFor="reg-biz-website" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Website URL (optional)
                </label>
                <div className="relative group">
                  <Globe className="w-4 h-4 text-slate-400 group-focus-within:text-[#1463E8] transition-colors absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="reg-biz-website"
                    type="url"
                    value={websiteUrl}
                    onChange={(e) => setWebsiteUrl(e.target.value)}
                    placeholder="https://yourcompany.in"
                    className={`${INPUT_CLASS} pl-10 pr-4`}
                  />
                </div>
              </div>

              <div>
                <label htmlFor="reg-biz-desc" className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Company Description
                </label>
                <textarea
                  id="reg-biz-desc"
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="What does your company specialize in and what project opportunities do you plan to post?"
                  className={`${INPUT_CLASS} px-3.5`}
                />
              </div>
            </motion.div>
          )}

          {/* Submit Button */}
          <div className="pt-2">
            <button
              type="submit"
              disabled={isSubmitting}
              className={`w-full py-3 px-6 rounded-full text-white text-sm font-semibold shadow-lg transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-60 cursor-pointer flex items-center justify-center gap-2 ${
                role === 'student'
                  ? 'bg-gradient-to-r from-[#1463E8] via-blue-600 to-indigo-600 hover:from-blue-600 hover:to-indigo-500 shadow-[#1463E8]/25 hover:shadow-xl hover:shadow-[#1463E8]/35'
                  : 'bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-500 hover:to-emerald-500 shadow-teal-600/25 hover:shadow-xl'
              }`}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Creating Account...</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Create {role === 'student' ? 'Student' : 'Business'} Account</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>

          <div className="text-center text-xs sm:text-sm text-slate-500 pt-4 border-t border-slate-100">
            Already registered?{' '}
            <Link to="/login" className="font-semibold text-[#1463E8] hover:text-indigo-700 hover:underline">
              Sign in to your account
            </Link>
          </div>
        </form>
      </div>
    </AuthShell>
  );
};
