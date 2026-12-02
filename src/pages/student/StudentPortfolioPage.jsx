import React, { useState, useMemo, useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence, MotionConfig } from 'motion/react';
import { useApp } from '../../context/AppContext';
import { api } from '../../services/api';
import {
  FolderGit2,
  PlusCircle,
  ExternalLink,
  Github,
  Trash2,
  Edit2,
  Sparkles,
  GraduationCap,
  Eye,
  Award,
  Layers,
  UserCheck,
  Calendar,
  UploadCloud,
  X,
  Plus,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  AlertCircle,
  Image as ImageIcon,
  Check,
} from 'lucide-react';
import { Modal } from '../../components/common/Modal';
import { Avatar } from '../../components/ui/Avatar';
import { AnimatedCounter } from '../../components/ui/AnimatedCounter';

const INPUT_CLASS =
  'w-full text-xs sm:text-sm text-slate-900 px-3.5 py-2.5 rounded-xl bg-[#F7F9FD] border border-slate-200 focus:bg-white focus:outline-none focus:border-[#3048D8] focus:ring-2 focus:ring-indigo-500/15 transition-all';

const SUGGESTED_TECH = [
  'React',
  'TypeScript',
  'Tailwind CSS',
  'Node.js',
  'Express',
  'MongoDB',
  'Python',
  'Next.js',
  'Figma',
];

const FORM_STEPS = [
  { id: 1, title: 'Overview', subtitle: 'Title, category & impact' },
  { id: 2, title: 'Stack & Features', subtitle: 'Role, technologies & highlights' },
  { id: 3, title: 'Media & Links', subtitle: 'Thumbnail, GitHub & live demo' },
];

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

export const StudentPortfolioPage = () => {
  const { currentStudent, addPortfolioItem, updatePortfolioItem, deletePortfolioItem, students } = useApp();
  const student = currentStudent || students[0];

  const [activeCategory, setActiveCategory] = useState('All');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [viewingItem, setViewingItem] = useState(null);

  // Multi-step form state
  const [formStep, setFormStep] = useState(1);
  const [formErrors, setFormErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const fileInputRef = useRef(null);

  // Form Fields (matching existing backend model)
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [projectType, setProjectType] = useState('Web Development');
  const [contextType, setContextType] = useState('Personal Project');
  const [personalRole, setPersonalRole] = useState('Full Stack Developer');
  const [completedDate, setCompletedDate] = useState('Jan 2026');
  const [technologies, setTechnologies] = useState([]);
  const [techInput, setTechInput] = useState('');
  const [features, setFeatures] = useState([]);
  const [featureInput, setFeatureInput] = useState('');
  const [githubUrl, setGithubUrl] = useState('');
  const [liveUrl, setLiveUrl] = useState('');
  const [imageUrl, setImageUrl] = useState('');

  const portfolioItems = student?.portfolioItems || [];
  const skills = student?.selfReportedSkills || [];
  const certificationsCount = Array.isArray(student?.certifications) ? student.certifications.length : 0;
  const hasPortfolioViews = typeof student?.portfolioViews === 'number';

  const categories = useMemo(() => {
    const set = new Set(['All']);
    portfolioItems.forEach((item) => {
      if (item.projectType) set.add(item.projectType);
    });
    return Array.from(set);
  }, [portfolioItems]);

  const filteredItems = useMemo(() => {
    if (activeCategory === 'All') return portfolioItems;
    return portfolioItems.filter((item) => item.projectType === activeCategory);
  }, [portfolioItems, activeCategory]);

  const resetModalState = () => {
    setFormStep(1);
    setFormErrors({});
    setIsSubmitting(false);
    setIsSuccess(false);
    setIsDragging(false);
    setIsUploadingImage(false);
    setTechInput('');
    setFeatureInput('');
  };

  const openAddModal = () => {
    setEditingItem(null);
    setTitle('');
    setDescription('');
    setProjectType('Web Development');
    setContextType('Personal Project');
    setPersonalRole('Lead Developer');
    setCompletedDate('Jan 2026');
    setTechnologies(['React', 'Tailwind CSS']);
    setFeatures(['Responsive UI & clean architecture']);
    setGithubUrl('');
    setLiveUrl('');
    setImageUrl('');
    resetModalState();
    setIsModalOpen(true);
  };

  const openEditModal = (item) => {
    setEditingItem(item);
    setTitle(item.title || '');
    setDescription(item.description || '');
    setProjectType(item.projectType || 'Web Development');
    setContextType(item.contextType || 'Personal Project');
    setPersonalRole(item.personalRole || 'Contributor');
    setCompletedDate(item.completedDate || '');
    setTechnologies(Array.isArray(item.technologies) ? [...item.technologies] : []);
    setFeatures(Array.isArray(item.skillsDemonstrated) ? [...item.skillsDemonstrated] : []);
    setGithubUrl(item.githubUrl || '');
    setLiveUrl(item.liveUrl || '');
    setImageUrl(item.imageUrl || item.thumbnail || '');
    resetModalState();
    setIsModalOpen(true);
  };

  const handleAddTech = (raw) => {
    const val = (raw ?? techInput).trim();
    if (!val) return;
    if (!technologies.some((t) => t.toLowerCase() === val.toLowerCase())) {
      setTechnologies((prev) => [...prev, val]);
    }
    if (raw === undefined) setTechInput('');
  };

  const handleRemoveTech = (techToRemove) => {
    setTechnologies((prev) => prev.filter((t) => t !== techToRemove));
  };

  const handleAddFeature = () => {
    const val = featureInput.trim();
    if (!val) return;
    if (!features.includes(val)) {
      setFeatures((prev) => [...prev, val]);
    }
    setFeatureInput('');
  };

  const handleRemoveFeature = (feat) => {
    setFeatures((prev) => prev.filter((f) => f !== feat));
  };

  const handleImageFile = async (file) => {
    if (!file || !file.type.startsWith('image/')) {
      setFormErrors((prev) => ({ ...prev, imageUrl: 'Please choose a valid image file (PNG, JPG, WebP).' }));
      return;
    }
    setFormErrors((prev) => ({ ...prev, imageUrl: '' }));
    setIsUploadingImage(true);
    try {
      const res = await api.upload.image(file);
      const uploadedUrl = res?.url || res?.data?.url || res?.imageUrl;
      if (uploadedUrl) {
        setImageUrl(uploadedUrl);
        return;
      }
      throw new Error('No upload URL returned');
    } catch {
      // Fallback to local FileReader preview if offline/demo mode
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          setImageUrl(reader.result);
        }
      };
      reader.readAsDataURL(file);
    } finally {
      setIsUploadingImage(false);
    }
  };

  const validateStep = (step) => {
    const errors = {};
    if (step === 1) {
      if (!title.trim()) errors.title = 'Project title is required.';
      if (!description.trim() || description.trim().length < 15) {
        errors.description = 'Please enter at least 15 characters describing your project.';
      }
    }
    if (step === 2) {
      if (!personalRole.trim()) errors.personalRole = 'Personal role is required.';
    }
    if (step === 3) {
      if (!isValidOptionalUrl(githubUrl)) errors.githubUrl = 'Enter a valid http(s) GitHub URL.';
      if (!isValidOptionalUrl(liveUrl)) errors.liveUrl = 'Enter a valid http(s) Live Demo URL.';
      if (imageUrl && !imageUrl.startsWith('data:image/') && !isValidOptionalUrl(imageUrl)) {
        errors.imageUrl = 'Enter a valid http(s) image URL.';
      }
    }
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleNextStep = () => {
    if (validateStep(formStep)) {
      setFormStep((prev) => Math.min(3, prev + 1));
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!validateStep(1)) {
      setFormStep(1);
      return;
    }
    if (!validateStep(2)) {
      setFormStep(2);
      return;
    }
    if (!validateStep(3)) {
      setFormStep(3);
      return;
    }

    setIsSubmitting(true);
    const payload = {
      title: title.trim(),
      description: description.trim(),
      projectType,
      technologies,
      skillsDemonstrated: features,
      githubUrl: githubUrl.trim() || undefined,
      liveUrl: liveUrl.trim() || undefined,
      imageUrl: imageUrl.trim() || undefined,
      completedDate: completedDate.trim(),
      personalRole: personalRole.trim(),
      contextType,
    };

    try {
      if (editingItem) {
        await Promise.resolve(updatePortfolioItem(editingItem.id, payload));
      } else {
        await Promise.resolve(addPortfolioItem(payload));
      }
      setIsSuccess(true);
      setTimeout(() => {
        setIsModalOpen(false);
        setIsSuccess(false);
      }, 1150);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = (id) => {
    deletePortfolioItem(id);
    if (viewingItem?.id === id) {
      setViewingItem(null);
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
        className="space-y-6"
      >
        {/* Premium Portfolio Hero Header */}
        <div className="relative overflow-hidden rounded-2xl bg-white border border-slate-200/85 p-5 sm:p-7 shadow-[0_6px_30px_rgba(23,32,68,0.05)]">
          {/* Subtle SaaS Mesh Accent */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full bg-gradient-to-br from-blue-500/10 via-indigo-500/10 to-purple-500/10 blur-2xl"
          />

          <div className="relative space-y-5">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
              <div className="flex items-start sm:items-center gap-4 min-w-0">
                {student && (
                  <div className="p-1 rounded-2xl bg-gradient-to-br from-[#3048D8]/20 via-indigo-500/20 to-purple-500/20 shrink-0">
                    <Avatar
                      src={student.avatar}
                      name={student.name}
                      size="xl"
                      rounded="rounded-2xl"
                    />
                  </div>
                )}
                <div className="min-w-0 space-y-1">
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-indigo-50/90 backdrop-blur-xs border border-indigo-200/70 text-[11px] font-bold uppercase tracking-wider text-[#3048D8]">
                    <Sparkles className="w-3 h-3" />
                    <span>My Portfolio</span>
                  </div>
                  <h1 className="text-xl sm:text-2xl font-extrabold text-[#172044] tracking-tight truncate">
                    {student?.name || 'Student Portfolio'}
                  </h1>
                  {student && (
                    <p className="text-xs sm:text-sm text-slate-600 flex items-center gap-1.5 flex-wrap">
                      <GraduationCap className="w-4 h-4 text-[#3048D8] shrink-0" />
                      <span>
                        {[student.course, student.college].filter(Boolean).join(' · ') || 'Student Builder'}
                      </span>
                    </p>
                  )}
                  {(student?.headline || student?.experienceLevel) && (
                    <p className="text-xs font-semibold text-indigo-700/90">
                      {student.headline || `${student.experienceLevel} Level · ${student.availability || 'Available'}`}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2.5 flex-wrap shrink-0">
                {student && (
                  <Link
                    to={`/students/${student.id}`}
                    className="px-4 py-2.5 rounded-xl bg-white/90 hover:bg-blue-50/70 text-[#172044] border border-slate-200 hover:border-blue-300 text-xs font-semibold inline-flex items-center gap-1.5 transition-all hover:-translate-y-0.5 active:translate-y-0"
                  >
                    <ExternalLink className="w-3.5 h-3.5 text-[#3048D8]" />
                    <span>Public View</span>
                  </Link>
                )}
                <Link
                  to="/student/profile"
                  className="px-4 py-2.5 rounded-xl bg-white/90 hover:bg-blue-50/70 text-[#172044] border border-slate-200 hover:border-blue-300 text-xs font-semibold inline-flex items-center gap-1.5 transition-all hover:-translate-y-0.5 active:translate-y-0"
                >
                  <UserCheck className="w-3.5 h-3.5 text-[#3048D8]" />
                  <span>Edit Profile</span>
                </Link>
                <button
                  type="button"
                  onClick={openAddModal}
                  className="px-4 py-2.5 bg-gradient-to-r from-[#3048D8] to-indigo-600 hover:from-[#253BB8] hover:to-indigo-700 text-white rounded-xl text-xs font-bold inline-flex items-center gap-1.5 shadow-md shadow-indigo-600/20 cursor-pointer transition-all hover:-translate-y-0.5 active:translate-y-0"
                >
                  <PlusCircle className="w-4 h-4" />
                  <span>Add Showcase Project</span>
                </button>
              </div>
            </div>

            {student?.bio && (
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed max-w-3xl">
                {student.bio}
              </p>
            )}

            {skills.length > 0 && (
              <div className="pt-4 border-t border-slate-100 flex items-center gap-2 flex-wrap">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mr-1">
                  Core Skills:
                </span>
                {skills.slice(0, 10).map((sk) => (
                  <span
                    key={sk}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#F7F9FD] hover:bg-indigo-50/70 text-[#172044] text-[11px] font-semibold border border-slate-200/80 transition-colors"
                  >
                    <Sparkles className="w-2.5 h-2.5 text-[#3048D8]" />
                    {sk}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Animated Portfolio Statistics */}
        <div
          className={`grid grid-cols-1 sm:grid-cols-3 ${
            hasPortfolioViews ? 'lg:grid-cols-4' : ''
          } gap-4`}
        >
          <motion.div
            whileHover={{ y: -2 }}
            transition={{ duration: 0.2 }}
            className="bg-white rounded-2xl border border-slate-200/80 p-4 sm:p-5 shadow-2xs"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500">Total Projects</span>
              <div className="w-8 h-8 rounded-xl bg-blue-50 text-[#3048D8] flex items-center justify-center">
                <FolderGit2 className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-2.5 text-2xl font-extrabold text-[#172044]">
              <AnimatedCounter value={portfolioItems.length} />
            </div>
          </motion.div>

          <motion.div
            whileHover={{ y: -2 }}
            transition={{ duration: 0.2 }}
            className="bg-white rounded-2xl border border-slate-200/80 p-4 sm:p-5 shadow-2xs"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500">Skills</span>
              <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                <Layers className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-2.5 text-2xl font-extrabold text-[#172044]">
              <AnimatedCounter value={skills.length} />
            </div>
          </motion.div>

          <motion.div
            whileHover={{ y: -2 }}
            transition={{ duration: 0.2 }}
            className="bg-white rounded-2xl border border-slate-200/80 p-4 sm:p-5 shadow-2xs"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500">Certifications</span>
              <div className="w-8 h-8 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
                <Award className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-2.5 text-2xl font-extrabold text-[#172044]">
              <AnimatedCounter value={certificationsCount} />
            </div>
          </motion.div>

          {hasPortfolioViews && (
            <motion.div
              whileHover={{ y: -2 }}
              transition={{ duration: 0.2 }}
              className="bg-white rounded-2xl border border-slate-200/80 p-4 sm:p-5 shadow-2xs"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500">Portfolio Views</span>
                <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
                  <Eye className="w-4 h-4" />
                </div>
              </div>
              <div className="mt-2.5 text-2xl font-extrabold text-[#172044]">
                <AnimatedCounter value={student.portfolioViews} />
              </div>
            </motion.div>
          )}
        </div>

        {/* Category Filter Tabs (Smooth layoutId indicator) */}
        {portfolioItems.length > 0 && (
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <div className="inline-flex items-center gap-1 p-1.5 rounded-2xl bg-white border border-slate-200/80 shadow-2xs flex-wrap">
              {categories.map((cat) => {
                const isActive = activeCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setActiveCategory(cat)}
                    className={`relative px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                      isActive ? 'text-white' : 'text-slate-600 hover:text-[#172044]'
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="portfolioCategoryPill"
                        transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                        className="absolute inset-0 rounded-xl bg-gradient-to-r from-[#3048D8] to-indigo-600 shadow-xs"
                      />
                    )}
                    <span className="relative z-10">{cat}</span>
                  </button>
                );
              })}
            </div>

            <span className="text-xs text-slate-500 tabular-nums">
              Showing <strong className="text-[#172044]">{filteredItems.length}</strong> of{' '}
              {portfolioItems.length} project(s)
            </span>
          </div>
        )}

        {/* Projects Showcase */}
        {portfolioItems.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-2xl border border-slate-200/85 p-10 text-center space-y-4 shadow-2xs"
          >
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-50 to-indigo-50 border border-indigo-100 text-[#3048D8] flex items-center justify-center mx-auto">
              <FolderGit2 className="w-7 h-7" />
            </div>
            <div className="space-y-1">
              <h3 className="text-base font-bold text-[#172044]">No Portfolio Projects Yet</h3>
              <p className="text-xs sm:text-sm text-slate-500 max-w-md mx-auto leading-relaxed">
                Showcase your best builds, college capstones, or client work to stand out when applying to business briefs.
              </p>
            </div>
            <button
              type="button"
              onClick={openAddModal}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 bg-gradient-to-r from-[#3048D8] to-indigo-600 hover:from-[#253BB8] hover:to-indigo-700 text-white text-xs font-bold rounded-xl shadow-md shadow-indigo-600/20 cursor-pointer transition-all hover:-translate-y-0.5"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Add Your First Project</span>
            </button>
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {filteredItems.map((item, idx) => {
              const thumb = item.imageUrl || item.thumbnail;
              return (
                <motion.div
                  key={item.id}
                  custom={idx}
                  initial="hidden"
                  animate="visible"
                  variants={cardVariants}
                  whileHover={{ y: -3 }}
                  transition={{ duration: 0.2 }}
                  className="group bg-white rounded-2xl border border-slate-200/85 overflow-hidden shadow-2xs hover:border-indigo-300 hover:shadow-[0_12px_30px_rgba(48,72,216,0.08)] flex flex-col justify-between transition-colors"
                >
                  <div>
                    {/* Thumbnail with lazy loading & subtle hover scale */}
                    {thumb ? (
                      <div className="h-44 w-full bg-slate-100 overflow-hidden border-b border-slate-100 relative">
                        <img
                          src={thumb}
                          alt={item.title}
                          loading="lazy"
                          className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                        />
                      </div>
                    ) : (
                      <div className="h-24 w-full bg-gradient-to-r from-[#172044] via-[#263890] to-[#3048D8] px-5 flex items-center justify-between text-white">
                        <span className="text-xs font-bold uppercase tracking-wider text-blue-100">
                          {item.projectType || 'Project Showcase'}
                        </span>
                        <FolderGit2 className="w-5 h-5 text-white/80 group-hover:scale-110 transition-transform" />
                      </div>
                    )}

                    <div className="p-5 space-y-3">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="px-2.5 py-0.5 rounded-full bg-indigo-50 text-[#3048D8] border border-indigo-100 text-[11px] font-semibold">
                              {item.projectType || 'Web Development'}
                            </span>
                            {item.contextType && (
                              <span className="text-[11px] text-slate-400">
                                {item.contextType}
                              </span>
                            )}
                          </div>
                          <h3 className="text-base font-bold text-[#172044] mt-2 truncate group-hover:text-[#3048D8] transition-colors">
                            {item.title}
                          </h3>
                        </div>

                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => openEditModal(item)}
                            title="Edit project"
                            aria-label={`Edit ${item.title}`}
                            className="p-2 text-slate-400 hover:text-[#3048D8] rounded-xl hover:bg-blue-50 cursor-pointer transition-colors"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(item.id)}
                            title="Delete project"
                            aria-label={`Delete ${item.title}`}
                            className="p-2 text-slate-400 hover:text-rose-600 rounded-xl hover:bg-rose-50 cursor-pointer transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      <p className="text-xs sm:text-[13px] text-slate-600 line-clamp-2 leading-relaxed">
                        {item.description}
                      </p>

                      {(item.technologies || []).length > 0 && (
                        <div className="flex flex-wrap gap-1.5 pt-1">
                          {item.technologies.slice(0, 5).map((tech) => (
                            <span
                              key={tech}
                              className="px-2.5 py-0.5 rounded-lg bg-[#F7F9FD] text-slate-700 border border-slate-200/75 text-[11px] font-medium"
                            >
                              {tech}
                            </span>
                          ))}
                          {item.technologies.length > 5 && (
                            <span className="px-2 py-0.5 rounded-lg bg-indigo-50 text-indigo-700 text-[11px] font-semibold">
                              +{item.technologies.length - 5}
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Card Footer */}
                  <div className="px-5 py-3.5 border-t border-slate-100 flex items-center justify-between gap-2 flex-wrap text-xs bg-slate-50/40">
                    <div className="flex items-center gap-3">
                      {item.githubUrl && (
                        <a
                          href={item.githubUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="text-slate-600 hover:text-[#172044] inline-flex items-center gap-1 font-semibold transition-colors"
                        >
                          <Github className="w-3.5 h-3.5" />
                          <span>GitHub</span>
                        </a>
                      )}
                      {item.liveUrl && (
                        <a
                          href={item.liveUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="text-[#3048D8] hover:underline inline-flex items-center gap-1 font-semibold"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                          <span>Live Demo</span>
                        </a>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => setViewingItem(item)}
                      className="px-3.5 py-1.5 rounded-xl bg-white border border-slate-200 hover:border-indigo-300 text-[#172044] hover:text-[#3048D8] font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-all"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>View Project</span>
                    </button>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}

        {/* View Project Details Modal */}
        <Modal
          isOpen={!!viewingItem}
          onClose={() => setViewingItem(null)}
          title={viewingItem?.title || 'Project Details'}
          description={
            viewingItem
              ? `${viewingItem.contextType || 'Showcase'} · ${viewingItem.projectType || 'Project'}`
              : ''
          }
          maxWidth="xl"
        >
          {viewingItem && (
            <div className="space-y-4 text-xs">
              {(viewingItem.imageUrl || viewingItem.thumbnail) && (
                <div className="h-48 sm:h-56 w-full rounded-xl overflow-hidden border border-slate-200 bg-slate-100">
                  <img
                    src={viewingItem.imageUrl || viewingItem.thumbnail}
                    alt={viewingItem.title}
                    className="w-full h-full object-cover"
                  />
                </div>
              )}

              <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                {viewingItem.description}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3.5 rounded-xl bg-[#F7F9FD] border border-slate-200/80">
                <div>
                  <span className="text-[11px] font-semibold text-slate-400 uppercase">Role</span>
                  <div className="font-bold text-[#172044] mt-0.5">
                    {viewingItem.personalRole || 'Contributor'}
                  </div>
                </div>
                {viewingItem.completedDate && (
                  <div>
                    <span className="text-[11px] font-semibold text-slate-400 uppercase">
                      Completed
                    </span>
                    <div className="font-bold text-[#172044] mt-0.5 inline-flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-[#3048D8]" />
                      {viewingItem.completedDate}
                    </div>
                  </div>
                )}
              </div>

              {(viewingItem.technologies || []).length > 0 && (
                <div className="space-y-1.5">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Technologies Used
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {viewingItem.technologies.map((tech) => (
                      <span
                        key={tech}
                        className="px-2.5 py-1 rounded-lg bg-indigo-50 text-[#3048D8] border border-indigo-100 text-[11px] font-semibold"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {(viewingItem.skillsDemonstrated || []).length > 0 && (
                <div className="space-y-1.5">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Key Features &amp; Highlights
                  </div>
                  <ul className="space-y-1.5">
                    {viewingItem.skillsDemonstrated.map((feat) => (
                      <li key={feat} className="flex items-start gap-2 text-xs text-slate-700">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2 flex-wrap">
                <div className="flex items-center gap-2">
                  {viewingItem.githubUrl && (
                    <a
                      href={viewingItem.githubUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="px-3.5 py-2 rounded-xl border border-slate-200 hover:border-slate-300 text-slate-700 font-semibold inline-flex items-center gap-1.5"
                    >
                      <Github className="w-3.5 h-3.5" />
                      <span>View Code</span>
                    </a>
                  )}
                  {viewingItem.liveUrl && (
                    <a
                      href={viewingItem.liveUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="px-3.5 py-2 rounded-xl bg-[#3048D8] hover:bg-[#253BB8] text-white font-semibold inline-flex items-center gap-1.5"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>Open Live Demo</span>
                    </a>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => {
                    const item = viewingItem;
                    setViewingItem(null);
                    openEditModal(item);
                  }}
                  className="px-3.5 py-2 rounded-xl text-[#3048D8] hover:bg-blue-50 font-semibold cursor-pointer"
                >
                  Edit Project
                </button>
              </div>
            </div>
          )}
        </Modal>

        {/* Premium Multi-Step Add / Edit Showcase Project Modal */}
        <Modal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          title={editingItem ? 'Edit Showcase Project' : 'Add Showcase Project'}
          description="Craft a compelling project entry with stack tags, highlights, and media."
          maxWidth="2xl"
        >
          {isSuccess ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              className="py-12 text-center space-y-3"
            >
              <motion.div
                initial={{ scale: 0.5 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', stiffness: 320, damping: 20 }}
                className="w-16 h-16 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center mx-auto"
              >
                <CheckCircle2 className="w-8 h-8" />
              </motion.div>
              <h3 className="text-lg font-extrabold text-[#172044]">
                {editingItem ? 'Showcase Project Updated!' : 'Showcase Project Published!'}
              </h3>
              <p className="text-xs sm:text-sm text-slate-500 max-w-sm mx-auto">
                Your portfolio showcase has been saved and is live on your profile.
              </p>
            </motion.div>
          ) : (
            <form onSubmit={handleSave} className="space-y-5">
              {/* Animated Step Progress Indicator */}
              <div className="space-y-2.5">
                <div className="grid grid-cols-3 gap-2">
                  {FORM_STEPS.map((step) => {
                    const active = formStep === step.id;
                    const completed = formStep > step.id;
                    return (
                      <button
                        key={step.id}
                        type="button"
                        onClick={() => {
                          if (step.id < formStep || validateStep(formStep)) {
                            setFormStep(step.id);
                          }
                        }}
                        className={`text-left p-2.5 rounded-xl border transition-all cursor-pointer ${
                          active
                            ? 'bg-indigo-50/80 border-indigo-300 text-[#172044]'
                            : completed
                            ? 'bg-emerald-50/50 border-emerald-200 text-emerald-800'
                            : 'bg-slate-50/70 border-slate-200/80 text-slate-500 hover:bg-slate-100/70'
                        }`}
                      >
                        <div className="flex items-center gap-1.5 text-[11px] font-bold">
                          <span
                            className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] shrink-0 ${
                              active
                                ? 'bg-[#3048D8] text-white'
                                : completed
                                ? 'bg-emerald-600 text-white'
                                : 'bg-slate-200 text-slate-600'
                            }`}
                          >
                            {completed ? <Check className="w-3 h-3" /> : step.id}
                          </span>
                          <span className="truncate">{step.title}</span>
                        </div>
                        <div className="hidden sm:block text-[10px] opacity-80 truncate mt-0.5 pl-6">
                          {step.subtitle}
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Progress Bar */}
                <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
                  <motion.div
                    className="h-full bg-gradient-to-r from-[#3048D8] via-indigo-500 to-purple-500 rounded-full"
                    initial={false}
                    animate={{ width: `${(formStep / 3) * 100}%` }}
                    transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                  />
                </div>
              </div>

              {/* Step Content */}
              <AnimatePresence mode="wait">
                {formStep === 1 && (
                  <motion.div
                    key="step-1"
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -10 }}
                    transition={{ duration: 0.2 }}
                    className="space-y-4"
                  >
                    <div>
                      <label className="block text-xs font-semibold text-[#172044] mb-1.5">
                        Project Title <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="text"
                        value={title}
                        onChange={(e) => {
                          setTitle(e.target.value);
                          if (formErrors.title) setFormErrors((p) => ({ ...p, title: '' }));
                        }}
                        placeholder="e.g. Local Kirana Order & Inventory System"
                        className={INPUT_CLASS}
                      />
                      {formErrors.title && (
                        <p className="mt-1 text-[11px] text-rose-600 flex items-center gap-1">
                          <AlertCircle className="w-3 h-3 shrink-0" />
                          <span>{formErrors.title}</span>
                        </p>
                      )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-[#172044] mb-1.5">
                          Project Category
                        </label>
                        <select
                          value={projectType}
                          onChange={(e) => setProjectType(e.target.value)}
                          className={INPUT_CLASS}
                        >
                          <option value="Web Development">Web Development</option>
                          <option value="Mobile App">Mobile App</option>
                          <option value="UI/UX Design">UI/UX Design</option>
                          <option value="Data Science">Data Science</option>
                          <option value="Content/Video">Content / Video</option>
                          <option value="Branding">Branding</option>
                          <option value="Other">Other</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-[#172044] mb-1.5">
                          Context Origin
                        </label>
                        <select
                          value={contextType}
                          onChange={(e) => setContextType(e.target.value)}
                          className={INPUT_CLASS}
                        >
                          <option value="Personal Project">Personal Project</option>
                          <option value="College Project">College Project</option>
                          <option value="Business Project">Business Project</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="text-xs font-semibold text-[#172044]">
                          Description &amp; Impact <span className="text-rose-500">*</span>
                        </label>
                        <span className="text-[11px] text-slate-400 tabular-nums">
                          {description.length} chars
                        </span>
                      </div>
                      <textarea
                        rows={4}
                        value={description}
                        onChange={(e) => {
                          setDescription(e.target.value);
                          if (formErrors.description) {
                            setFormErrors((p) => ({ ...p, description: '' }));
                          }
                        }}
                        placeholder="Describe what problem this project solved, your approach, and measurable outcomes..."
                        className={INPUT_CLASS}
                      />
                      {formErrors.description && (
                        <p className="mt-1 text-[11px] text-rose-600 flex items-center gap-1">
                          <AlertCircle className="w-3 h-3 shrink-0" />
                          <span>{formErrors.description}</span>
                        </p>
                      )}
                    </div>
                  </motion.div>
                )}

                {formStep === 2 && (
                  <motion.div
                    key="step-2"
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -10 }}
                    transition={{ duration: 0.2 }}
                    className="space-y-4"
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-[#172044] mb-1.5">
                          Personal Role <span className="text-rose-500">*</span>
                        </label>
                        <input
                          type="text"
                          value={personalRole}
                          onChange={(e) => {
                            setPersonalRole(e.target.value);
                            if (formErrors.personalRole) {
                              setFormErrors((p) => ({ ...p, personalRole: '' }));
                            }
                          }}
                          placeholder="e.g. Full Stack Developer"
                          className={INPUT_CLASS}
                        />
                        {formErrors.personalRole && (
                          <p className="mt-1 text-[11px] text-rose-600 flex items-center gap-1">
                            <AlertCircle className="w-3 h-3 shrink-0" />
                            <span>{formErrors.personalRole}</span>
                          </p>
                        )}
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-[#172044] mb-1.5">
                          Completion Date
                        </label>
                        <input
                          type="text"
                          value={completedDate}
                          onChange={(e) => setCompletedDate(e.target.value)}
                          placeholder="e.g. Jan 2026"
                          className={INPUT_CLASS}
                        />
                      </div>
                    </div>

                    {/* Dynamic Technology Tags */}
                    <div className="space-y-2">
                      <label className="block text-xs font-semibold text-[#172044]">
                        Technologies Used
                      </label>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={techInput}
                          onChange={(e) => setTechInput(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              handleAddTech();
                            }
                          }}
                          placeholder="Type a technology and press Enter..."
                          className={INPUT_CLASS}
                        />
                        <button
                          type="button"
                          onClick={() => handleAddTech()}
                          className="px-3.5 py-2 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-[#3048D8] text-xs font-bold inline-flex items-center gap-1 shrink-0 cursor-pointer transition-colors"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Add</span>
                        </button>
                      </div>

                      <div className="flex flex-wrap gap-1.5 min-h-[28px]">
                        <AnimatePresence>
                          {technologies.map((tech) => (
                            <motion.span
                              key={tech}
                              initial={{ opacity: 0, scale: 0.85 }}
                              animate={{ opacity: 1, scale: 1 }}
                              exit={{ opacity: 0, scale: 0.85 }}
                              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-indigo-50 text-[#3048D8] border border-indigo-200/70 text-[11px] font-semibold"
                            >
                              <span>{tech}</span>
                              <button
                                type="button"
                                onClick={() => handleRemoveTech(tech)}
                                className="hover:text-rose-600 cursor-pointer"
                                aria-label={`Remove ${tech}`}
                              >
                                <X className="w-3 h-3" />
                              </button>
                            </motion.span>
                          ))}
                        </AnimatePresence>
                      </div>

                      {/* Quick-pick suggestions */}
                      <div className="flex flex-wrap items-center gap-1.5 pt-1">
                        <span className="text-[10px] font-semibold text-slate-400">Quick add:</span>
                        {SUGGESTED_TECH.filter((t) => !technologies.includes(t))
                          .slice(0, 6)
                          .map((sug) => (
                            <button
                              key={sug}
                              type="button"
                              onClick={() => handleAddTech(sug)}
                              className="px-2 py-0.5 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-600 text-[10px] font-medium cursor-pointer transition-colors"
                            >
                              + {sug}
                            </button>
                          ))}
                      </div>
                    </div>

                    {/* Smooth Add/Remove Project Features */}
                    <div className="space-y-2">
                      <label className="block text-xs font-semibold text-[#172044]">
                        Key Project Features &amp; Skills Demonstrated
                      </label>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={featureInput}
                          onChange={(e) => setFeatureInput(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              handleAddFeature();
                            }
                          }}
                          placeholder="e.g. Real-time inventory alerts or JWT authentication..."
                          className={INPUT_CLASS}
                        />
                        <button
                          type="button"
                          onClick={handleAddFeature}
                          className="px-3.5 py-2 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-[#3048D8] text-xs font-bold inline-flex items-center gap-1 shrink-0 cursor-pointer transition-colors"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Add</span>
                        </button>
                      </div>

                      <div className="space-y-1.5">
                        <AnimatePresence>
                          {features.map((feat) => (
                            <motion.div
                              key={feat}
                              initial={{ opacity: 0, y: -4 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0, height: 0 }}
                              className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-[#F7F9FD] border border-slate-200/80 text-xs text-slate-700"
                            >
                              <div className="flex items-center gap-2 min-w-0">
                                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                                <span className="truncate">{feat}</span>
                              </div>
                              <button
                                type="button"
                                onClick={() => handleRemoveFeature(feat)}
                                className="text-slate-400 hover:text-rose-600 cursor-pointer shrink-0"
                                aria-label={`Remove feature ${feat}`}
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            </motion.div>
                          ))}
                        </AnimatePresence>
                      </div>
                    </div>
                  </motion.div>
                )}

                {formStep === 3 && (
                  <motion.div
                    key="step-3"
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -10 }}
                    transition={{ duration: 0.2 }}
                    className="space-y-4"
                  >
                    {/* Drag & Drop Image Upload with Preview */}
                    <div className="space-y-2">
                      <label className="block text-xs font-semibold text-[#172044]">
                        Project Thumbnail (Optional)
                      </label>

                      {imageUrl ? (
                        <div className="relative rounded-2xl overflow-hidden border border-slate-200 bg-slate-100 h-44">
                          <img
                            src={imageUrl}
                            alt="Project thumbnail preview"
                            className="w-full h-full object-cover"
                          />
                          <button
                            type="button"
                            onClick={() => setImageUrl('')}
                            className="absolute top-2.5 right-2.5 px-2.5 py-1.5 rounded-xl bg-slate-950/70 hover:bg-slate-950 text-white text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer backdrop-blur-xs"
                          >
                            <X className="w-3.5 h-3.5" />
                            <span>Remove</span>
                          </button>
                        </div>
                      ) : (
                        <div
                          onDragOver={(e) => {
                            e.preventDefault();
                            setIsDragging(true);
                          }}
                          onDragLeave={() => setIsDragging(false)}
                          onDrop={(e) => {
                            e.preventDefault();
                            setIsDragging(false);
                            const file = e.dataTransfer.files?.[0];
                            if (file) handleImageFile(file);
                          }}
                          onClick={() => fileInputRef.current?.click()}
                          className={`rounded-2xl border-2 border-dashed p-6 text-center cursor-pointer transition-all ${
                            isDragging
                              ? 'border-[#3048D8] bg-indigo-50/70'
                              : 'border-slate-200 bg-[#F7F9FD] hover:border-indigo-300 hover:bg-indigo-50/30'
                          }`}
                        >
                          <input
                            ref={fileInputRef}
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) handleImageFile(file);
                            }}
                          />
                          <div className="w-11 h-11 rounded-2xl bg-white border border-slate-200 text-[#3048D8] flex items-center justify-center mx-auto mb-2.5 shadow-2xs">
                            {isUploadingImage ? (
                              <ImageIcon className="w-5 h-5 animate-pulse" />
                            ) : (
                              <UploadCloud className="w-5 h-5" />
                            )}
                          </div>
                          <div className="text-xs font-bold text-[#172044]">
                            {isUploadingImage
                              ? 'Uploading image...'
                              : 'Drag & drop project thumbnail, or click to browse'}
                          </div>
                          <div className="text-[11px] text-slate-400 mt-1">
                            PNG, JPG, or WebP recommended (16:9)
                          </div>
                        </div>
                      )}

                      <input
                        type="url"
                        value={imageUrl.startsWith('data:image/') ? '' : imageUrl}
                        onChange={(e) => {
                          setImageUrl(e.target.value);
                          if (formErrors.imageUrl) setFormErrors((p) => ({ ...p, imageUrl: '' }));
                        }}
                        placeholder="Or paste an image URL (https://...)"
                        className={INPUT_CLASS}
                      />
                      {formErrors.imageUrl && (
                        <p className="text-[11px] text-rose-600 flex items-center gap-1">
                          <AlertCircle className="w-3 h-3 shrink-0" />
                          <span>{formErrors.imageUrl}</span>
                        </p>
                      )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-[#172044] mb-1.5">
                          GitHub URL (Optional)
                        </label>
                        <input
                          type="url"
                          value={githubUrl}
                          onChange={(e) => {
                            setGithubUrl(e.target.value);
                            if (formErrors.githubUrl) setFormErrors((p) => ({ ...p, githubUrl: '' }));
                          }}
                          placeholder="https://github.com/..."
                          className={INPUT_CLASS}
                        />
                        {formErrors.githubUrl && (
                          <p className="mt-1 text-[11px] text-rose-600 flex items-center gap-1">
                            <AlertCircle className="w-3 h-3 shrink-0" />
                            <span>{formErrors.githubUrl}</span>
                          </p>
                        )}
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-[#172044] mb-1.5">
                          Live Demo URL (Optional)
                        </label>
                        <input
                          type="url"
                          value={liveUrl}
                          onChange={(e) => {
                            setLiveUrl(e.target.value);
                            if (formErrors.liveUrl) setFormErrors((p) => ({ ...p, liveUrl: '' }));
                          }}
                          placeholder="https://..."
                          className={INPUT_CLASS}
                        />
                        {formErrors.liveUrl && (
                          <p className="mt-1 text-[11px] text-rose-600 flex items-center gap-1">
                            <AlertCircle className="w-3 h-3 shrink-0" />
                            <span>{formErrors.liveUrl}</span>
                          </p>
                        )}
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Sticky Bottom Action Bar */}
              <div className="sticky bottom-0 -mx-5 sm:-mx-6 px-5 sm:px-6 pt-3.5 pb-1 bg-white/95 backdrop-blur-xs border-t border-slate-100 flex items-center justify-between gap-2">
                <div>
                  {formStep > 1 ? (
                    <button
                      type="button"
                      onClick={() => setFormStep((prev) => Math.max(1, prev - 1))}
                      className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" />
                      <span>Back</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setIsModalOpen(false)}
                      className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl cursor-pointer transition-colors"
                    >
                      Cancel
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  {formStep < 3 ? (
                    <button
                      type="button"
                      onClick={handleNextStep}
                      className="px-5 py-2.5 text-xs font-bold text-white bg-gradient-to-r from-[#3048D8] to-indigo-600 hover:from-[#253BB8] hover:to-indigo-700 rounded-xl shadow-sm inline-flex items-center gap-1.5 cursor-pointer transition-all"
                    >
                      <span>Continue</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  ) : (
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="px-5 py-2.5 text-xs font-bold text-white bg-gradient-to-r from-[#3048D8] to-indigo-600 hover:from-[#253BB8] hover:to-indigo-700 disabled:opacity-60 rounded-xl shadow-md shadow-indigo-600/20 inline-flex items-center gap-1.5 cursor-pointer transition-all"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>
                        {isSubmitting
                          ? 'Saving...'
                          : editingItem
                          ? 'Save Changes'
                          : 'Publish Project'}
                      </span>
                    </button>
                  )}
                </div>
              </div>
            </form>
          )}
        </Modal>
      </motion.div>
    </MotionConfig>
  );
};
