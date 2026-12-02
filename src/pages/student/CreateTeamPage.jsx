import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion, MotionConfig } from 'motion/react';
import { useApp } from '../../context/AppContext';
import { ArrowLeft, PlusCircle, Users, Sparkles, AlertCircle, Globe, Lock } from 'lucide-react';

const INPUT_CLASS =
  'w-full text-sm text-slate-900 placeholder:text-slate-400 p-2.5 px-3.5 rounded-xl bg-slate-50/70 border border-slate-200 focus:bg-white focus:outline-none focus:border-[#1463E8] focus:ring-4 focus:ring-blue-500/10 transition-all';

export const CreateTeamPage = () => {
  const { createTeam, currentStudent, students } = useApp();
  const navigate = useNavigate();
  const student = currentStudent || students[0];

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [interestsStr, setInterestsStr] = useState('Website / E-commerce, Mobile Application');
  const [additionalSkillsStr, setAdditionalSkillsStr] = useState('Figma, Node.js');
  const [openPositionsStr, setOpenPositionsStr] = useState('UI/UX Designer, Backend Architect');
  const [visibility, setVisibility] = useState('Public');
  const [errorMessage, setErrorMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');

    if (!name.trim()) {
      setErrorMessage('Please enter a squad name.');
      return;
    }
    if (!description.trim()) {
      setErrorMessage('Please provide a squad mission and description.');
      return;
    }

    setIsSubmitting(true);
    try {
      const projectInterests = interestsStr.split(',').map((s) => s.trim()).filter(Boolean);
      const combinedSkills = additionalSkillsStr.split(',').map((s) => s.trim()).filter(Boolean);
      const openPositions = openPositionsStr.split(',').map((s) => s.trim()).filter(Boolean);

      const newTeam = await createTeam({
        name: name.trim(),
        description: description.trim(),
        projectInterests,
        combinedSkills,
        openPositions,
        visibility,
        avatar: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=150&auto=format&fit=crop&q=80',
      });

      navigate(`/student/teams/${newTeam?.id || newTeam?._id}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const personalSkills = student?.selfReportedSkills || [];

  return (
    <MotionConfig reducedMotion="user">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="max-w-2xl space-y-6"
      >
        {/* Back Link */}
        <div>
          <Link
            to="/student/teams"
            className="text-xs font-semibold text-slate-500 hover:text-[#1463E8] inline-flex items-center gap-1.5 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to My Squads</span>
          </Link>
        </div>

        {/* Header */}
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#1463E8]">
            <Users className="w-3.5 h-3.5" />
            <span>Squad Builder</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
            Form a New Student Squad
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Assemble complementary skills to apply for ambitious client briefs as an organized team.
          </p>
        </div>

        {errorMessage && (
          <div role="alert" className="p-3.5 bg-rose-50 border border-rose-200 rounded-2xl flex items-start gap-2.5 text-xs text-rose-800">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
            <span>{errorMessage}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200/85 shadow-2xs space-y-6">
          {/* Squad Identity */}
          <div className="space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              1. Squad Identity
            </h3>

            <div>
              <label htmlFor="team-name" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Squad Name <span className="text-rose-500">*</span>
              </label>
              <input
                id="team-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Nexus FullStack Collective"
                className={INPUT_CLASS}
              />
            </div>

            <div>
              <label htmlFor="team-desc" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Squad Mission &amp; Description <span className="text-rose-500">*</span>
              </label>
              <textarea
                id="team-desc"
                rows={3}
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="What does your team specialize in? Describe your joint capabilities..."
                className={INPUT_CLASS}
              />
            </div>
          </div>

          {/* Skills & Project Info */}
          <div className="border-t border-slate-100 pt-5 space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              2. Skills &amp; Project Focus
            </h3>

            <div>
              <label htmlFor="team-interests" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Target Project Interests (comma separated)
              </label>
              <input
                id="team-interests"
                type="text"
                value={interestsStr}
                onChange={(e) => setInterestsStr(e.target.value)}
                placeholder="Website / E-commerce, Mobile Application, Data & Dashboards"
                className={INPUT_CLASS}
              />
            </div>

            <div>
              <label htmlFor="team-skills" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Additional Squad Skills (comma separated)
              </label>
              <input
                id="team-skills"
                type="text"
                value={additionalSkillsStr}
                onChange={(e) => setAdditionalSkillsStr(e.target.value)}
                placeholder="Figma, Node.js, PostgreSQL, Docker"
                className={INPUT_CLASS}
              />
              {personalSkills.length > 0 && (
                <div className="flex items-center gap-1.5 flex-wrap mt-2">
                  <span className="text-[11px] text-slate-500">Auto-included from your profile:</span>
                  {personalSkills.slice(0, 4).map((sk) => (
                    <span
                      key={sk}
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-blue-50 text-[#1463E8] text-[10px] font-semibold border border-blue-100"
                    >
                      <Sparkles className="w-2.5 h-2.5" />
                      {sk}
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div>
              <label htmlFor="team-positions" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Open Positions to Recruit (comma separated)
              </label>
              <input
                id="team-positions"
                type="text"
                value={openPositionsStr}
                onChange={(e) => setOpenPositionsStr(e.target.value)}
                placeholder="UI Designer, Content Writer, Video Specialist"
                className={INPUT_CLASS}
              />
            </div>
          </div>

          {/* Visibility */}
          <div className="border-t border-slate-100 pt-5 space-y-2.5">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">
              3. Squad Visibility
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setVisibility('Public')}
                className={`p-3.5 rounded-xl border text-left cursor-pointer transition-all flex items-start gap-2.5 ${
                  visibility === 'Public'
                    ? 'border-[#1463E8] bg-blue-50/60 text-slate-900 ring-2 ring-blue-500/10'
                    : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                <Globe className={`w-4 h-4 mt-0.5 shrink-0 ${visibility === 'Public' ? 'text-[#1463E8]' : 'text-slate-400'}`} />
                <div>
                  <div className="font-bold text-xs">Public Squad</div>
                  <div className="text-[11px] text-slate-500 mt-0.5">Students can discover and request to join.</div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setVisibility('Private')}
                className={`p-3.5 rounded-xl border text-left cursor-pointer transition-all flex items-start gap-2.5 ${
                  visibility === 'Private'
                    ? 'border-[#1463E8] bg-blue-50/60 text-slate-900 ring-2 ring-blue-500/10'
                    : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                <Lock className={`w-4 h-4 mt-0.5 shrink-0 ${visibility === 'Private' ? 'text-[#1463E8]' : 'text-slate-400'}`} />
                <div>
                  <div className="font-bold text-xs">Private Squad</div>
                  <div className="text-[11px] text-slate-500 mt-0.5">Invite-only membership.</div>
                </div>
              </button>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
            <Link
              to="/student/teams"
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900 rounded-full hover:bg-slate-100 transition-colors"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-6 py-2.5 bg-gradient-to-r from-[#1463E8] to-indigo-600 hover:from-blue-600 hover:to-indigo-500 disabled:opacity-60 text-white text-xs font-semibold rounded-full shadow-md shadow-blue-600/20 cursor-pointer flex items-center gap-2 transition-all"
            >
              <PlusCircle className="w-4 h-4" />
              <span>{isSubmitting ? 'Launching...' : 'Launch Squad'}</span>
            </button>
          </div>
        </form>
      </motion.div>
    </MotionConfig>
  );
};
