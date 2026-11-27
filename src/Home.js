import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Keyboard,
  Lock,
  MessageSquare,
  MonitorUp,
  Video,
} from "lucide-react";
import Navbar from "./components/Navbar";
import { useAuth } from "./context/AuthContext";
import confImg from "./assets/conf.jpg";

const generateRoomCode = () => {
  const part = (len) =>
    Math.random()
      .toString(36)
      .substring(2, 2 + len);
  return `${part(3)}-${part(4)}-${part(3)}`;
};

const TYPING_PHRASES = [
  "an toàn, miễn phí cho đội nhóm",
  "sắc nét, không giới hạn thời gian",
  "kết nối tức thì chỉ với một đường dẫn",
];

const Home = () => {
  const [roomInput, setRoomInput] = useState("");
  const [phraseIndex, setPhraseIndex] = useState(0);
  const [typedText, setTypedText] = useState(TYPING_PHRASES[0]);
  const [isDeleting, setIsDeleting] = useState(false);
  const navigate = useNavigate();
  const { user } = useAuth();

  useEffect(() => {
    const current = TYPING_PHRASES[phraseIndex];
    let timeout;

    if (!isDeleting && typedText === current) {
      timeout = setTimeout(() => setIsDeleting(true), 2200);
    } else if (isDeleting && typedText === "") {
      setIsDeleting(false);
      setPhraseIndex((prev) => (prev + 1) % TYPING_PHRASES.length);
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
  }, [typedText, isDeleting, phraseIndex]);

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

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-12 lg:py-20 grid lg:grid-cols-12 gap-8 sm:gap-12 lg:gap-16 items-center">
        {/* Left Column */}
        <div className="lg:col-span-6 space-y-5 sm:space-y-6">
          <h1 className="text-[28px] sm:text-4xl lg:text-[42px] font-semibold tracking-normal text-slate-900 leading-[1.45] sm:leading-[1.45] lg:leading-[1.45] min-h-[122px] sm:min-h-[108px] lg:min-h-[126px]">
            Cuộc họp video{" "}
            <span className="text-blue-600">{typedText}</span>
            <span
              aria-hidden="true"
              className="inline-block w-[2.5px] h-[0.9em] bg-blue-600 align-middle ml-1 animate-cursor-blink"
            />
          </h1>

          <p className="text-[15px] sm:text-base lg:text-lg text-slate-600 leading-[1.75] max-w-xl">
            Tạo phòng họp trực tuyến tức thì, chia sẻ màn hình và trao đổi nhanh
            qua kết nối ngang hàng P2P không giới hạn thời gian.
          </p>

          {/* Action Bar */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
            <button
              type="button"
              onClick={handleCreateMeeting}
              className="inline-flex items-center justify-center gap-2 px-5 py-3.5 sm:py-3 rounded-xl sm:rounded-lg bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white font-semibold text-sm transition shrink-0"
            >
              <Video className="w-4 h-4" />
              <span>Cuộc họp mới</span>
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
                  placeholder="Nhập mã phòng hoặc link"
                  className="w-full pl-10 pr-3.5 py-3.5 sm:py-3 rounded-xl sm:rounded-lg bg-white border border-slate-300 text-sm text-slate-900 placeholder-slate-400 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 transition"
                />
              </div>
              <button
                type="submit"
                disabled={!roomInput.trim()}
                className="px-4 py-3.5 sm:py-3 rounded-xl sm:rounded-lg text-sm font-semibold text-blue-600 bg-blue-50 sm:bg-transparent hover:bg-blue-50 disabled:text-slate-300 disabled:bg-slate-50 sm:disabled:bg-transparent transition shrink-0"
              >
                Tham gia
              </button>
            </form>
          </div>

          {user && (
            <p className="text-xs text-slate-500">
              Đang đăng nhập với{" "}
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
                  Kết nối P2P
                </div>
                <div className="text-xs text-slate-500 mt-0.5">
                  Không giới hạn phút
                </div>
              </div>
            </div>
            <div className="flex items-center sm:items-start gap-3 sm:gap-2.5">
              <div className="w-8 h-8 sm:w-auto sm:h-auto rounded-lg bg-blue-50 sm:bg-transparent flex items-center justify-center shrink-0">
                <MonitorUp className="w-4 h-4 text-blue-600 sm:mt-0.5" />
              </div>
              <div>
                <div className="text-xs font-semibold text-slate-800">
                  Chia sẻ màn hình
                </div>
                <div className="text-xs text-slate-500 mt-0.5">
                  Trình chiếu rõ nét
                </div>
              </div>
            </div>
            <div className="flex items-center sm:items-start gap-3 sm:gap-2.5">
              <div className="w-8 h-8 sm:w-auto sm:h-auto rounded-lg bg-blue-50 sm:bg-transparent flex items-center justify-center shrink-0">
                <MessageSquare className="w-4 h-4 text-blue-600 sm:mt-0.5" />
              </div>
              <div>
                <div className="text-xs font-semibold text-slate-800">
                  Chat trực tiếp
                </div>
                <div className="text-xs text-slate-500 mt-0.5">
                  Gửi link & ghi chú
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column */}
        <div className="lg:col-span-6">
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-2 sm:p-3 shadow-sm">
            <div className="rounded-xl overflow-hidden aspect-[4/3] bg-slate-200 relative">
              <img
                src={confImg}
                alt="Họp trực tuyến AloTeam"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-x-0 bottom-0 bg-slate-900/75 backdrop-blur-sm px-3.5 sm:px-4 py-2.5 sm:py-3 flex items-center justify-between text-white gap-2">
                <div className="text-xs sm:text-sm font-medium truncate">
                  Sẵn sàng kết nối chỉ với một đường dẫn
                </div>
                <span className="text-[11px] bg-blue-600 px-2.5 py-1 rounded-md font-medium shrink-0">
                  HD WebRTC
                </span>
              </div>
            </div>
          </div>
        </div>
      </main>

      <footer className="border-t border-slate-200 py-4 sm:py-5 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-1.5 text-xs text-slate-500 text-center sm:text-left">
          <span>© {new Date().getFullYear()} AloTeam — aloteam.cosmictech.top</span>
          <span>Họp nhóm trực tuyến trên trình duyệt, không cần cài đặt</span>
        </div>
      </footer>
    </div>
  );
};

export default Home;
