import React, { createContext, useContext, useState } from "react";

const LanguageContext = createContext(null);
const STORAGE_KEY = "aloteam_lang";

export const translations = {
  vi: {
    locale: "vi-VN",
    auth: {
      signInGoogle: "Đăng nhập Google",
      signOut: "Đăng xuất",
      oauthTitle: "Cấu hình Google OAuth",
      oauthDescPrefix: "Thêm",
      oauthDescMiddle: "vào",
      oauthDescSuffix: "và build lại frontend.",
      close: "Đóng",
    },
    home: {
      heroPrefix: "Cuộc họp video",
      typingPhrases: [
        "an toàn, miễn phí cho đội nhóm",
        "sắc nét, không giới hạn thời gian",
        "kết nối tức thì chỉ với một đường dẫn",
      ],
      subtitle:
        "Tạo phòng họp trực tuyến tức thì, chia sẻ màn hình và trao đổi nhanh qua kết nối ngang hàng P2P không giới hạn thời gian.",
      newMeeting: "Cuộc họp mới",
      inputPlaceholder: "Nhập mã phòng hoặc link",
      join: "Tham gia",
      signedInAs: "Đang đăng nhập với",
      feat1Title: "Kết nối P2P",
      feat1Desc: "Không giới hạn phút",
      feat2Title: "Chia sẻ màn hình",
      feat2Desc: "Trình chiếu rõ nét",
      feat3Title: "Chat trực tiếp",
      feat3Desc: "Gửi link & ghi chú",
      previewCaption: "Sẵn sàng kết nối chỉ với một đường dẫn",
      footerRight: "Họp nhóm trực tuyến trên trình duyệt, không cần cài đặt",
      navFeatures: "Tính năng",
      navHowItWorks: "Cách dùng",
      navFaq: "Hỏi đáp",
      featuresEyebrow: "Tính năng nổi bật",
      featuresTitle: "Mọi công cụ cần thiết cho một buổi họp hiệu quả",
      featuresSubtitle:
        "AloTeam tập trung vào sự đơn giản, tốc độ kết nối nhanh và trải nghiệm mượt mà trên cả máy tính lẫn điện thoại.",
      featuresList: [
        {
          title: "Miễn phí & Không giới hạn",
          desc: "Họp nhóm không giới hạn số phút, không cần thẻ tín dụng hay nâng cấp gói trả phí.",
        },
        {
          title: "Kết nối P2P bảo mật",
          desc: "Dữ liệu âm thanh và hình ảnh truyền trực tiếp giữa các thành viên qua WebRTC.",
        },
        {
          title: "Chia sẻ màn hình + Camera",
          desc: "Trình chiếu tài liệu hoặc code rõ nét mà vẫn giữ khung camera của mọi người.",
        },
        {
          title: "Chat trong phòng họp",
          desc: "Trao đổi tin nhắn, gửi liên kết và ghi chú nhanh ngay trong lúc đang gọi video.",
        },
        {
          title: "Không cần cài đặt app",
          desc: "Chạy trực tiếp trên Chrome, Safari, Edge ở cả máy tính và điện thoại di động.",
        },
        {
          title: "Đăng nhập Google tiện lợi",
          desc: "Tự động đồng bộ tên và ảnh đại diện Google khi bước vào bất kỳ phòng họp nào.",
        },
      ],
      stepsEyebrow: "Quy trình đơn giản",
      stepsTitle: "Bắt đầu cuộc họp chỉ trong 3 bước",
      stepsList: [
        {
          step: "01",
          title: "Tạo phòng họp mới",
          desc: "Nhấn nút Cuộc họp mới để hệ thống tạo ngay một đường dẫn phòng họp riêng biệt.",
        },
        {
          step: "02",
          title: "Gửi link cho đồng đội",
          desc: "Sao chép liên kết aloteam.cosmictech.top/room/... và gửi qua Zalo, Slack hoặc Email.",
        },
        {
          step: "03",
          title: "Trao đổi & trình chiếu",
          desc: "Kiểm tra mic/camera ở phòng chờ rồi tham gia họp, chia sẻ màn hình và chat tức thì.",
        },
      ],
      faqEyebrow: "Câu hỏi thường gặp",
      faqTitle: "Giải đáp thắc mắc",
      faqList: [
        {
          q: "AloTeam có hoàn toàn miễn phí không?",
          a: "Có. Hệ thống sử dụng công nghệ WebRTC P2P trực tiếp nên không tốn phí theo phút và không giới hạn thời gian cuộc họp.",
        },
        {
          q: "Người tham gia có cần tạo tài khoản mới vào được phòng không?",
          a: "Không bắt buộc. Bạn có thể vào phòng ngay với tên hiển thị tùy chọn, hoặc đăng nhập Google để tự động dùng tên và ảnh đại diện.",
        },
        {
          q: "Một phòng họp hỗ trợ tốt nhất bao nhiêu người?",
          a: "Với kiến trúc P2P trực tiếp, AloTeam hoạt động mượt mà và ổn định nhất cho các nhóm từ 2 đến 6 người cùng bật camera.",
        },
        {
          q: "Tôi có thể dùng trên điện thoại không?",
          a: "Có. Giao diện AloTeam được tối ưu riêng cho trình duyệt di động (iOS Safari, Android Chrome) với thanh điều khiển gọn gàng.",
        },
      ],
      ctaTitle: "Sẵn sàng bắt đầu cuộc họp tiếp theo?",
      ctaSubtitle:
        "Tạo phòng họp ngay bây giờ và mời đồng đội tham gia chỉ trong vài giây.",
      ctaButton: "Tạo cuộc họp miễn phí",
    },
    room: {
      roomCodeLabel: "Mã phòng:",
      readyTitle: "Sẵn sàng tham gia?",
      displayName: "Tên hiển thị",
      namePlaceholder: "Nhập tên của bạn",
      joinNow: "Tham gia ngay",
      camOff: "Camera đang tắt",
      noCamError: "Không tìm thấy camera, đang dùng chỉ micro.",
      noMediaError:
        "Không thể truy cập camera/micro. Bạn vẫn có thể vào phòng để xem và chat.",
      you: "(Bạn)",
      copyInvite: "Copy link mời",
      copied: "Đã copy link",
      yourScreen: "Màn hình của bạn",
      peerScreenPrefix: "Màn hình của",
      chatTitle: "Trò chuyện",
      noMessages: "Chưa có tin nhắn nào",
      chatPlaceholder: "Nhập tin nhắn...",
      micOn: "Bật Mic",
      micOff: "Tắt Mic",
      camOn: "Bật Cam",
      camOffBtn: "Tắt Cam",
      beauty: "Làm đẹp",
      beautyOn: "Đang làm đẹp",
      beautyLevel: "Mức độ mịn da",
      beautyOff: "Tắt làm đẹp",
      reactBtn: "Thả icon",
      shareScreen: "Chia sẻ màn hình",
      stopShare: "Dừng chia sẻ",
      chatBtn: "Chat",
      leaveRoom: "Rời phòng",
    },
  },
  en: {
    locale: "en-US",
    auth: {
      signInGoogle: "Sign in with Google",
      signOut: "Sign out",
      oauthTitle: "Google OAuth Setup",
      oauthDescPrefix: "Add",
      oauthDescMiddle: "to",
      oauthDescSuffix: "and rebuild the frontend.",
      close: "Close",
    },
    home: {
      heroPrefix: "Video meetings",
      typingPhrases: [
        "secure and free for every team",
        "crystal clear, with no time limits",
        "connected instantly with one link",
      ],
      subtitle:
        "Start instant video meetings, share your screen, and collaborate over peer-to-peer WebRTC with zero time limits.",
      newMeeting: "New meeting",
      inputPlaceholder: "Enter room code or link",
      join: "Join",
      signedInAs: "Signed in as",
      feat1Title: "P2P Connection",
      feat1Desc: "No time limits",
      feat2Title: "Screen Sharing",
      feat2Desc: "Crisp presentation",
      feat3Title: "Live Chat",
      feat3Desc: "Share links & notes",
      previewCaption: "Ready to connect with a single link",
      footerRight: "Browser-based team meetings, no downloads required",
      navFeatures: "Features",
      navHowItWorks: "How it works",
      navFaq: "FAQ",
      featuresEyebrow: "Key features",
      featuresTitle: "Everything your team needs for focused meetings",
      featuresSubtitle:
        "AloTeam is built for speed, clarity, and effortless collaboration across desktop and mobile browsers.",
      featuresList: [
        {
          title: "Free & Unlimited",
          desc: "Host meetings with zero time limits, no per-minute fees, and no credit card required.",
        },
        {
          title: "Secure P2P WebRTC",
          desc: "Audio and video streams travel directly between participants via peer-to-peer WebRTC.",
        },
        {
          title: "Screen Share + Camera",
          desc: "Present slides or code in crisp detail while keeping everyone's camera visible.",
        },
        {
          title: "Real-Time Room Chat",
          desc: "Share links, notes, and quick messages side-by-side during your video call.",
        },
        {
          title: "Zero Downloads",
          desc: "Works directly in Chrome, Safari, and Edge on both desktop and mobile devices.",
        },
        {
          title: "One-Click Google Sign-In",
          desc: "Automatically sync your Google display name and avatar whenever you join a room.",
        },
      ],
      stepsEyebrow: "Simple workflow",
      stepsTitle: "Start your meeting in 3 steps",
      stepsList: [
        {
          step: "01",
          title: "Create a room",
          desc: "Click New meeting to instantly generate a dedicated room link for your team.",
        },
        {
          step: "02",
          title: "Share the invite link",
          desc: "Copy your aloteam.cosmictech.top/room/... link and send it via Slack, chat, or email.",
        },
        {
          step: "03",
          title: "Meet & present",
          desc: "Check your mic and camera in the lobby, then join to talk, share screens, and chat.",
        },
      ],
      faqEyebrow: "FAQ",
      faqTitle: "Frequently asked questions",
      faqList: [
        {
          q: "Is AloTeam completely free?",
          a: "Yes. AloTeam runs on peer-to-peer WebRTC, so there are no per-minute charges or meeting time limits.",
        },
        {
          q: "Do guests need an account to join?",
          a: "No. Anyone with the link can enter a display name and join, or sign in with Google for convenience.",
        },
        {
          q: "How many participants does a room support best?",
          a: "Peer-to-peer mesh works best and stays crispest for small teams of 2 to 6 participants with cameras on.",
        },
        {
          q: "Does it work on mobile phones?",
          a: "Yes. AloTeam is optimized for mobile browsers (iOS Safari and Android Chrome) with responsive controls.",
        },
      ],
      ctaTitle: "Ready to start your next meeting?",
      ctaSubtitle:
        "Create a room right now and invite your teammates in seconds.",
      ctaButton: "Start a free meeting",
    },
    room: {
      roomCodeLabel: "Room code:",
      readyTitle: "Ready to join?",
      displayName: "Display name",
      namePlaceholder: "Enter your name",
      joinNow: "Join now",
      camOff: "Camera is off",
      noCamError: "No camera found, using microphone only.",
      noMediaError:
        "Could not access camera/microphone. You can still join to watch and chat.",
      you: "(You)",
      copyInvite: "Copy invite link",
      copied: "Link copied",
      yourScreen: "Your screen",
      peerScreenPrefix: "Screen:",
      chatTitle: "Chat",
      noMessages: "No messages yet",
      chatPlaceholder: "Type a message...",
      micOn: "Unmute",
      micOff: "Mute",
      camOn: "Start Cam",
      camOffBtn: "Stop Cam",
      beauty: "Beauty",
      beautyOn: "Beauty On",
      beautyLevel: "Skin smoothing",
      beautyOff: "Turn off",
      reactBtn: "Reactions",
      shareScreen: "Share screen",
      stopShare: "Stop sharing",
      chatBtn: "Chat",
      leaveRoom: "Leave",
    },
  },
};

export const LanguageProvider = ({ children }) => {
  const [lang, setLang] = useState(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved === "en" ? "en" : "vi";
  });

  const switchLang = (nextLang) => {
    setLang(nextLang);
    localStorage.setItem(STORAGE_KEY, nextLang);
  };

  const toggleLang = () => {
    switchLang(lang === "vi" ? "en" : "vi");
  };

  return (
    <LanguageContext.Provider
      value={{ lang, switchLang, toggleLang, t: translations[lang] }}
    >
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => useContext(LanguageContext);
