import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence, MotionConfig } from 'motion/react';
import { useApp } from '../../context/AppContext';
import { suggestProjectCategory, formatINR } from '../../utils/matching';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Sparkles,
  Globe,
  Smartphone,
  Palette,
  Video,
  FileSpreadsheet,
  Cog,
  PenTool,
  Plus,
  X,
  Check,
  Edit2,
  Lightbulb,
  AlertCircle,
  Loader2,
  Calendar,
  Briefcase,
} from 'lucide-react';

const INPUT_CLASS =
  'w-full text-xs sm:text-sm text-[#111827] px-3.5 py-2.5 rounded-xl bg-[#F7F9FF] border border-slate-200 focus:bg-white focus:outline-none focus:border-[#5942E8] focus:ring-4 focus:ring-indigo-500/10 transition-all';

const WORK_TYPES = [
  { id: 'website', label: 'Website or Online Store', icon: Globe, desc: 'E-commerce, landing pages, web portals' },
  { id: 'mobile', label: 'Mobile Application', icon: Smartphone, desc: 'Android/iOS apps, field workflows' },
  { id: 'design', label: 'Graphic Design & Branding', icon: Palette, desc: 'Logos, packaging, brand kits' },
  { id: 'video', label: 'Video Editing & Media', icon: Video, desc: 'Reels, explainers, motion graphics' },
  { id: 'dashboard', label: 'Data & Dashboards', icon: FileSpreadsheet, desc: 'Analytics, KPI trackers, reports' },
  { id: 'automation', label: 'Automation & Tools', icon: Cog, desc: 'Data sync, scripts, internal tools' },
  { id: 'content', label: 'Content & Marketing', icon: PenTool, desc: 'SEO copy, calendars, product content' },
];

const CATEGORIES = [
  'Website / E-commerce',
  'Mobile Application',
  'Graphic Design & Branding',
  'Video Editing & Media',
  'Data & Dashboards',
  'Automation & Tools',
  'Content & Marketing',
];

const DEFAULT_SKILLS_BY_TYPE = {
  website: ['React', 'JavaScript', 'Tailwind CSS', 'Responsive Design', 'REST APIs'],
  mobile: ['Flutter', 'React Native', 'Mobile UI', 'Offline Storage', 'Firebase'],
  video: ['Adobe Premiere Pro', 'After Effects', 'Video Editing', 'Motion Graphics', 'Sound Design'],
  design: ['Figma', 'Graphic Design', 'Brand Identity', 'Adobe Illustrator', 'Typography'],
  dashboard: ['Python', 'SQL', 'Data Visualization', 'Pandas', 'Excel / CSV Processing'],
  automation: ['JavaScript', 'Python', 'Automation', 'Problem Solving'],
  content: ['Content Writing', 'SEO', 'Copywriting', 'Social Media Strategy'],
};

const WIZARD_STEPS = [
  { id: 1, title: 'Basic Details', subtitle: 'Title, type & goals' },
  { id: 2, title: 'Requirements', subtitle: 'Skills, timeline & budget' },
  { id: 3, title: 'Review & Post', subtitle: 'Preview & publish brief' },
];

const STEP_TIPS = {
  1: [
    'Use a specific title so students immediately understand the deliverable.',
    'Explain the business problem in plain language—no technical jargon needed.',
    'Selecting a project type automatically recommends matching skills and category.',
  ],
  2: [
    'Keep required skills focused (3–6 core skills) to attract well-matched applicants.',
    'Set a realistic duration and application deadline so student squads can plan.',
    'Clear deliverable expectations reduce back-and-forth during shortlisting.',
  ],
  3: [
    'Double-check your budget, deadline, and collaboration mode before publishing.',
    'You can click Edit on any section to jump back without losing your inputs.',
    'Once published, matched students can apply individually or as assembled squads.',
  ],
};

export const PostProjectWizard = () => {
  const { createProject, addToast } = useApp();
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitError, setSubmitError] = useState('');

  // Step 1: Basic Details
  const [title, setTitle] = useState('');
  const [shortDescription, setShortDescription] = useState('');
  const [problemGoal, setProblemGoal] = useState('');
  const [expectedResult, setExpectedResult] = useState('');
  const [selectedWorkType, setSelectedWorkType] = useState('website');
  const [category, setCategory] = useState('Website / E-commerce');
  const [durationWeeks, setDurationWeeks] = useState(4);

  // Step 2: Project Requirements & Conditional Deliverables
  const [requiredSkills, setRequiredSkills] = useState(DEFAULT_SKILLS_BY_TYPE.website);
  const [skillInput, setSkillInput] = useState('');
  const [deadline, setDeadline] = useState('2026-11-30');
  const [compensationType, setCompensationType] = useState('Fixed Budget');
  const [budgetAmount, setBudgetAmount] = useState(20000);
  const [arrangement, setArrangement] = useState('Remote');

  // Conditional Deliverable Fields (preserving existing backend synthesis)
  const [webNeedAuth, setWebNeedAuth] = useState(false);
  const [webNeedForms, setWebNeedForms] = useState(true);
  const [webNeedPayment, setWebNeedPayment] = useState(false);
  const [webHasDesign, setWebHasDesign] = useState(false);
  const [mobilePlatform, setMobilePlatform] = useState('Android & iOS (Flutter / React Native)');
  const [mobileNeedOffline, setMobileNeedOffline] = useState(true);
  const [videoCount, setVideoCount] = useState('5 to 10 short clips');
  const [videoHasFootage, setVideoHasFootage] = useState(true);
  const [designItems, setDesignItems] = useState('Logo, packaging labels, and digital brand guide');
  const [dashboardDataSource, setDashboardDataSource] = useState('Excel / Google Sheets and CSV logs');

  // Keep category and default skills synced when work type changes
  const handleSelectWorkType = (workTypeId) => {
    setSelectedWorkType(workTypeId);
    const computedCat = suggestProjectCategory(
      `${title} ${shortDescription} ${problemGoal}`,
      workTypeId
    );
    setCategory(computedCat);
    setRequiredSkills(DEFAULT_SKILLS_BY_TYPE[workTypeId] || ['JavaScript', 'Problem Solving']);
  };

  useEffect(() => {
    if (step === 2 && !category) {
      setCategory(suggestProjectCategory(`${title} ${shortDescription} ${problemGoal}`, selectedWorkType));
    }
  }, [step, category, title, shortDescription, problemGoal, selectedWorkType]);

  const handleAddSkill = () => {
    const val = skillInput.trim();
    if (!val) return;
    if (!requiredSkills.some((s) => s.toLowerCase() === val.toLowerCase())) {
      setRequiredSkills((prev) => [...prev, val]);
    }
    setSkillInput('');
    if (fieldErrors.requiredSkills) {
      setFieldErrors((p) => ({ ...p, requiredSkills: '' }));
    }
  };

  const handleRemoveSkill = (sk) => {
    setRequiredSkills((prev) => prev.filter((item) => item !== sk));
  };

  const validateStep = (targetStep) => {
    const errors = {};
    if (targetStep === 1) {
      if (!title.trim()) errors.title = 'Project title is required.';
      if (!shortDescription.trim()) errors.shortDescription = 'Project summary description is required.';
      if (!problemGoal.trim()) errors.problemGoal = 'Please describe the project problem or goal.';
      if (!durationWeeks || Number(durationWeeks) < 1 || Number(durationWeeks) > 12) {
        errors.durationWeeks = 'Duration must be between 1 and 12 weeks.';
      }
    }
    if (targetStep === 2) {
      if (requiredSkills.length === 0) {
        errors.requiredSkills = 'Please include at least one required skill.';
      }
      if (!deadline) {
        errors.deadline = 'Application deadline is required.';
      }
      if (compensationType !== 'Unpaid / Voluntary' && (Number(budgetAmount) < 0 || Number.isNaN(Number(budgetAmount)))) {
        errors.budgetAmount = 'Please enter a valid budget amount.';
      }
    }
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleNext = () => {
    if (validateStep(step)) {
      if (step === 1) {
        const computed = suggestProjectCategory(
          `${title} ${shortDescription} ${problemGoal}`,
          selectedWorkType
        );
        if (!category) setCategory(computed);
      }
      setStep((prev) => Math.min(3, prev + 1));
    }
  };

  const buildDeliverables = () => {
    const deliverables = [];
    if (selectedWorkType === 'website') {
      deliverables.push('Responsive web interface for desktop and mobile browsers');
      if (webNeedForms) deliverables.push('Customer contact or inquiry form submission handling');
      if (webNeedAuth) deliverables.push('User account registration and login authentication');
      if (webNeedPayment) deliverables.push('Online payment gateway checkout integration');
      deliverables.push('Final source code repository and deployment guidance');
    } else if (selectedWorkType === 'mobile') {
      deliverables.push(`Cross-platform mobile application build for ${mobilePlatform}`);
      if (mobileNeedOffline) deliverables.push('Local offline database caching and queue synchronization');
      deliverables.push('Interactive mobile prototype and APK/TestFlight testing build');
    } else if (selectedWorkType === 'video') {
      deliverables.push(`${videoCount} finalized vertical and horizontal video exports`);
      deliverables.push('Sound design, kinetic subtitles, and synchronized audio track');
      deliverables.push('Master video project files in Premiere Pro / DaVinci Resolve format');
    } else if (selectedWorkType === 'design') {
      deliverables.push(designItems);
      deliverables.push('Print-ready vector PDF files and editable Figma component kit');
      deliverables.push('Cohesive typography and color palette brand guide');
    } else {
      deliverables.push(`Interactive deliverable integrating ${dashboardDataSource}`);
      deliverables.push('Executive summary view and documentation');
      deliverables.push('Source files and implementation guide');
    }
    return deliverables;
  };

  const handlePublish = async () => {
    if (isSubmitting) return;
    if (!validateStep(1)) {
      setStep(1);
      return;
    }
    if (!validateStep(2)) {
      setStep(2);
      return;
    }

    setSubmitError('');
    setIsSubmitting(true);

    try {
      await createProject({
        title: title.trim(),
        category,
        shortDescription: shortDescription.trim(),
        problemGoal: problemGoal.trim(),
        expectedResult:
          expectedResult.trim() || 'Production-ready milestone deliverables as agreed with business.',
        requiredSkills,
        deliverables: buildDeliverables(),
        compensationType,
        budgetAmount: compensationType === 'Unpaid / Voluntary' ? 0 : Number(budgetAmount),
        durationWeeks: Number(durationWeeks),
        arrangement,
        applicationDeadline: deadline,
      });

      setIsSuccess(true);
      addToast('Project Published', 'Your project brief is now live for student applicants.');
      setTimeout(() => {
        navigate('/business/projects');
      }, 1300);
    } catch (err) {
      const msg = err?.message || 'Failed to publish project. Please try again.';
      setSubmitError(msg);
      addToast('Publish Failed', msg, 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isSuccess) {
    return (
      <MotionConfig reducedMotion="user">
        <motion.div
          initial={{ opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          className="max-w-xl mx-auto my-8 bg-white rounded-2xl border border-slate-200/85 p-10 text-center space-y-4 shadow-sm"
        >
          <motion.div
            initial={{ scale: 0.5 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 320, damping: 20 }}
            className="w-16 h-16 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center mx-auto"
          >
            <CheckCircle2 className="w-8 h-8" />
          </motion.div>
          <h2 className="text-xl font-extrabold text-[#111827]">Project Published Successfully!</h2>
          <p className="text-xs sm:text-sm text-[#64748B] leading-relaxed">
            <strong>{title}</strong> is now live. Students and squads can discover your brief and submit proposals.
          </p>
          <div className="pt-2">
            <Link
              to="/business/projects"
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-[#1769F5] to-[#7138E8] text-white text-xs font-bold rounded-xl shadow-md"
            >
              <Briefcase className="w-4 h-4" />
              <span>Go to My Projects</span>
            </Link>
          </div>
        </motion.div>
      </MotionConfig>
    );
  }

  return (
    <MotionConfig reducedMotion="user">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
        className="max-w-[1280px] mx-auto space-y-6"
      >
        {/* Top Back Link */}
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <Link
            to="/business/dashboard"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#64748B] hover:text-[#3158ED] transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Overview</span>
          </Link>

          <span className="px-3 py-1 rounded-full bg-white border border-slate-200 text-xs font-semibold text-[#111827] tabular-nums">
            Step <strong className="text-[#3158ED]">{step}</strong> of 3
          </span>
        </div>

        {/* Page Header + Stepper */}
        <div className="bg-white rounded-2xl border border-slate-200/85 p-5 sm:p-6 shadow-2xs space-y-5">
          <div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-[#111827] tracking-tight">
              Create a New Project
            </h1>
            <p className="text-xs sm:text-sm text-[#64748B] mt-1">
              Share your idea, define your requirements and connect with talented students.
            </p>
          </div>

          {/* 3-Step Progress Stepper */}
          <div className="space-y-2.5">
            <div className="grid grid-cols-3 gap-2 sm:gap-3">
              {WIZARD_STEPS.map((s) => {
                const active = step === s.id;
                const completed = step > s.id;
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => {
                      if (s.id < step || validateStep(step)) {
                        setStep(s.id);
                      }
                    }}
                    className={`text-left p-2.5 sm:p-3 rounded-xl border transition-all cursor-pointer ${
                      active
                        ? 'bg-indigo-50/80 border-indigo-300 text-[#111827]'
                        : completed
                        ? 'bg-emerald-50/60 border-emerald-200 text-emerald-800'
                        : 'bg-[#F7F9FF] border-slate-200/80 text-[#64748B] hover:bg-slate-100/70'
                    }`}
                  >
                    <div className="flex items-center gap-2 text-xs font-bold">
                      <span
                        className={`w-5 h-5 sm:w-6 sm:h-6 rounded-full flex items-center justify-center text-[11px] shrink-0 ${
                          active
                            ? 'bg-gradient-to-r from-[#1769F5] to-[#7138E8] text-white'
                            : completed
                            ? 'bg-emerald-600 text-white'
                            : 'bg-slate-200 text-slate-600'
                        }`}
                      >
                        {completed ? <Check className="w-3 h-3" /> : s.id}
                      </span>
                      <span className="truncate">{s.title}</span>
                    </div>
                    <div className="hidden sm:block text-[11px] opacity-80 truncate mt-0.5 pl-8">
                      {s.subtitle}
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
              <motion.div
                className="h-full bg-gradient-to-r from-[#1769F5] via-[#3158ED] to-[#7138E8] rounded-full"
                initial={false}
                animate={{ width: `${(step / 3) * 100}%` }}
                transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
              />
            </div>
          </div>
        </div>

        {submitError && (
          <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2.5">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>{submitError}</span>
          </div>
        )}

        {/* Main Content + Desktop Helpful Tips Panel */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          {/* Form Column (2 cols) */}
          <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200/85 p-5 sm:p-7 shadow-2xs space-y-6">
            <AnimatePresence mode="wait">
              {step === 1 && (
                <motion.div
                  key="wizard-step-1"
                  initial={{ opacity: 0, x: 12 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -12 }}
                  transition={{ duration: 0.22 }}
                  className="space-y-5"
                >
                  <div>
                    <h2 className="text-base font-bold text-[#111827]">Step 1: Basic Details</h2>
                    <p className="text-xs text-[#64748B] mt-0.5">
                      Define your project title, type, goals, and timeline.
                    </p>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#111827] mb-1.5">
                      Project Title <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={title}
                      onChange={(e) => {
                        setTitle(e.target.value);
                        if (fieldErrors.title) setFieldErrors((p) => ({ ...p, title: '' }));
                      }}
                      placeholder="e.g. Online Product Catalog for Local Handicrafts"
                      className={INPUT_CLASS}
                    />
                    {fieldErrors.title && (
                      <p className="mt-1 text-[11px] text-rose-600 flex items-center gap-1">
                        <AlertCircle className="w-3 h-3 shrink-0" />
                        <span>{fieldErrors.title}</span>
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#111827] mb-1.5">
                      Project Description <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={shortDescription}
                      onChange={(e) => {
                        setShortDescription(e.target.value);
                        if (fieldErrors.shortDescription) {
                          setFieldErrors((p) => ({ ...p, shortDescription: '' }));
                        }
                      }}
                      placeholder="One-sentence summary of what you want students to build..."
                      className={INPUT_CLASS}
                    />
                    {fieldErrors.shortDescription && (
                      <p className="mt-1 text-[11px] text-rose-600 flex items-center gap-1">
                        <AlertCircle className="w-3 h-3 shrink-0" />
                        <span>{fieldErrors.shortDescription}</span>
                      </p>
                    )}
                  </div>

                  {/* Project Type Grid */}
                  <div className="space-y-2">
                    <label className="block text-xs font-semibold text-[#111827]">
                      Project Type
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {WORK_TYPES.map((wt) => {
                        const Icon = wt.icon;
                        const active = selectedWorkType === wt.id;
                        return (
                          <button
                            type="button"
                            key={wt.id}
                            onClick={() => handleSelectWorkType(wt.id)}
                            className={`text-left p-3 rounded-xl border transition-all cursor-pointer ${
                              active
                                ? 'border-[#5942E8] bg-indigo-50/70 shadow-2xs'
                                : 'border-slate-200 hover:border-indigo-200 bg-white'
                            }`}
                          >
                            <div className="flex items-center gap-2.5">
                              <div
                                className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                                  active
                                    ? 'bg-gradient-to-br from-[#1769F5] to-[#7138E8] text-white'
                                    : 'bg-[#F7F9FF] text-[#64748B]'
                                }`}
                              >
                                <Icon className="w-4 h-4" />
                              </div>
                              <div className="min-w-0">
                                <div className="text-xs font-bold text-[#111827] truncate">
                                  {wt.label}
                                </div>
                                <div className="text-[11px] text-[#64748B] truncate">{wt.desc}</div>
                              </div>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-[#111827] mb-1.5">
                        Project Category
                      </label>
                      <select
                        value={category}
                        onChange={(e) => setCategory(e.target.value)}
                        className={INPUT_CLASS}
                      >
                        {CATEGORIES.map((cat) => (
                          <option key={cat} value={cat}>
                            {cat}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-[#111827] mb-1.5">
                        Project Duration (Weeks) <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="number"
                        min={1}
                        max={12}
                        value={durationWeeks}
                        onChange={(e) => {
                          setDurationWeeks(Number(e.target.value));
                          if (fieldErrors.durationWeeks) {
                            setFieldErrors((p) => ({ ...p, durationWeeks: '' }));
                          }
                        }}
                        className={INPUT_CLASS}
                      />
                      {fieldErrors.durationWeeks && (
                        <p className="mt-1 text-[11px] text-rose-600 flex items-center gap-1">
                          <AlertCircle className="w-3 h-3 shrink-0" />
                          <span>{fieldErrors.durationWeeks}</span>
                        </p>
                      )}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#111827] mb-1.5">
                      Project Goals &amp; Business Problem <span className="text-rose-500">*</span>
                    </label>
                    <textarea
                      rows={3}
                      value={problemGoal}
                      onChange={(e) => {
                        setProblemGoal(e.target.value);
                        if (fieldErrors.problemGoal) {
                          setFieldErrors((p) => ({ ...p, problemGoal: '' }));
                        }
                      }}
                      placeholder="Describe what is currently happening and what problem this project solves..."
                      className={INPUT_CLASS}
                    />
                    {fieldErrors.problemGoal && (
                      <p className="mt-1 text-[11px] text-rose-600 flex items-center gap-1">
                        <AlertCircle className="w-3 h-3 shrink-0" />
                        <span>{fieldErrors.problemGoal}</span>
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#111827] mb-1.5">
                      Expected Outcome (Optional)
                    </label>
                    <textarea
                      rows={2}
                      value={expectedResult}
                      onChange={(e) => setExpectedResult(e.target.value)}
                      placeholder="e.g. A mobile-friendly web app where buyers can filter items and submit quotes."
                      className={INPUT_CLASS}
                    />
                  </div>
                </motion.div>
              )}

              {step === 2 && (
                <motion.div
                  key="wizard-step-2"
                  initial={{ opacity: 0, x: 12 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -12 }}
                  transition={{ duration: 0.22 }}
                  className="space-y-5"
                >
                  <div>
                    <h2 className="text-base font-bold text-[#111827]">
                      Step 2: Project Requirements
                    </h2>
                    <p className="text-xs text-[#64748B] mt-0.5">
                      Specify required skills, deadline, compensation, and tailored deliverables.
                    </p>
                  </div>

                  {/* Required Skills Tags */}
                  <div className="space-y-2">
                    <label className="block text-xs font-semibold text-[#111827]">
                      Required Skills <span className="text-rose-500">*</span>
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={skillInput}
                        onChange={(e) => setSkillInput(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            handleAddSkill();
                          }
                        }}
                        placeholder="Type a skill and press Enter..."
                        className={INPUT_CLASS}
                      />
                      <button
                        type="button"
                        onClick={handleAddSkill}
                        className="px-3.5 py-2 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-[#3158ED] text-xs font-bold inline-flex items-center gap-1 shrink-0 cursor-pointer transition-colors"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add</span>
                      </button>
                    </div>

                    <div className="flex flex-wrap gap-1.5 min-h-[28px]">
                      <AnimatePresence>
                        {requiredSkills.map((sk) => (
                          <motion.span
                            key={sk}
                            initial={{ opacity: 0, scale: 0.85 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.85 }}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-indigo-50 text-[#5942E8] border border-indigo-200/70 text-[11px] font-semibold"
                          >
                            <span>{sk}</span>
                            <button
                              type="button"
                              onClick={() => handleRemoveSkill(sk)}
                              className="hover:text-rose-600 cursor-pointer"
                              aria-label={`Remove ${sk}`}
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </motion.span>
                        ))}
                      </AnimatePresence>
                    </div>

                    {fieldErrors.requiredSkills && (
                      <p className="text-[11px] text-rose-600 flex items-center gap-1">
                        <AlertCircle className="w-3 h-3 shrink-0" />
                        <span>{fieldErrors.requiredSkills}</span>
                      </p>
                    )}
                  </div>

                  {/* Deadline & Arrangement */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-[#111827] mb-1.5">
                        Application Deadline <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="date"
                        value={deadline}
                        onChange={(e) => {
                          setDeadline(e.target.value);
                          if (fieldErrors.deadline) setFieldErrors((p) => ({ ...p, deadline: '' }));
                        }}
                        className={INPUT_CLASS}
                      />
                      {fieldErrors.deadline && (
                        <p className="mt-1 text-[11px] text-rose-600 flex items-center gap-1">
                          <AlertCircle className="w-3 h-3 shrink-0" />
                          <span>{fieldErrors.deadline}</span>
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-[#111827] mb-1.5">
                        Collaboration Mode
                      </label>
                      <div className="grid grid-cols-3 gap-2">
                        {['Remote', 'Hybrid', 'In-Person'].map((arr) => (
                          <button
                            type="button"
                            key={arr}
                            onClick={() => setArrangement(arr)}
                            className={`py-2.5 text-xs font-semibold rounded-xl border transition-all cursor-pointer ${
                              arrangement === arr
                                ? 'border-[#5942E8] bg-indigo-50 text-[#3158ED]'
                                : 'border-slate-200 text-[#64748B] hover:bg-slate-50'
                            }`}
                          >
                            {arr}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Compensation & Budget */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-[#111827] mb-1.5">
                        Compensation Model
                      </label>
                      <select
                        value={compensationType}
                        onChange={(e) => setCompensationType(e.target.value)}
                        className={INPUT_CLASS}
                      >
                        <option value="Fixed Budget">Fixed Budget (Milestone Payout)</option>
                        <option value="Negotiable">Negotiable Budget</option>
                        <option value="Unpaid / Voluntary">Unpaid / Voluntary Project</option>
                      </select>
                    </div>

                    {compensationType !== 'Unpaid / Voluntary' && (
                      <div>
                        <label className="block text-xs font-semibold text-[#111827] mb-1.5">
                          Budget Amount (&#8377; INR)
                        </label>
                        <input
                          type="number"
                          step={1000}
                          min={0}
                          value={budgetAmount}
                          onChange={(e) => setBudgetAmount(Number(e.target.value))}
                          className={INPUT_CLASS}
                        />
                        {fieldErrors.budgetAmount && (
                          <p className="mt-1 text-[11px] text-rose-600 flex items-center gap-1">
                            <AlertCircle className="w-3 h-3 shrink-0" />
                            <span>{fieldErrors.budgetAmount}</span>
                          </p>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Tailored Deliverable Options */}
                  <div className="pt-3 border-t border-slate-100 space-y-3">
                    <div className="text-xs font-bold text-[#111827]">
                      Deliverable Preferences ({WORK_TYPES.find((w) => w.id === selectedWorkType)?.label})
                    </div>

                    {selectedWorkType === 'website' && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                        {[
                          { label: 'Inquiry / Order Forms', state: webNeedForms, set: setWebNeedForms },
                          { label: 'User Login / Accounts', state: webNeedAuth, set: setWebNeedAuth },
                          { label: 'Online Payment Gateway', state: webNeedPayment, set: setWebNeedPayment },
                          { label: 'Existing Visual Designs', state: webHasDesign, set: setWebHasDesign },
                        ].map((opt) => (
                          <label
                            key={opt.label}
                            className="flex items-center justify-between p-3 rounded-xl border border-slate-200 bg-[#F7F9FF] cursor-pointer"
                          >
                            <span className="font-semibold text-[#111827]">{opt.label}</span>
                            <input
                              type="checkbox"
                              checked={opt.state}
                              onChange={(e) => opt.set(e.target.checked)}
                              className="w-4 h-4 accent-[#5942E8]"
                            />
                          </label>
                        ))}
                      </div>
                    )}

                    {selectedWorkType === 'mobile' && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                        <select
                          value={mobilePlatform}
                          onChange={(e) => setMobilePlatform(e.target.value)}
                          className={INPUT_CLASS}
                        >
                          <option value="Android & iOS (Flutter / React Native)">Both Android &amp; iOS</option>
                          <option value="Android Only">Android Only</option>
                          <option value="iOS Only">iOS Only</option>
                        </select>
                        <label className="flex items-center justify-between p-3 rounded-xl border border-slate-200 bg-[#F7F9FF] cursor-pointer">
                          <span className="font-semibold text-[#111827]">Offline Support Needed</span>
                          <input
                            type="checkbox"
                            checked={mobileNeedOffline}
                            onChange={(e) => setMobileNeedOffline(e.target.checked)}
                            className="w-4 h-4 accent-[#5942E8]"
                          />
                        </label>
                      </div>
                    )}

                    {selectedWorkType === 'video' && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                        <input
                          type="text"
                          value={videoCount}
                          onChange={(e) => setVideoCount(e.target.value)}
                          placeholder="e.g. 5 to 10 short clips"
                          className={INPUT_CLASS}
                        />
                        <label className="flex items-center justify-between p-3 rounded-xl border border-slate-200 bg-[#F7F9FF] cursor-pointer">
                          <span className="font-semibold text-[#111827]">Raw Footage Ready</span>
                          <input
                            type="checkbox"
                            checked={videoHasFootage}
                            onChange={(e) => setVideoHasFootage(e.target.checked)}
                            className="w-4 h-4 accent-[#5942E8]"
                          />
                        </label>
                      </div>
                    )}

                    {selectedWorkType === 'design' && (
                      <input
                        type="text"
                        value={designItems}
                        onChange={(e) => setDesignItems(e.target.value)}
                        placeholder="e.g. Logo, packaging labels, and brand guide"
                        className={INPUT_CLASS}
                      />
                    )}

                    {(selectedWorkType === 'dashboard' ||
                      selectedWorkType === 'automation' ||
                      selectedWorkType === 'content') && (
                      <input
                        type="text"
                        value={dashboardDataSource}
                        onChange={(e) => setDashboardDataSource(e.target.value)}
                        placeholder="Primary data source or deliverable scope..."
                        className={INPUT_CLASS}
                      />
                    )}
                  </div>
                </motion.div>
              )}

              {step === 3 && (
                <motion.div
                  key="wizard-step-3"
                  initial={{ opacity: 0, x: 12 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -12 }}
                  transition={{ duration: 0.22 }}
                  className="space-y-5"
                >
                  <div>
                    <h2 className="text-base font-bold text-[#111827]">Step 3: Review &amp; Post</h2>
                    <p className="text-xs text-[#64748B] mt-0.5">
                      Review your project brief before publishing it to students.
                    </p>
                  </div>

                  {/* Basic Details Summary */}
                  <div className="p-4 sm:p-5 rounded-2xl bg-[#F7F9FF] border border-slate-200/80 space-y-3 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[#5942E8]">
                        Basic Details
                      </span>
                      <button
                        type="button"
                        onClick={() => setStep(1)}
                        className="text-xs font-semibold text-[#3158ED] hover:underline inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Edit2 className="w-3 h-3" />
                        <span>Edit</span>
                      </button>
                    </div>
                    <div className="text-base font-bold text-[#111827]">{title}</div>
                    <p className="text-[#64748B] leading-relaxed">{shortDescription}</p>
                    <div className="flex flex-wrap gap-2 pt-1">
                      <span className="px-2.5 py-0.5 rounded-full bg-indigo-50 text-[#5942E8] border border-indigo-100 font-semibold">
                        {category}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full bg-white text-[#111827] border border-slate-200 font-semibold">
                        {durationWeeks} weeks
                      </span>
                    </div>
                    <div className="pt-2 border-t border-slate-200/70">
                      <span className="font-semibold text-[#111827]">Goals: </span>
                      <span className="text-[#64748B]">{problemGoal}</span>
                    </div>
                  </div>

                  {/* Requirements & Budget Summary */}
                  <div className="p-4 sm:p-5 rounded-2xl bg-[#F7F9FF] border border-slate-200/80 space-y-3 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[#5942E8]">
                        Requirements &amp; Compensation
                      </span>
                      <button
                        type="button"
                        onClick={() => setStep(2)}
                        className="text-xs font-semibold text-[#3158ED] hover:underline inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Edit2 className="w-3 h-3" />
                        <span>Edit</span>
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div className="p-3 rounded-xl bg-white border border-slate-200/80">
                        <div className="text-[10px] font-bold uppercase text-[#64748B]">Budget</div>
                        <div className="font-bold text-[#111827] mt-0.5 tabular-nums">
                          {formatINR(compensationType === 'Unpaid / Voluntary' ? 0 : budgetAmount)}
                        </div>
                        <div className="text-[11px] text-[#64748B]">{compensationType}</div>
                      </div>

                      <div className="p-3 rounded-xl bg-white border border-slate-200/80">
                        <div className="text-[10px] font-bold uppercase text-[#64748B]">Deadline</div>
                        <div className="font-bold text-[#111827] mt-0.5 inline-flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5 text-[#3158ED]" />
                          {deadline}
                        </div>
                      </div>

                      <div className="p-3 rounded-xl bg-white border border-slate-200/80">
                        <div className="text-[10px] font-bold uppercase text-[#64748B]">Mode</div>
                        <div className="font-bold text-[#111827] mt-0.5">{arrangement}</div>
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <div className="font-semibold text-[#111827]">Required Skills:</div>
                      <div className="flex flex-wrap gap-1.5">
                        {requiredSkills.map((sk) => (
                          <span
                            key={sk}
                            className="px-2.5 py-0.5 rounded-lg bg-white text-[#5942E8] border border-indigo-100 text-[11px] font-semibold"
                          >
                            {sk}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-1.5 pt-1">
                      <div className="font-semibold text-[#111827]">Key Deliverables:</div>
                      <ul className="space-y-1 text-[#64748B]">
                        {buildDeliverables().map((del) => (
                          <li key={del} className="flex items-start gap-1.5">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                            <span>{del}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Navigation Buttons */}
            <div className="pt-4 border-t border-slate-100 flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-3">
              {step > 1 ? (
                <button
                  type="button"
                  onClick={() => setStep((prev) => Math.max(1, prev - 1))}
                  className="px-4 py-2.5 text-xs font-semibold text-[#111827] bg-slate-100 hover:bg-slate-200 rounded-xl inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Previous</span>
                </button>
              ) : (
                <Link
                  to="/business/dashboard"
                  className="px-4 py-2.5 text-xs font-semibold text-[#64748B] hover:text-[#111827] text-center"
                >
                  Cancel
                </Link>
              )}

              {step < 3 ? (
                <motion.button
                  type="button"
                  whileHover={{ y: -1, scale: 1.01 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleNext}
                  className="px-6 py-2.5 text-xs font-bold text-white bg-gradient-to-r from-[#1769F5] via-[#3158ED] to-[#7138E8] hover:from-[#155EE0] hover:to-[#632CD9] rounded-xl inline-flex items-center justify-center gap-1.5 shadow-md shadow-indigo-600/20 cursor-pointer transition-all"
                >
                  <span>Next Step</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </motion.button>
              ) : (
                <motion.button
                  type="button"
                  whileHover={{ y: -1, scale: 1.01 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handlePublish}
                  disabled={isSubmitting}
                  className="px-6 py-2.5 text-xs font-bold text-white bg-gradient-to-r from-[#1769F5] via-[#3158ED] to-[#7138E8] hover:from-[#155EE0] hover:to-[#632CD9] disabled:opacity-60 rounded-xl inline-flex items-center justify-center gap-2 shadow-md shadow-indigo-600/25 cursor-pointer transition-all"
                >
                  {isSubmitting ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <CheckCircle2 className="w-4 h-4" />
                  )}
                  <span>{isSubmitting ? 'Posting Project...' : 'Post Project'}</span>
                </motion.button>
              )}
            </div>
          </div>

          {/* Right Helpful Tips Panel (Desktop) */}
          <aside className="bg-white rounded-2xl border border-slate-200/85 p-5 sm:p-6 shadow-2xs space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#1769F5]/15 to-[#7138E8]/15 text-[#5942E8] flex items-center justify-center shrink-0">
                <Lightbulb className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-[#111827]">Step {step} Tips</h3>
                <p className="text-[11px] text-[#64748B]">Attract stronger student proposals</p>
              </div>
            </div>

            <ul className="space-y-2.5 text-xs text-[#64748B]">
              {(STEP_TIPS[step] || []).map((tip) => (
                <li key={tip} className="flex items-start gap-2">
                  <Sparkles className="w-3.5 h-3.5 text-[#3158ED] shrink-0 mt-0.5" />
                  <span className="leading-relaxed">{tip}</span>
                </li>
              ))}
            </ul>
          </aside>
        </div>
      </motion.div>
    </MotionConfig>
  );
};
