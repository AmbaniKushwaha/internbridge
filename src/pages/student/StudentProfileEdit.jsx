import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, MotionConfig } from 'motion/react';
import { useApp } from '../../context/AppContext';
import { Save, ExternalLink, Github, Linkedin, Globe } from 'lucide-react';
import { AvatarUpload } from '../../components/ui/AvatarUpload';
import { CoverUpload } from '../../components/ui/CoverUpload';

const INPUT_CLASS =
  'w-full text-sm text-slate-900 placeholder:text-slate-400 p-2.5 px-3.5 rounded-xl bg-slate-50/70 border border-slate-200 focus:bg-white focus:outline-none focus:border-[#1463E8] focus:ring-4 focus:ring-blue-500/10 transition-all';

export const StudentProfileEdit = () => {
  const { currentStudent, updateStudentProfile, students } = useApp();
  const student = currentStudent || students[0];

  const [name, setName] = useState(student?.name || '');
  const [avatar, setAvatar] = useState(student?.avatar || '');
  const [coverImage, setCoverImage] = useState(student?.coverImage || '');
  const [college, setCollege] = useState(student?.college || '');
  const [course, setCourse] = useState(student?.course || '');
  const [graduationYear, setGraduationYear] = useState(student?.graduationYear || 2026);
  const [bio, setBio] = useState(student?.bio || '');
  const [skillsStr, setSkillsStr] = useState((student?.selfReportedSkills || []).join(', '));
  const [interestsStr, setInterestsStr] = useState((student?.interests || []).join(', '));
  const [availability, setAvailability] = useState(student?.availability || '15-25 hrs/week');
  const [preferredArrangement, setPreferredArrangement] = useState(student?.preferredArrangement || 'Remote');
  const [experienceLevel, setExperienceLevel] = useState(student?.experienceLevel || 'Intermediate');
  const [githubUrl, setGithubUrl] = useState(student?.githubUrl || '');
  const [linkedinUrl, setLinkedinUrl] = useState(student?.linkedinUrl || '');
  const [websiteUrl, setWebsiteUrl] = useState(student?.websiteUrl || '');

  useEffect(() => {
    if (student) {
      setName(student.name || '');
      setAvatar(student.avatar || '');
      setCoverImage(student.coverImage || '');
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
  }, [student]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const skills = skillsStr.split(',').map((s) => s.trim()).filter(Boolean);
    const interests = interestsStr.split(',').map((s) => s.trim()).filter(Boolean);

    updateStudentProfile({
      name,
      avatar,
      coverImage,
      college,
      course,
      graduationYear: Number(graduationYear),
      bio,
      selfReportedSkills: skills,
      interests,
      availability,
      preferredArrangement,
      experienceLevel,
      githubUrl,
      linkedinUrl,
      websiteUrl,
    });
  };

  return (
    <MotionConfig reducedMotion="user">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="max-w-3xl space-y-6"
      >
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
              Edit Profile
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
              Update your profile photo, skills, and academic credentials for project matching.
            </p>
          </div>

          {student && (
            <Link
              to={`/students/${student.id}`}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#1463E8] bg-blue-50 hover:bg-blue-100 rounded-full border border-blue-200/80 transition-colors self-start sm:self-auto"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>View Public Profile</span>
            </Link>
          )}
        </div>

        <form onSubmit={handleSubmit} className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200/85 shadow-2xs space-y-7">
          {/* Cover & Profile Picture Upload */}
          <CoverUpload
            currentCover={coverImage}
            onCoverChange={(newUrl) => setCoverImage(newUrl)}
            label="Cover / Banner Photo"
            helperText="Displayed behind your profile photo. JPG, PNG, WEBP, or GIF up to 5MB."
          />

          <AvatarUpload
            currentAvatar={avatar}
            name={name || 'Student'}
            onAvatarChange={(newUrl) => setAvatar(newUrl)}
            label="Profile Picture"
            helperText="Upload your avatar or headshot. JPG, PNG, WEBP, or GIF up to 5MB."
            role="student"
          />

          {/* Personal & Education Info */}
          <div className="border-t border-slate-100 pt-6 space-y-4">
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Personal &amp; Education Details
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Full Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Rohan Verma"
                  className={INPUT_CLASS}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">College / University</label>
                <input
                  type="text"
                  required
                  value={college}
                  onChange={(e) => setCollege(e.target.value)}
                  placeholder="e.g. Bangalore Institute of Technology"
                  className={INPUT_CLASS}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Degree / Course</label>
                <input
                  type="text"
                  required
                  value={course}
                  onChange={(e) => setCourse(e.target.value)}
                  placeholder="e.g. B.Tech Computer Science & Engg"
                  className={INPUT_CLASS}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Graduation Year</label>
                <input
                  type="number"
                  required
                  min="2020"
                  max="2032"
                  value={graduationYear}
                  onChange={(e) => setGraduationYear(Number(e.target.value))}
                  className={INPUT_CLASS}
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Short Bio</label>
              <textarea
                rows={3}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                className={INPUT_CLASS}
                placeholder="Tell businesses about your engineering strengths and what projects excite you..."
              />
            </div>
          </div>

          {/* Skills & Experience */}
          <div className="border-t border-slate-100 pt-6 space-y-4">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                Skills &amp; Preferences
              </h3>
              <span className="text-[11px] text-slate-400">Self-reported</span>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Self-Reported Skills (comma separated)
              </label>
              <input
                type="text"
                value={skillsStr}
                onChange={(e) => setSkillsStr(e.target.value)}
                placeholder="React, TypeScript, Tailwind CSS, Python, Node.js"
                className={INPUT_CLASS}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Interests &amp; Focus Areas (comma separated)
              </label>
              <input
                type="text"
                value={interestsStr}
                onChange={(e) => setInterestsStr(e.target.value)}
                placeholder="Web Development, UI/UX Design, E-commerce, AI"
                className={INPUT_CLASS}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Weekly Availability</label>
                <select
                  value={availability}
                  onChange={(e) => setAvailability(e.target.value)}
                  className={INPUT_CLASS}
                >
                  <option value="10-15 hrs/week">10-15 hrs/week</option>
                  <option value="15-25 hrs/week">15-25 hrs/week</option>
                  <option value="Full-time / Summer">Full-time / Summer</option>
                  <option value="Flexible">Flexible</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Work Arrangement</label>
                <select
                  value={preferredArrangement}
                  onChange={(e) => setPreferredArrangement(e.target.value)}
                  className={INPUT_CLASS}
                >
                  <option value="Remote">Remote</option>
                  <option value="Hybrid">Hybrid</option>
                  <option value="In-Person">In-Person</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Experience Level</label>
                <select
                  value={experienceLevel}
                  onChange={(e) => setExperienceLevel(e.target.value)}
                  className={INPUT_CLASS}
                >
                  <option value="Beginner">Beginner</option>
                  <option value="Intermediate">Intermediate</option>
                  <option value="Advanced">Advanced</option>
                </select>
              </div>
            </div>
          </div>

          {/* Social & Portfolio Links */}
          <div className="border-t border-slate-100 pt-6 space-y-4">
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Social &amp; Portfolio Links (Optional)
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">GitHub Profile</label>
                <div className="relative">
                  <Github className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="url"
                    value={githubUrl}
                    onChange={(e) => setGithubUrl(e.target.value)}
                    placeholder="https://github.com/username"
                    className={`${INPUT_CLASS} pl-10`}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">LinkedIn Profile</label>
                <div className="relative">
                  <Linkedin className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="url"
                    value={linkedinUrl}
                    onChange={(e) => setLinkedinUrl(e.target.value)}
                    placeholder="https://linkedin.com/in/username"
                    className={`${INPUT_CLASS} pl-10`}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Personal Website</label>
                <div className="relative">
                  <Globe className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="url"
                    value={websiteUrl}
                    onChange={(e) => setWebsiteUrl(e.target.value)}
                    placeholder="https://yourportfolio.dev"
                    className={`${INPUT_CLASS} pl-10`}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Form Actions */}
          <div className="pt-5 border-t border-slate-100 flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-3">
            <Link
              to="/student/dashboard"
              className="px-5 py-2.5 text-center text-xs font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-full transition-colors"
            >
              Cancel
            </Link>

            <button
              type="submit"
              className="px-6 py-2.5 bg-gradient-to-r from-[#1463E8] to-indigo-600 hover:from-blue-600 hover:to-indigo-500 text-white text-xs font-semibold rounded-full flex items-center justify-center gap-2 shadow-md shadow-blue-600/20 cursor-pointer transition-all"
            >
              <Save className="w-4 h-4" />
              <span>Save Changes</span>
            </button>
          </div>
        </form>
      </motion.div>
    </MotionConfig>
  );
};
