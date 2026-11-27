import React, { useState } from "react";
import { GoogleLogin } from "@react-oauth/google";
import { LogOut, X } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";

const GoogleIcon = () => (
  <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
    <path
      fill="#EA4335"
      d="M12 5c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 1.09 14.97 0 12 0 7.31 0 3.26 2.69 1.29 6.61l3.66 2.84C5.82 6.86 8.66 5 12 5z"
    />
    <path
      fill="#4285F4"
      d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58l3.71 2.88c2.17-2 3.71-4.94 3.71-8.7z"
    />
    <path
      fill="#FBBC05"
      d="M4.95 14.55c-.22-.66-.35-1.36-.35-2.05s.13-1.39.35-2.05L1.29 7.61C.47 9.24 0 11.07 0 13s.47 3.76 1.29 5.39l3.66-2.84z"
    />
    <path
      fill="#34A853"
      d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.71-2.88c-1.08.72-2.45 1.16-4.22 1.16-3.34 0-6.18-2.25-7.19-5.28l-3.66 2.84C3.11 21.31 7.21 24 12 24z"
    />
  </svg>
);

const GoogleAuthButton = ({ compact = false, dark = false }) => {
  const { user, hasGoogleClientId, loginWithCredential, logout } = useAuth();
  const { t } = useLanguage();
  const [showSetupModal, setShowSetupModal] = useState(false);

  if (user) {
    return (
      <div
        className={`flex items-center gap-2 rounded-full pl-1.5 pr-3 py-1 border ${
          dark
            ? "bg-zinc-800 border-zinc-700 text-zinc-100"
            : "bg-slate-50 border-slate-200 text-slate-800"
        }`}
      >
        {user.picture ? (
          <img
            src={user.picture}
            alt={user.name}
            className="w-7 h-7 rounded-full object-cover"
            referrerPolicy="no-referrer"
          />
        ) : (
          <div className="w-7 h-7 rounded-full bg-blue-600 text-white flex items-center justify-center text-xs font-semibold">
            {user.name.charAt(0).toUpperCase()}
          </div>
        )}
        {!compact && (
          <span className="text-sm font-medium max-w-[110px] sm:max-w-[140px] truncate hidden sm:inline">
            {user.name}
          </span>
        )}
        <button
          type="button"
          onClick={logout}
          title={t.auth.signOut}
          className={`p-1 rounded-full transition ${
            dark
              ? "text-zinc-400 hover:text-red-400"
              : "text-slate-400 hover:text-red-600"
          }`}
        >
          <LogOut className="w-4 h-4" />
        </button>
      </div>
    );
  }

  if (hasGoogleClientId) {
    return (
      <div className="flex items-center">
        <GoogleLogin
          onSuccess={(res) => {
            if (res.credential) loginWithCredential(res.credential);
          }}
          onError={() => console.error("Google Sign-In failed")}
          theme={dark ? "filled_black" : "outline"}
          shape="pill"
          size={compact ? "medium" : "large"}
          text="signin_with"
        />
      </div>
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setShowSetupModal(true)}
        className={`flex items-center gap-2 font-medium text-sm px-4 py-2 rounded-full border transition ${
          dark
            ? "bg-zinc-800 hover:bg-zinc-700 text-white border-zinc-700"
            : "bg-white hover:bg-slate-50 text-slate-700 border-slate-300"
        }`}
      >
        <GoogleIcon />
        <span>{t.auth.signInGoogle}</span>
      </button>

      {showSetupModal && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-md w-full p-6 shadow-xl text-left">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-base font-semibold text-slate-900">
                {t.auth.oauthTitle}
              </h3>
              <button
                type="button"
                onClick={() => setShowSetupModal(false)}
                className="text-slate-400 hover:text-slate-700 p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-sm text-slate-600 leading-relaxed mb-4">
              {t.auth.oauthDescPrefix}{" "}
              <code className="bg-slate-100 px-1.5 py-0.5 rounded text-slate-800">
                REACT_APP_GOOGLE_CLIENT_ID
              </code>{" "}
              {t.auth.oauthDescMiddle}{" "}
              <code className="bg-slate-100 px-1.5 py-0.5 rounded">.env</code>{" "}
              {t.auth.oauthDescSuffix}
            </p>
            <button
              type="button"
              onClick={() => setShowSetupModal(false)}
              className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-medium text-sm transition"
            >
              {t.auth.close}
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export default GoogleAuthButton;
