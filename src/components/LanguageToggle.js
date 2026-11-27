import React from "react";
import { Globe } from "lucide-react";
import { useLanguage } from "../context/LanguageContext";

const LanguageToggle = ({ dark = false }) => {
  const { lang, toggleLang } = useLanguage();

  return (
    <button
      type="button"
      onClick={toggleLang}
      title={lang === "vi" ? "Switch to English" : "Chuyển sang Tiếng Việt"}
      className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-xs font-medium border transition ${
        dark
          ? "bg-zinc-800 hover:bg-zinc-700 border-zinc-700 text-zinc-200"
          : "bg-white hover:bg-slate-50 border-slate-200 text-slate-700"
      }`}
    >
      <Globe className="w-3.5 h-3.5 text-blue-600" />
      <span>{lang === "vi" ? "VI" : "EN"}</span>
    </button>
  );
};

export default LanguageToggle;
