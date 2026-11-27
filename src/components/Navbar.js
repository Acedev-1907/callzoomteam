import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Logo from "./Logo";
import GoogleAuthButton from "./GoogleAuthButton";

const Navbar = () => {
  const [timeStr, setTimeStr] = useState("");

  useEffect(() => {
    const update = () => {
      const now = new Date();
      const time = now.toLocaleTimeString("vi-VN", {
        hour: "2-digit",
        minute: "2-digit",
      });
      const date = now.toLocaleDateString("vi-VN", {
        weekday: "short",
        day: "2-digit",
        month: "2-digit",
      });
      setTimeStr(`${time} • ${date}`);
    };
    update();
    const timer = setInterval(update, 30000);
    return () => clearInterval(timer);
  }, []);

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-slate-200">
      <div className="max-w-7xl mx-auto h-16 px-4 sm:px-6 flex items-center justify-between">
        <Link to="/" className="hover:opacity-90 transition">
          <Logo />
        </Link>

        <div className="flex items-center gap-5">
          {timeStr && (
            <span className="hidden md:inline text-sm text-slate-500 font-normal">
              {timeStr}
            </span>
          )}
          <GoogleAuthButton />
        </div>
      </div>
    </header>
  );
};

export default Navbar;
