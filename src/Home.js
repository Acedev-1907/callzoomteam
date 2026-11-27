import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ChevronDown,
  Clock,
  Globe,
  Keyboard,
  Lock,
  MessageSquare,
  MonitorUp,
  ShieldCheck,
  UserCheck,
  Video,
} from "lucide-react";
import Navbar from "./components/Navbar";
import { useAuth } from "./context/AuthContext";
import { useLanguage } from "./context/LanguageContext";
import confImg from "./assets/conf.jpg";

const generateRoomCode = () => {
  const part = (len) =>
    Math.random()
      .toString(36)
      .substring(2, 2 + len);
  return `${part(3)}-${part(4)}-${part(3)}`;
};

const FEATURE_ICONS = [
  Clock,
  ShieldCheck,
  MonitorUp,
  MessageSquare,
  Globe,
  UserCheck,
];

const Home = () => {
  const [roomInput, setRoomInput] = useState("");
  const [phraseIndex, setPhraseIndex] = useState(0);
  const [openFaq, setOpenFaq] = useState(0);
  const { lang, t } = useLanguage();
  const phrases = t.home.typingPhrases;
  const [typedText, setTypedText] = useState(phrases[0]);
  const [isDeleting, setIsDeleting] = useState(false);
  const navigate = useNavigate();
  const { user } = useAuth();

  useEffect(() => {
    setPhraseIndex(0);
    setTypedText(t.home.typingPhrases[0]);
    setIsDeleting(false);
  }, [lang, t.home.typingPhrases]);

  useEffect(() => {
    const current = phrases[phraseIndex % phrases.length];
    let timeout;

    if (!isDeleting && typedText === current) {
      timeout = setTimeout(() => setIsDeleting(true), 2200);
    } else if (isDeleting && typedText === "") {
      setIsDeleting(false);
      setPhraseIndex((prev) => (prev + 1) % phrases.length);
    } else {
      const speed = isDeleting ? 28 : 52;
      timeout = setTimeout(() => {
        setTypedText((prev) =>
          isDeleting
            ? current.slice(0, prev.length - 1)
            : current.slice(0, prev.length + 1)
        );
      }, speed);
    }

    return () => clearTimeout(timeout);
  }, [typedText, isDeleting, phraseIndex, phrases]);

  const handleCreateMeeting = () => {
    const code = generateRoomCode();
    navigate(`/room/${code}`);
  };

  const handleJoinMeeting = (e) => {
    e.preventDefault();
    const raw = roomInput.trim();
    if (!raw) return;
    const match = raw.match(/\/room\/([^/?#]+)/i);
    const code = match ? match[1] : raw.replace(/\s+/g, "-");
    navigate(`/room/${encodeURIComponent(code)}`);
  };

  return (
    <div className="min-h-screen bg-white text-slate-900 flex flex-col">
      <Navbar />

      {/* Hero Section */}
      <section className="max-w-7xl w-full mx-auto px-4 sm:px-6 py-10 sm:py-16 lg:py-20 grid lg:grid-cols-12 gap-8 sm:gap-12 lg:gap-16 items-center">
        <div className="lg:col-span-6 space-y-5 sm:space-y-6">
          <h1 className="text-[28px] sm:text-4xl lg:text-[42px] font-semibold tracking-normal text-slate-900 leading-[1.45] sm:leading-[1.45] lg:leading-[1.45] min-h-[122px] sm:min-h-[108px] lg:min-h-[126px]">
            {t.home.heroPrefix}{" "}
            <span className="text-blue-600">{typedText}</span>
            <span
              aria-hidden="true"
              className="inline-block w-[2.5px] h-[0.9em] bg-blue-600 align-middle ml-1 animate-cursor-blink"
            />
          </h1>

          <p className="text-[15px] sm:text-base lg:text-lg text-slate-600 leading-[1.75] max-w-xl">
            {t.home.subtitle}
          </p>

          {/* Action Bar */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
            <button
              type="button"
              onClick={handleCreateMeeting}
              className="inline-flex items-center justify-center gap-2 px-5 py-3.5 sm:py-3 rounded-xl sm:rounded-lg bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white font-semibold text-sm transition shrink-0"
            >
              <Video className="w-4 h-4" />
              <span>{t.home.newMeeting}</span>
            </button>

            <form
              onSubmit={handleJoinMeeting}
              className="flex items-center gap-2 flex-1 sm:max-w-sm"
            >
              <div className="relative flex-1">
                <Keyboard className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={roomInput}
                  onChange={(e) => setRoomInput(e.target.value)}
                  placeholder={t.home.inputPlaceholder}
                  className="w-full pl-10 pr-3.5 py-3.5 sm:py-3 rounded-xl sm:rounded-lg bg-white border border-slate-300 text-sm text-slate-900 placeholder-slate-400 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 transition"
                />
              </div>
              <button
                type="submit"
                disabled={!roomInput.trim()}
                className="px-4 py-3.5 sm:py-3 rounded-xl sm:rounded-lg text-sm font-semibold text-blue-600 bg-blue-50 sm:bg-transparent hover:bg-blue-50 disabled:text-slate-300 disabled:bg-slate-50 sm:disabled:bg-transparent transition shrink-0"
              >
                {t.home.join}
              </button>
            </form>
          </div>

          {user && (
            <p className="text-xs text-slate-500">
              {t.home.signedInAs}{" "}
              <span className="font-medium text-slate-700">{user.email}</span>
            </p>
          )}

          <div className="border-t border-slate-200 pt-5 sm:pt-6 grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-lg">
            <div className="flex items-center sm:items-start gap-3 sm:gap-2.5">
              <div className="w-8 h-8 sm:w-auto sm:h-auto rounded-lg bg-blue-50 sm:bg-transparent flex items-center justify-center shrink-0">
                <Lock className="w-4 h-4 text-blue-600 sm:mt-0.5" />
              </div>
              <div>
                <div className="text-xs font-semibold text-slate-800">
                  {t.home.feat1Title}
                </div>
                <div className="text-xs text-slate-500 mt-0.5">
                  {t.home.feat1Desc}
                </div>
              </div>
            </div>
            <div className="flex items-center sm:items-start gap-3 sm:gap-2.5">
              <div className="w-8 h-8 sm:w-auto sm:h-auto rounded-lg bg-blue-50 sm:bg-transparent flex items-center justify-center shrink-0">
                <MonitorUp className="w-4 h-4 text-blue-600 sm:mt-0.5" />
              </div>
              <div>
                <div className="text-xs font-semibold text-slate-800">
                  {t.home.feat2Title}
                </div>
                <div className="text-xs text-slate-500 mt-0.5">
                  {t.home.feat2Desc}
                </div>
              </div>
            </div>
            <div className="flex items-center sm:items-start gap-3 sm:gap-2.5">
              <div className="w-8 h-8 sm:w-auto sm:h-auto rounded-lg bg-blue-50 sm:bg-transparent flex items-center justify-center shrink-0">
                <MessageSquare className="w-4 h-4 text-blue-600 sm:mt-0.5" />
              </div>
              <div>
                <div className="text-xs font-semibold text-slate-800">
                  {t.home.feat3Title}
                </div>
                <div className="text-xs text-slate-500 mt-0.5">
                  {t.home.feat3Desc}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-2 sm:p-3 shadow-sm">
            <div className="rounded-xl overflow-hidden aspect-[4/3] bg-slate-200 relative">
              <img
                src={confImg}
                alt="AloTeam"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-x-0 bottom-0 bg-slate-900/75 backdrop-blur-sm px-3.5 sm:px-4 py-2.5 sm:py-3 flex items-center justify-between text-white gap-2">
                <div className="text-xs sm:text-sm font-medium truncate">
                  {t.home.previewCaption}
                </div>
                <span className="text-[11px] bg-blue-600 px-2.5 py-1 rounded-md font-medium shrink-0">
                  HD WebRTC
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section
        id="features"
        className="bg-slate-50 border-t border-slate-200 py-14 sm:py-20"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="max-w-2xl mb-10 sm:mb-12">
            <div className="text-xs font-semibold uppercase tracking-wider text-blue-600 mb-2">
              {t.home.featuresEyebrow}
            </div>
            <h2 className="text-2xl sm:text-3xl font-semibold text-slate-900 leading-[1.35]">
              {t.home.featuresTitle}
            </h2>
            <p className="text-sm sm:text-base text-slate-600 mt-3 leading-[1.7]">
              {t.home.featuresSubtitle}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
            {t.home.featuresList.map((item, idx) => {
              const Icon = FEATURE_ICONS[idx] || Video;
              return (
                <div
                  key={item.title}
                  className="bg-white border border-slate-200 rounded-2xl p-6 hover:border-slate-300 transition"
                >
                  <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center mb-4">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="text-base font-semibold text-slate-900 mb-2">
                    {item.title}
                  </h3>
                  <p className="text-sm text-slate-600 leading-[1.65]">
                    {item.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section
        id="how-it-works"
        className="bg-white border-t border-slate-200 py-14 sm:py-20"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="max-w-2xl mb-10 sm:mb-12">
            <div className="text-xs font-semibold uppercase tracking-wider text-blue-600 mb-2">
              {t.home.stepsEyebrow}
            </div>
            <h2 className="text-2xl sm:text-3xl font-semibold text-slate-900 leading-[1.35]">
              {t.home.stepsTitle}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {t.home.stepsList.map((s) => (
              <div
                key={s.step}
                className="border border-slate-200 rounded-2xl p-6 bg-slate-50/50"
              >
                <div className="text-xs font-bold font-mono text-blue-600 bg-blue-50 inline-block px-2.5 py-1 rounded-md mb-4">
                  {s.step}
                </div>
                <h3 className="text-base font-semibold text-slate-900 mb-2">
                  {s.title}
                </h3>
                <p className="text-sm text-slate-600 leading-[1.65]">
                  {s.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section
        id="faq"
        className="bg-slate-50 border-t border-slate-200 py-14 sm:py-20"
      >
        <div className="max-w-3xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-10">
            <div className="text-xs font-semibold uppercase tracking-wider text-blue-600 mb-2">
              {t.home.faqEyebrow}
            </div>
            <h2 className="text-2xl sm:text-3xl font-semibold text-slate-900 leading-[1.35]">
              {t.home.faqTitle}
            </h2>
          </div>

          <div className="space-y-3">
            {t.home.faqList.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={item.q}
                  className="bg-white border border-slate-200 rounded-xl overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                    className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 hover:bg-slate-50 transition"
                  >
                    <span className="text-sm sm:text-base font-semibold text-slate-900">
                      {item.q}
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 text-slate-500 shrink-0 transition-transform ${
                        isOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-4 text-sm text-slate-600 leading-[1.7] border-t border-slate-100 pt-3">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="bg-white border-t border-slate-200 py-12 sm:py-16">
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <div className="rounded-2xl bg-slate-900 text-white p-8 sm:p-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div>
              <h2 className="text-xl sm:text-2xl font-semibold leading-[1.35]">
                {t.home.ctaTitle}
              </h2>
              <p className="text-sm text-slate-300 mt-2 leading-relaxed">
                {t.home.ctaSubtitle}
              </p>
            </div>
            <button
              type="button"
              onClick={handleCreateMeeting}
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm transition shrink-0 w-full md:w-auto"
            >
              <Video className="w-4 h-4" />
              <span>{t.home.ctaButton}</span>
            </button>
          </div>
        </div>
      </section>

      <footer className="border-t border-slate-200 py-5 px-4 sm:px-6 bg-white">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-1.5 text-xs text-slate-500 text-center sm:text-left">
          <span>© {new Date().getFullYear()} AloTeam — aloteam.cosmictech.top</span>
          <span>{t.home.footerRight}</span>
        </div>
      </footer>
    </div>
  );
};

export default Home;
