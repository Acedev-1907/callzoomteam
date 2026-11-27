import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Logo from "./Logo";
import GoogleAuthButton from "./GoogleAuthButton";
import LanguageToggle from "./LanguageToggle";
import { useLanguage } from "../context/LanguageContext";

const Navbar = () => {
  const [timeStr, setTimeStr] = useState("");
  const { t } = useLanguage();

  useEffect(() => {
    const update = () => {
      const now = new Date();
      const time = now.toLocaleTimeString(t.locale, {
        hour: "2-digit",
        minute: "2-digit",
      });
      const date = now.toLocaleDateString(t.locale, {
        weekday: "short",
        day: "2-digit",
        month: "2-digit",
      });
      setTimeStr(`${time} • ${date}`);
    };
    update();
    const timer = setInterval(update, 30000);
    return () => clearInterval(timer);
  }, [t.locale]);

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-slate-200">
      <div className="max-w-7xl mx-auto h-16 px-4 sm:px-6 flex items-center justify-between gap-4">
        <div className="flex items-center gap-8">
          <Link to="/" className="hover:opacity-90 transition shrink-0">
            <Logo />
          </Link>

          <nav className="hidden lg:flex items-center gap-6 text-sm font-medium text-slate-600">
            <a href="#features" className="hover:text-slate-900 transition">
              {t.home.navFeatures}
            </a>
            <a href="#how-it-works" className="hover:text-slate-900 transition">
              {t.home.navHowItWorks}
            </a>
            <a href="#faq" className="hover:text-slate-900 transition">
              {t.home.navFaq}
            </a>
          </nav>
        </div>

        <div className="flex items-center gap-2.5 sm:gap-4">
          {timeStr && (
            <span className="hidden md:inline text-sm text-slate-500 font-normal">
              {timeStr}
            </span>
          )}
          <LanguageToggle />
          <GoogleAuthButton />
        </div>
      </div>
    </header>
  );
};

export default Navbar;
