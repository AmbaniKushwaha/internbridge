import React from 'react';
import { Link } from 'react-router-dom';

export const StudentFooter = () => {
  return (
    <footer className="mt-auto shrink-0 bg-[#172044] text-slate-300 border-t border-white/10 px-4 sm:px-6 lg:px-7 py-5">
      <div className="max-w-[1440px] mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-3">
        <p className="text-xs text-blue-100/80">
          Connect. Collaborate. Build real-world experience.
        </p>

        <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-5 text-xs">
          <nav className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
            <Link to="/how-it-works" className="text-slate-300 hover:text-white transition-colors">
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
          <div className="text-slate-400">
            Copyright &copy; 2026 InternBridge.
          </div>
        </div>
      </div>
    </footer>
  );
};
