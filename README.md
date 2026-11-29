# AloTeam — Nền tảng họp video trực tuyến P2P

Ứng dụng gọi video và họp nhóm trực tiếp trên trình duyệt sử dụng **WebRTC P2P** kết hợp **Socket.io Signaling**, hỗ trợ chia sẻ màn hình song song camera, làm đẹp mịn da theo thời gian thực, thả icon tương tác, chat trong phòng và đăng nhập Google.

- **Demo / Production:** `https://aloteam.cosmictech.top`

---

## Tính năng chính

- **Tạo & Tham gia phòng nhanh:** Tự sinh mã phòng ngẫu nhiên hoặc dán trực tiếp link phòng họp để tham gia.
- **Phòng chờ (Pre-join Lobby):** Kiểm tra mic, camera, bật/tắt làm đẹp trước khi vào họp; lưu trạng thái phòng khi tải lại trang (`F5`).
- **Gọi video HD 720p ngang hàng (WebRTC P2P):** Tối ưu cho nhóm 2–6 người; tự động tắt hẳn phần cứng camera khi người dùng tắt cam và vẫn giữ luồng âm thanh hoạt động.
- **Hỗ trợ xuyên NAT/khác mạng (STUN/TURN):** Cấu hình linh hoạt TURN server (Metered.ca qua cổng 80/443 hoặc Coturn tự host) giúp kết nối ổn định giữa WiFi và 4G/5G.
- **Chia sẻ màn hình song song Camera:** Trình chiếu màn hình sắc nét (`maintain-resolution`, `detail`) mà vẫn giữ khung camera của mọi người, tự động đồng bộ cho người vào phòng sau.
- **Làm đẹp mịn da theo thời gian thực:** Bộ lọc YCbCr skin-mask (`src/utils/beautyFilter.js`) giúp làm mịn và sáng vùng da mặt, giữ mắt/kính sắc nét, có thanh trượt chỉnh mức độ `10%–100%`.
- **Thả icon tương tác & Chat:** Gửi biểu cảm bay lên màn hình (`👍`, `❤️`, `😂`, `👏`, `🎉`, `😮`) và trò chuyện thời gian thực qua Socket.io.
- **Đăng nhập Google & Song ngữ (VI / EN):** Tích hợp `@react-oauth/google` và nút chuyển đổi ngôn ngữ Tiếng Việt / English toàn hệ thống.
- **Tối ưu Mobile:** Responsive hoàn chỉnh trên iOS Safari / Android Chrome (`100dvh`, safe-area, chat toàn màn hình trên thiết bị nhỏ).

---

## Công nghệ sử dụng

- **Frontend:** React 18 (Create React App), React Router v6, Tailwind CSS, Lucide Icons, `socket.io-client`, `@react-oauth/google`, `jwt-decode`
- **Signaling Server:** Node.js 22, Socket.io (`server/index.js`)
- **Triển khai:** Docker Compose (`aloteam_signaling` + `aloteam_coturn`), Nginx Reverse Proxy + SSL

---

## Cấu trúc thư mục

```text
callzoomteam/
├── public/
│   ├── favicon.svg / favicon.ico  # Bộ icon & favicon AloTeam
│   └── index.html
├── server/
│   ├── Dockerfile                 # Container Node.js 22 cho signaling
│   ├── index.js                   # Socket.io signaling server (port 5196)
│   └── package.json
├── src/
│   ├── components/
│   │   ├── GoogleAuthButton.js    # Đăng nhập / hiển thị hồ sơ Google
│   │   ├── LanguageToggle.js      # Nút chuyển đổi VI / EN
│   │   ├── Logo.js                # Logo SVG AloTeam
│   │   └── Navbar.js              # Thanh điều hướng
│   ├── context/
│   │   ├── AuthContext.js         # Quản lý phiên đăng nhập Google
│   │   └── LanguageContext.js     # Từ điển song ngữ Anh - Việt
│   ├── utils/
│   │   └── beautyFilter.js        # Bộ lọc làm mịn da real-time (Canvas)
│   ├── App.js
│   ├── Home.js                    # Trang chủ & Landing Page giới thiệu
│   └── Room.js                    # Phòng chờ & Phòng họp WebRTC P2P
├── docker-compose.yml             # Chạy aloteam_signaling & aloteam_coturn
├── .env.example                   # Mẫu biến môi trường
└── package.json
```

---

## Cấu hình biến môi trường

Sao chép file mẫu `.env.example` thành `.env` và điền thông tin phù hợp:

```bash
cp .env.example .env
```

Các biến trong `.env`:

```env
# Google OAuth 2.0 Client ID (thêm domain vào Authorized JavaScript origins)
REACT_APP_GOOGLE_CLIENT_ID=

# Danh sách TURN URLs (phân cách bằng dấu phẩy, ví dụ từ Metered.ca hoặc Coturn)
REACT_APP_TURN_URLS=
REACT_APP_TURN_USER=aloteam
REACT_APP_TURN_PASS=AloTeamTurn2026!
```

> Lưu ý: File `.env` đã được khai báo trong `.gitignore` và không được đẩy lên Git.

---

## Cài đặt & Chạy dự án

### 1. Chạy Signaling Server (Docker)

```bash
docker compose up -d --build
```

Kiểm tra trạng thái container và health check:

```bash
docker compose ps
curl http://127.0.0.1:5196/health
```

### 2. Chạy / Build Frontend

```bash
# Cài đặt thư viện
npm install

# Chạy chế độ phát triển (http://localhost:3000)
npm start

# Build bản production (xuất ra thư mục build/)
npm run build
```

### 3. Cấu hình Nginx (Production)

Phục vụ thư mục tĩnh `build/` và proxy `/socket.io/` (hỗ trợ WebSocket Upgrade) về `http://127.0.0.1:5196`:

```nginx
location /socket.io/ {
    proxy_pass http://127.0.0.1:5196;
    proxy_http_version 1.1;
    proxy_set_header Upgrade $http_upgrade;
    proxy_set_header Connection "upgrade";
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
}

location / {
    try_files $uri $uri/ /index.html;
}
```
