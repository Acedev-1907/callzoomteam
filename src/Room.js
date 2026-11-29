import React, { useCallback, useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { io } from "socket.io-client";
import {
  Check,
  Link2,
  MessageSquare,
  Mic,
  MicOff,
  MonitorUp,
  PhoneOff,
  Send,
  Smile,
  Users,
  Video,
  VideoOff,
  Wand2,
  X,
} from "lucide-react";
import { useAuth } from "./context/AuthContext";
import { useLanguage } from "./context/LanguageContext";
import GoogleAuthButton from "./components/GoogleAuthButton";
import LanguageToggle from "./components/LanguageToggle";
import Logo from "./components/Logo";
import { createBeautyVideoTrack } from "./utils/beautyFilter";

const REACTION_EMOJIS = ["👍", "❤️", "😂", "👏", "🎉", "😮"];

const CUSTOM_TURN_URLS = (process.env.REACT_APP_TURN_URLS || "")
  .split(",")
  .map((u) => u.trim())
  .filter(Boolean);

const ICE_SERVERS = {
  iceServers: [
    { urls: "stun:stun.l.google.com:19302" },
    { urls: "stun:stun1.l.google.com:19302" },
    { urls: "stun:stun.relay.metered.ca:80" },
    {
      urls: CUSTOM_TURN_URLS.length
        ? CUSTOM_TURN_URLS
        : [
            "turn:118.68.45.25:3478?transport=udp",
            "turn:118.68.45.25:3478?transport=tcp",
          ],
      username: process.env.REACT_APP_TURN_USER || "aloteam",
      credential: process.env.REACT_APP_TURN_PASS || "AloTeamTurn2026!",
    },
  ],
  iceCandidatePoolSize: 10,
};

const VideoTile = ({
  stream,
  label,
  youLabel,
  camOffLabel,
  avatar,
  isLocal,
  micMuted,
  camOff,
  isScreen = false,
}) => {
  const videoRef = useRef(null);

  useEffect(() => {
    const el = videoRef.current;
    if (!el) return;
    el.srcObject = stream || null;
    if (stream) {
      el.play().catch(() => {});
    }
  }, [stream, camOff]);

  return (
    <div className="relative bg-[#1b1e24] rounded-xl overflow-hidden border border-zinc-800 flex items-center justify-center aspect-video w-full h-full">
      {/* Keep video element mounted even when camOff so remote audio continues playing */}
      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted={isLocal || isScreen}
        className={`w-full h-full ${
          isScreen ? "object-contain bg-black" : "object-cover"
        } ${isLocal && !isScreen ? "scale-x-[-1]" : ""} ${
          !stream || camOff ? "hidden" : ""
        }`}
      />
      {(!stream || camOff) && (
        <div className="flex flex-col items-center justify-center text-zinc-300 pb-6">
          {avatar ? (
            <img
              src={avatar}
              alt={label}
              referrerPolicy="no-referrer"
              className="w-12 h-12 sm:w-16 sm:h-16 rounded-full object-cover border border-zinc-700 mb-1.5"
            />
          ) : (
            <div className="w-12 h-12 sm:w-16 sm:h-16 rounded-full bg-blue-600 flex items-center justify-center text-xl font-semibold uppercase text-white mb-1.5">
              {(label || "G").charAt(0)}
            </div>
          )}
          <span className="text-[11px] sm:text-xs text-zinc-400">
            {camOffLabel}
          </span>
        </div>
      )}

      <div className="absolute bottom-3 left-3 flex items-center gap-2 bg-black/65 px-3 py-1 rounded-md text-white text-xs sm:text-sm">
        <span className="font-medium truncate max-w-[180px]">
          {label} {isLocal && !isScreen ? youLabel : ""}
        </span>
        {!isScreen &&
          (micMuted ? (
            <MicOff className="w-3.5 h-3.5 text-red-400 shrink-0" />
          ) : (
            <Mic className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
          ))}
      </div>
    </div>
  );
};

const Room = () => {
  const { roomID } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { t } = useLanguage();

  const joinedKey = `aloteam_joined_${roomID}`;
  const [userName, setUserName] = useState(
    () => user?.name || localStorage.getItem("aloteam_name") || ""
  );
  const [joined, setJoined] = useState(
    () => sessionStorage.getItem(joinedKey) === "1"
  );
  const [mediaReady, setMediaReady] = useState(false);
  const [micMuted, setMicMuted] = useState(false);
  const [camOff, setCamOff] = useState(false);
  const [beautyOn, setBeautyOn] = useState(false);
  const [beautyLevel, setBeautyLevel] = useState(65);
  const [showBeautyMenu, setShowBeautyMenu] = useState(false);
  const [showReactions, setShowReactions] = useState(false);
  const [floatingReactions, setFloatingReactions] = useState([]);
  const [isScreenSharing, setIsScreenSharing] = useState(false);
  const [mediaError, setMediaError] = useState("");
  const [copied, setCopied] = useState(false);
  const [showChat, setShowChat] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [chatInput, setChatInput] = useState("");
  const [messages, setMessages] = useState([]);
  const [peers, setPeers] = useState([]);

  const [localStream, setLocalStream] = useState(null);
  const [screenStream, setScreenStream] = useState(null);
  const localStreamRef = useRef(null);
  const rawCameraStreamRef = useRef(null);
  const beautyProcessorRef = useRef(null);
  const screenStreamRef = useRef(null);
  const previewVideoRef = useRef(null);
  const socketRef = useRef(null);
  const pcsRef = useRef(new Map());
  const camSendersRef = useRef(new Map());
  const screenSendersRef = useRef(new Map());
  const peerScreenIdsRef = useRef(new Map());
  const pendingCandidatesRef = useRef(new Map());
  const chatEndRef = useRef(null);
  const showChatRef = useRef(showChat);

  useEffect(() => {
    showChatRef.current = showChat;
    if (showChat) setUnreadCount(0);
  }, [showChat]);

  useEffect(() => {
    if (user?.name) {
      setUserName(user.name);
    }
  }, [user]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, showChat]);

  const getLocalMedia = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 1280, max: 1280 },
          height: { ideal: 720, max: 720 },
          frameRate: { ideal: 24, max: 30 },
        },
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
        },
      });
      rawCameraStreamRef.current = stream;
      localStreamRef.current = stream;
      setLocalStream(stream);
      if (previewVideoRef.current) {
        previewVideoRef.current.srcObject = stream;
      }
      setMediaError("");
      setMediaReady(true);
      return stream;
    } catch (err) {
      try {
        const audioOnly = await navigator.mediaDevices.getUserMedia({
          video: false,
          audio: true,
        });
        localStreamRef.current = audioOnly;
        setLocalStream(audioOnly);
        setCamOff(true);
        setMediaError(t.room.noCamError);
        setMediaReady(true);
        return audioOnly;
      } catch (audioErr) {
        setCamOff(true);
        setMicMuted(true);
        setMediaError(t.room.noMediaError);
        setMediaReady(true);
        return null;
      }
    }
  }, [t.room.noCamError, t.room.noMediaError]);

  useEffect(() => {
    getLocalMedia();
    return () => {
      beautyProcessorRef.current?.stop();
      if (rawCameraStreamRef.current) {
        rawCameraStreamRef.current.getTracks().forEach((t) => t.stop());
      }
      if (localStreamRef.current) {
        localStreamRef.current.getTracks().forEach((t) => t.stop());
      }
      if (screenStreamRef.current) {
        screenStreamRef.current.getTracks().forEach((t) => t.stop());
      }
    };
  }, [getLocalMedia]);

  useEffect(() => {
    if (!joined && previewVideoRef.current && localStream) {
      previewVideoRef.current.srcObject = localStream;
    }
  }, [joined, camOff, localStream]);

  const closePeer = useCallback((socketId) => {
    const pc = pcsRef.current.get(socketId);
    if (pc) {
      pc.onicecandidate = null;
      pc.ontrack = null;
      pc.close();
      pcsRef.current.delete(socketId);
    }
    camSendersRef.current.delete(socketId);
    screenSendersRef.current.delete(socketId);
    peerScreenIdsRef.current.delete(socketId);
    pendingCandidatesRef.current.delete(socketId);
    setPeers((prev) => prev.filter((p) => p.socketId !== socketId));
  }, []);

  const createPeerConnection = useCallback(
    (
      peerId,
      peerName,
      peerMicMuted = false,
      peerCamOff = false,
      peerScreenStreamId = null
    ) => {
      if (peerScreenStreamId) {
        peerScreenIdsRef.current.set(peerId, peerScreenStreamId);
      }
      if (pcsRef.current.has(peerId)) {
        return pcsRef.current.get(peerId);
      }

      const pc = new RTCPeerConnection(ICE_SERVERS);
      pcsRef.current.set(peerId, pc);

      setPeers((prev) => {
        if (prev.some((p) => p.socketId === peerId)) return prev;
        return [
          ...prev,
          {
            socketId: peerId,
            userName: peerName || "Guest",
            stream: null,
            screenStream: null,
            micMuted: peerMicMuted,
            camOff: peerCamOff,
          },
        ];
      });

      const stream = localStreamRef.current;
      let hasLiveVideo = false;
      if (stream) {
        stream.getTracks().forEach((track) => {
          const sender = pc.addTrack(track, stream);
          if (track.kind === "video" && track.readyState === "live") {
            camSendersRef.current.set(peerId, sender);
            hasLiveVideo = true;
          }
        });
      }
      if (!hasLiveVideo) {
        const transceiver = pc.addTransceiver("video", {
          direction: "sendrecv",
          streams: stream ? [stream] : [],
        });
        camSendersRef.current.set(peerId, transceiver.sender);
      }

      pc.onicecandidate = (event) => {
        if (event.candidate && socketRef.current) {
          socketRef.current.emit("webrtc-ice-candidate", {
            to: peerId,
            candidate: event.candidate,
          });
        }
      };

      pc.ontrack = (event) => {
        const incomingStream =
          event.streams?.[0] || new MediaStream([event.track]);
        const knownScreenId = peerScreenIdsRef.current.get(peerId);
        setPeers((prev) =>
          prev.map((p) => {
            if (p.socketId !== peerId) return p;
            if (knownScreenId && incomingStream.id === knownScreenId) {
              return { ...p, screenStream: incomingStream };
            }
            if (!p.stream || p.stream.id === incomingStream.id) {
              return { ...p, stream: incomingStream };
            }
            return { ...p, screenStream: incomingStream };
          })
        );
      };

      pc.onconnectionstatechange = () => {
        if (
          pc.connectionState === "failed" ||
          pc.connectionState === "closed"
        ) {
          closePeer(peerId);
        }
      };

      return pc;
    },
    [closePeer]
  );

  const flushCandidates = async (peerId, pc) => {
    const queued = pendingCandidatesRef.current.get(peerId);
    if (!queued || !queued.length) return;
    pendingCandidatesRef.current.delete(peerId);
    for (const candidate of queued) {
      try {
        await pc.addIceCandidate(new RTCIceCandidate(candidate));
      } catch (err) {
        console.error("Failed to add queued ICE candidate", err);
      }
    }
  };

  useEffect(() => {
    if (!joined || !mediaReady) return;

    const pcs = pcsRef.current;
    const displayName = (userName || "Guest").trim() || "Guest";
    localStorage.setItem("aloteam_name", displayName);

    const socket = io(window.location.origin, {
      path: "/socket.io",
      transports: ["websocket", "polling"],
    });
    socketRef.current = socket;

    socket.on("connect", () => {
      socket.emit("join-room", {
        roomId: roomID,
        userName: displayName,
        micMuted,
        camOff,
      });
    });

    socket.on("existing-peers", async (existingPeers) => {
      for (const peer of existingPeers) {
        const pc = createPeerConnection(
          peer.socketId,
          peer.userName,
          peer.micMuted,
          peer.camOff,
          peer.screenStreamId
        );
        try {
          const offer = await pc.createOffer();
          await pc.setLocalDescription(offer);
          socket.emit("webrtc-offer", { to: peer.socketId, offer });
        } catch (err) {
          console.error("Error creating offer", err);
        }
      }
    });

    socket.on(
      "user-joined",
      ({
        socketId,
        userName: peerName,
        micMuted: pm,
        camOff: pcOff,
        screenStreamId,
      }) => {
        createPeerConnection(socketId, peerName, pm, pcOff, screenStreamId);
      }
    );

    socket.on(
      "webrtc-offer",
      async ({
        from,
        offer,
        userName: peerName,
        micMuted: pm,
        camOff: pcOff,
        screenStreamId,
      }) => {
        const pc = createPeerConnection(
          from,
          peerName,
          pm,
          pcOff,
          screenStreamId
        );
        try {
          await pc.setRemoteDescription(new RTCSessionDescription(offer));
          await flushCandidates(from, pc);
          const answer = await pc.createAnswer();
          await pc.setLocalDescription(answer);
          socket.emit("webrtc-answer", { to: from, answer });

          // If we are currently sharing screen and haven't sent it to this peer yet,
          // renegotiate as Offerer so SDP includes the 2nd video track cleanly.
          const activeScreen = screenStreamRef.current;
          if (activeScreen && !screenSendersRef.current.has(from)) {
            const screenTrack = activeScreen.getVideoTracks()[0];
            if (screenTrack) {
              const sender = pc.addTrack(screenTrack, activeScreen);
              screenSendersRef.current.set(from, sender);
              const screenOffer = await pc.createOffer();
              await pc.setLocalDescription(screenOffer);
              socket.emit("webrtc-offer", { to: from, offer: screenOffer });
            }
          }
        } catch (err) {
          console.error("Error handling offer", err);
        }
      }
    );

    socket.on("webrtc-answer", async ({ from, answer }) => {
      const pc = pcs.get(from);
      if (!pc) return;
      try {
        await pc.setRemoteDescription(new RTCSessionDescription(answer));
        await flushCandidates(from, pc);
      } catch (err) {
        console.error("Error handling answer", err);
      }
    });

    socket.on("webrtc-ice-candidate", async ({ from, candidate }) => {
      const pc = pcs.get(from);
      if (!pc || !pc.remoteDescription) {
        const list = pendingCandidatesRef.current.get(from) || [];
        list.push(candidate);
        pendingCandidatesRef.current.set(from, list);
        return;
      }
      try {
        await pc.addIceCandidate(new RTCIceCandidate(candidate));
      } catch (err) {
        console.error("Error adding ICE candidate", err);
      }
    });

    socket.on("media-state", ({ socketId, micMuted: pm, camOff: pcOff }) => {
      setPeers((prev) =>
        prev.map((p) =>
          p.socketId === socketId ? { ...p, micMuted: pm, camOff: pcOff } : p
        )
      );
    });

    socket.on("screen-started", ({ socketId, streamId }) => {
      peerScreenIdsRef.current.set(socketId, streamId);
    });

    socket.on("screen-stopped", ({ socketId }) => {
      peerScreenIdsRef.current.delete(socketId);
      setPeers((prev) =>
        prev.map((p) =>
          p.socketId === socketId ? { ...p, screenStream: null } : p
        )
      );
    });

    socket.on("chat-message", (msg) => {
      setMessages((prev) => [...prev, msg]);
      if (!showChatRef.current) {
        setUnreadCount((c) => c + 1);
      }
    });

    socket.on("reaction", ({ id, userName: senderName, emoji }) => {
      const left = 12 + Math.floor(Math.random() * 68);
      setFloatingReactions((prev) => [
        ...prev.slice(-14),
        { id, userName: senderName, emoji, left },
      ]);
      setTimeout(() => {
        setFloatingReactions((prev) => prev.filter((item) => item.id !== id));
      }, 2700);
    });

    socket.on("user-left", ({ socketId }) => {
      closePeer(socketId);
    });

    return () => {
      socket.emit("leave-room");
      socket.disconnect();
      socketRef.current = null;
      Array.from(pcs.keys()).forEach((id) => closePeer(id));
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [joined, mediaReady, roomID]);

  const toggleMic = () => {
    const nextMuted = !micMuted;
    if (localStreamRef.current) {
      localStreamRef.current.getAudioTracks().forEach((t) => {
        t.enabled = !nextMuted;
      });
    }
    setMicMuted(nextMuted);
    if (socketRef.current) {
      socketRef.current.emit("media-state", { micMuted: nextMuted, camOff });
    }
  };

  const applyCameraTrack = async (rawStream, useBeauty) => {
    beautyProcessorRef.current?.stop();
    beautyProcessorRef.current = null;

    const existing = localStreamRef.current;
    const audioTracks = existing ? existing.getAudioTracks() : [];

    let activeVideoTrack = rawStream.getVideoTracks()[0];
    if (useBeauty && activeVideoTrack) {
      const processor = createBeautyVideoTrack(rawStream, beautyLevel);
      if (processor?.track) {
        beautyProcessorRef.current = processor;
        activeVideoTrack = processor.track;
      }
    }

    const nextStream = new MediaStream(
      activeVideoTrack ? [...audioTracks, activeVideoTrack] : audioTracks
    );
    localStreamRef.current = nextStream;
    setLocalStream(nextStream);
    if (!joined && previewVideoRef.current) {
      previewVideoRef.current.srcObject = nextStream;
    }

    if (activeVideoTrack) {
      for (const sender of camSendersRef.current.values()) {
        try {
          await sender.replaceTrack(activeVideoTrack);
        } catch (err) {
          console.error("Failed to replace video sender track", err);
        }
      }
    }
  };

  const toggleBeauty = async () => {
    const nextBeauty = !beautyOn;
    setBeautyOn(nextBeauty);
    if (!nextBeauty) {
      setShowBeautyMenu(false);
    }
    const rawStream = rawCameraStreamRef.current;
    const rawTrack = rawStream?.getVideoTracks?.()[0];
    if (!camOff && rawStream && rawTrack && rawTrack.readyState === "live") {
      await applyCameraTrack(rawStream, nextBeauty);
    }
  };

  const handleBeautyButtonClick = async () => {
    if (!beautyOn) {
      setBeautyOn(true);
      setShowBeautyMenu(true);
      setShowReactions(false);
      const rawStream = rawCameraStreamRef.current;
      const rawTrack = rawStream?.getVideoTracks?.()[0];
      if (!camOff && rawStream && rawTrack && rawTrack.readyState === "live") {
        await applyCameraTrack(rawStream, true);
      }
    } else {
      setShowBeautyMenu((v) => !v);
      setShowReactions(false);
    }
  };

  const handleBeautyLevelChange = (nextLevel) => {
    const val = Number(nextLevel);
    setBeautyLevel(val);
    beautyProcessorRef.current?.setLevel(val);
  };

  const toggleCam = async () => {
    const nextCamOff = !camOff;

    if (nextCamOff) {
      // Stop hardware camera track and beauty processor so the webcam LED turns off completely
      beautyProcessorRef.current?.stop();
      beautyProcessorRef.current = null;
      if (rawCameraStreamRef.current) {
        rawCameraStreamRef.current.getVideoTracks().forEach((t) => t.stop());
      }
      const existing = localStreamRef.current;
      const audioTracks = existing ? existing.getAudioTracks() : [];
      if (existing) {
        existing.getVideoTracks().forEach((t) => t.stop());
      }
      const nextStream = new MediaStream(audioTracks);
      localStreamRef.current = nextStream;
      setLocalStream(nextStream);
      setCamOff(true);

      for (const sender of camSendersRef.current.values()) {
        try {
          await sender.replaceTrack(null);
        } catch (err) {
          console.error("Failed to clear video sender track", err);
        }
      }
    } else {
      try {
        const camStream = await navigator.mediaDevices.getUserMedia({
          video: {
            width: { ideal: 1280, max: 1280 },
            height: { ideal: 720, max: 720 },
            frameRate: { ideal: 24, max: 30 },
          },
        });
        rawCameraStreamRef.current = camStream;
        setCamOff(false);
        await applyCameraTrack(camStream, beautyOn);
      } catch (err) {
        console.error("Failed to re-open camera", err);
        setMediaError(t.room.noCamError);
        return;
      }
    }

    if (socketRef.current) {
      socketRef.current.emit("media-state", { micMuted, camOff: nextCamOff });
    }
  };

  const sendReaction = (emoji) => {
    setShowReactions(false);
    if (socketRef.current) {
      socketRef.current.emit("reaction", { emoji });
    }
  };

  const stopScreenShare = async () => {
    if (screenStreamRef.current) {
      screenStreamRef.current.getTracks().forEach((t) => t.stop());
      screenStreamRef.current = null;
    }
    setScreenStream(null);
    setIsScreenSharing(false);

    for (const [peerId, sender] of screenSendersRef.current.entries()) {
      const pc = pcsRef.current.get(peerId);
      if (pc && sender) {
        try {
          pc.removeTrack(sender);
          const offer = await pc.createOffer();
          await pc.setLocalDescription(offer);
          socketRef.current?.emit("webrtc-offer", { to: peerId, offer });
        } catch (err) {
          console.error("Failed to renegotiate after stopping screen share", err);
        }
      }
    }
    screenSendersRef.current.clear();
    socketRef.current?.emit("screen-stopped");
  };

  const toggleScreenShare = async () => {
    if (isScreenSharing) {
      await stopScreenShare();
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getDisplayMedia({
        video: {
          width: { ideal: 1920, max: 1920 },
          height: { ideal: 1080, max: 1080 },
          frameRate: { ideal: 15, max: 24 },
        },
        audio: false,
      });
      screenStreamRef.current = stream;
      setScreenStream(stream);
      setIsScreenSharing(true);
      socketRef.current?.emit("screen-started", { streamId: stream.id });

      const screenTrack = stream.getVideoTracks()[0];
      if (screenTrack && "contentHint" in screenTrack) {
        screenTrack.contentHint = "detail";
      }

      for (const [peerId, pc] of pcsRef.current.entries()) {
        try {
          const sender = pc.addTrack(screenTrack, stream);
          screenSendersRef.current.set(peerId, sender);
          try {
            const params = sender.getParameters();
            if (!params.encodings || params.encodings.length === 0) {
              params.encodings = [{}];
            }
            params.degradationPreference = "maintain-resolution";
            params.encodings[0].maxBitrate = 3000000;
            await sender.setParameters(params);
          } catch {
            // Ignore if browser does not support setParameters on this sender
          }
          const offer = await pc.createOffer();
          await pc.setLocalDescription(offer);
          socketRef.current?.emit("webrtc-offer", { to: peerId, offer });
        } catch (err) {
          console.error("Failed to add screen track to peer", err);
        }
      }

      screenTrack.onended = () => {
        stopScreenShare();
      };
    } catch (err) {
      console.error("Screen share cancelled or failed", err);
    }
  };

  const copyInviteLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy", err);
    }
  };

  const sendMessage = (e) => {
    e.preventDefault();
    if (!chatInput.trim() || !socketRef.current) return;
    socketRef.current.emit("chat-message", { text: chatInput });
    setChatInput("");
  };

  const joinRoom = () => {
    sessionStorage.setItem(joinedKey, "1");
    setJoined(true);
  };

  const leaveRoom = () => {
    sessionStorage.removeItem(joinedKey);
    setJoined(false);
    navigate("/");
  };

  /* Pre-join Lobby: Clean Light UI matching Home */
  if (!joined) {
    return (
      <div className="min-h-screen bg-white text-slate-900 flex flex-col">
        <header className="h-16 px-4 sm:px-6 border-b border-slate-200 flex items-center justify-between gap-2">
          <Link to="/" className="hover:opacity-90 transition shrink-0">
            <Logo />
          </Link>
          <div className="flex items-center gap-2.5">
            <LanguageToggle />
            <GoogleAuthButton compact />
          </div>
        </header>

        <div className="flex-1 flex items-center justify-center p-4 sm:p-6 bg-slate-50">
          <div className="max-w-4xl w-full bg-white border border-slate-200 rounded-2xl p-4 sm:p-6 md:p-8 shadow-sm grid md:grid-cols-12 gap-6 sm:gap-8 items-center">
            <div className="md:col-span-7 relative bg-[#111317] rounded-xl overflow-hidden aspect-video flex items-center justify-center">
              {!camOff && localStream ? (
                <video
                  ref={previewVideoRef}
                  autoPlay
                  playsInline
                  muted
                  className="w-full h-full object-cover scale-x-[-1]"
                />
              ) : (
                <div className="flex flex-col items-center">
                  {user?.picture ? (
                    <img
                      src={user.picture}
                      alt={user.name}
                      referrerPolicy="no-referrer"
                      className="w-20 h-20 rounded-full object-cover border border-zinc-700 mb-2"
                    />
                  ) : (
                    <div className="w-20 h-20 rounded-full bg-blue-600 text-white flex items-center justify-center text-2xl font-semibold mb-2">
                      {(userName || "G").charAt(0).toUpperCase()}
                    </div>
                  )}
                  <span className="text-zinc-400 text-xs">
                    {t.room.camOff}
                  </span>
                </div>
              )}

              <div className="absolute bottom-4 flex gap-3">
                <button
                  type="button"
                  onClick={toggleMic}
                  title={micMuted ? t.room.micOn : t.room.micOff}
                  className={`w-11 h-11 rounded-full flex items-center justify-center transition ${
                    micMuted
                      ? "bg-red-600 hover:bg-red-700 text-white"
                      : "bg-zinc-900/80 hover:bg-zinc-800 text-white border border-white/20"
                  }`}
                >
                  {micMuted ? (
                    <MicOff className="w-5 h-5" />
                  ) : (
                    <Mic className="w-5 h-5" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={toggleCam}
                  title={camOff ? t.room.camOn : t.room.camOffBtn}
                  className={`w-11 h-11 rounded-full flex items-center justify-center transition ${
                    camOff
                      ? "bg-red-600 hover:bg-red-700 text-white"
                      : "bg-zinc-900/80 hover:bg-zinc-800 text-white border border-white/20"
                  }`}
                >
                  {camOff ? (
                    <VideoOff className="w-5 h-5" />
                  ) : (
                    <Video className="w-5 h-5" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={toggleBeauty}
                  title={beautyOn ? t.room.beautyOn : t.room.beauty}
                  className={`w-11 h-11 rounded-full flex items-center justify-center transition ${
                    beautyOn
                      ? "bg-blue-600 hover:bg-blue-700 text-white"
                      : "bg-zinc-900/80 hover:bg-zinc-800 text-white border border-white/20"
                  }`}
                >
                  <Wand2 className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="md:col-span-5 flex flex-col gap-5">
              <div>
                <div className="text-xs font-medium text-slate-500 uppercase tracking-wider">
                  {t.room.roomCodeLabel}{" "}
                  <span className="font-mono text-slate-700">{roomID}</span>
                </div>
                <h2 className="text-2xl font-bold text-slate-900 mt-1">
                  {t.room.readyTitle}
                </h2>
              </div>

              {mediaError && (
                <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-lg p-3">
                  {mediaError}
                </p>
              )}

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">
                  {t.room.displayName}
                </label>
                <input
                  type="text"
                  value={userName}
                  onChange={(e) => setUserName(e.target.value)}
                  placeholder={t.room.namePlaceholder}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-white border border-slate-300 text-sm text-slate-900 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 transition"
                />
              </div>

              {beautyOn && (
                <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-700">
                      {t.room.beautyLevel}
                    </span>
                    <span className="font-mono text-blue-600 font-semibold">
                      {beautyLevel}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={10}
                    max={100}
                    value={beautyLevel}
                    onChange={(e) => handleBeautyLevelChange(e.target.value)}
                    className="w-full accent-blue-600 cursor-pointer"
                  />
                </div>
              )}

              <button
                type="button"
                onClick={joinRoom}
                className="w-full py-3 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-medium text-sm transition"
              >
                {t.room.joinNow}
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  /* In-Room Studio: Clean Neutral Charcoal UI (100dvh for mobile browsers) */
  const totalParticipants = 1 + peers.length;
  const gridCols =
    totalParticipants === 1
      ? "grid-cols-1 max-w-4xl"
      : totalParticipants === 2
      ? "grid-cols-1 md:grid-cols-2 max-w-6xl"
      : totalParticipants <= 4
      ? "grid-cols-1 sm:grid-cols-2 max-w-6xl"
      : "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 max-w-7xl";

  return (
    <div className="h-[100dvh] bg-[#111317] text-white flex flex-col overflow-hidden">
      <header className="h-14 px-3 sm:px-4 md:px-6 bg-[#1b1e24] border-b border-zinc-800 flex items-center justify-between shrink-0 gap-2">
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <Logo dark size="sm" />
          <span className="text-xs bg-zinc-800 border border-zinc-700 px-2 sm:px-2.5 py-1 rounded-md text-zinc-300 font-mono truncate max-w-[100px] sm:max-w-none">
            {roomID}
          </span>
          <span className="inline-flex items-center gap-1 text-xs bg-zinc-800 text-zinc-300 px-2 py-1 rounded-md shrink-0">
            <Users className="w-3.5 h-3.5" />
            <span>{totalParticipants}</span>
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <LanguageToggle dark />
          <button
            type="button"
            onClick={copyInviteLink}
            className="inline-flex items-center gap-1.5 text-xs font-medium bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 px-2.5 sm:px-3 py-1.5 rounded-lg transition"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-400" />
                <span className="text-emerald-400 hidden sm:inline">
                  {t.room.copied}
                </span>
              </>
            ) : (
              <>
                <Link2 className="w-3.5 h-3.5 text-zinc-300" />
                <span className="hidden sm:inline">{t.room.copyInvite}</span>
              </>
            )}
          </button>
          {user && (
            <img
              src={user.picture}
              alt={user.name}
              title={user.name}
              referrerPolicy="no-referrer"
              className="w-8 h-8 rounded-full object-cover border border-zinc-700 hidden sm:block"
            />
          )}
        </div>
      </header>

      <div className="flex-1 flex overflow-hidden relative">
        {/* Floating Emoji Reactions Overlay */}
        <div className="pointer-events-none fixed inset-x-0 bottom-20 z-40 h-64 overflow-hidden">
          {floatingReactions.map((r) => (
            <div
              key={r.id}
              style={{ left: `${r.left}%` }}
              className="absolute bottom-0 flex flex-col items-center animate-float-up"
            >
              <span className="text-3xl sm:text-4xl drop-shadow-md">
                {r.emoji}
              </span>
              <span className="mt-1 px-2 py-0.5 rounded-full bg-black/70 text-[11px] font-medium text-white whitespace-nowrap">
                {r.userName}
              </span>
            </div>
          ))}
        </div>

        <main className="flex-1 p-3 sm:p-4 flex flex-col lg:flex-row gap-3 sm:gap-4 overflow-y-auto">
          {isScreenSharing || peers.some((p) => p.screenStream) ? (
            <>
              {/* Shared Screen Stage */}
              <div className="flex-1 flex flex-col gap-3 min-h-[240px]">
                {isScreenSharing && screenStream && (
                  <div className="flex-1 min-h-0">
                    <VideoTile
                      stream={screenStream}
                      label={t.room.yourScreen}
                      youLabel={t.room.you}
                      camOffLabel={t.room.camOff}
                      isLocal
                      isScreen
                    />
                  </div>
                )}
                {peers
                  .filter((p) => p.screenStream)
                  .map((p) => (
                    <div key={`${p.socketId}-screen`} className="flex-1 min-h-0">
                      <VideoTile
                        stream={p.screenStream}
                        label={`${t.room.peerScreenPrefix} ${p.userName}`}
                        youLabel={t.room.you}
                        camOffLabel={t.room.camOff}
                        isScreen
                      />
                    </div>
                  ))}
              </div>

              {/* Camera Strip (kept visible while sharing screen) */}
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-1 lg:w-64 gap-3 shrink-0 lg:overflow-y-auto content-start">
                <VideoTile
                  stream={localStream}
                  label={userName || "Guest"}
                  youLabel={t.room.you}
                  camOffLabel={t.room.camOff}
                  avatar={user?.picture}
                  isLocal
                  micMuted={micMuted}
                  camOff={camOff}
                />
                {peers.map((peer) => (
                  <VideoTile
                    key={peer.socketId}
                    stream={peer.stream}
                    label={peer.userName}
                    youLabel={t.room.you}
                    camOffLabel={t.room.camOff}
                    isLocal={false}
                    micMuted={peer.micMuted}
                    camOff={peer.camOff}
                  />
                ))}
              </div>
            </>
          ) : (
            <div className={`grid ${gridCols} gap-3 sm:gap-4 w-full m-auto`}>
              <VideoTile
                stream={localStream}
                label={userName || "Guest"}
                youLabel={t.room.you}
                camOffLabel={t.room.camOff}
                avatar={user?.picture}
                isLocal
                micMuted={micMuted}
                camOff={camOff}
              />
              {peers.map((peer) => (
                <VideoTile
                  key={peer.socketId}
                  stream={peer.stream}
                  label={peer.userName}
                  youLabel={t.room.you}
                  camOffLabel={t.room.camOff}
                  isLocal={false}
                  micMuted={peer.micMuted}
                  camOff={peer.camOff}
                />
              ))}
            </div>
          )}
        </main>

        {showChat && (
          <aside className="fixed inset-0 z-50 md:static md:w-80 bg-[#1b1e24] md:border-l border-zinc-800 flex flex-col shrink-0">
            <div className="px-4 py-3.5 border-b border-zinc-800 font-semibold text-sm flex justify-between items-center">
              <span>{t.room.chatTitle}</span>
              <button
                type="button"
                onClick={() => setShowChat(false)}
                className="text-zinc-400 hover:text-white p-1.5 rounded-md hover:bg-zinc-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 p-3 overflow-y-auto space-y-2.5">
              {messages.length === 0 && (
                <p className="text-xs text-zinc-500 text-center mt-10">
                  {t.room.noMessages}
                </p>
              )}
              {messages.map((m) => (
                <div
                  key={m.id}
                  className="bg-zinc-800/80 rounded-xl p-3 text-sm"
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs text-blue-400 font-medium">
                      {m.userName}
                    </span>
                    <span className="text-[10px] text-zinc-500">
                      {new Date(m.timestamp).toLocaleTimeString(t.locale, {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                  </div>
                  <div className="text-zinc-200 break-words leading-relaxed">
                    {m.text}
                  </div>
                </div>
              ))}
              <div ref={chatEndRef} />
            </div>
            <form
              onSubmit={sendMessage}
              className="p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] border-t border-zinc-800 flex gap-2"
            >
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder={t.room.chatPlaceholder}
                className="flex-1 bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-2.5 text-sm text-white placeholder-zinc-500 outline-none focus:border-blue-500"
              />
              <button
                type="submit"
                disabled={!chatInput.trim()}
                className="bg-blue-600 hover:bg-blue-700 disabled:opacity-40 px-3 py-2.5 rounded-lg transition"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </aside>
        )}
      </div>

      <footer className="relative py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] px-3 sm:px-4 bg-[#1b1e24] border-t border-zinc-800 flex items-center justify-center gap-2 sm:gap-3 shrink-0">
        {showBeautyMenu && (
          <div className="absolute bottom-full mb-3 left-1/2 -translate-x-1/2 w-64 bg-[#232730] border border-zinc-700 rounded-2xl p-3.5 shadow-xl z-50 space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-zinc-200">
                {t.room.beautyLevel}
              </span>
              <span className="font-mono text-blue-400 font-semibold">
                {beautyLevel}%
              </span>
            </div>
            <input
              type="range"
              min={10}
              max={100}
              value={beautyLevel}
              onChange={(e) => handleBeautyLevelChange(e.target.value)}
              className="w-full accent-blue-500 cursor-pointer"
            />
            <button
              type="button"
              onClick={toggleBeauty}
              className="w-full py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-xs font-medium text-zinc-300 transition"
            >
              {t.room.beautyOff}
            </button>
          </div>
        )}

        {showReactions && (
          <div className="absolute bottom-full mb-3 left-1/2 -translate-x-1/2 bg-[#232730] border border-zinc-700 rounded-full px-3 py-2 shadow-xl flex items-center gap-1.5 z-50">
            {REACTION_EMOJIS.map((emoji) => (
              <button
                key={emoji}
                type="button"
                onClick={() => sendReaction(emoji)}
                className="w-10 h-10 rounded-full hover:bg-zinc-700 active:scale-90 text-xl flex items-center justify-center transition"
              >
                {emoji}
              </button>
            ))}
          </div>
        )}

        <button
          type="button"
          onClick={toggleMic}
          title={micMuted ? t.room.micOn : t.room.micOff}
          className={`flex items-center justify-center gap-2 w-11 h-11 sm:w-auto sm:h-auto sm:px-4 sm:py-2.5 rounded-full text-sm font-medium transition ${
            micMuted
              ? "bg-red-600 hover:bg-red-700 text-white"
              : "bg-zinc-800 hover:bg-zinc-700 text-zinc-100"
          }`}
        >
          {micMuted ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
          <span className="hidden sm:inline">
            {micMuted ? t.room.micOn : t.room.micOff}
          </span>
        </button>

        <button
          type="button"
          onClick={toggleCam}
          title={camOff ? t.room.camOn : t.room.camOffBtn}
          className={`flex items-center justify-center gap-2 w-11 h-11 sm:w-auto sm:h-auto sm:px-4 sm:py-2.5 rounded-full text-sm font-medium transition ${
            camOff
              ? "bg-red-600 hover:bg-red-700 text-white"
              : "bg-zinc-800 hover:bg-zinc-700 text-zinc-100"
          }`}
        >
          {camOff ? (
            <VideoOff className="w-4 h-4" />
          ) : (
            <Video className="w-4 h-4" />
          )}
          <span className="hidden sm:inline">
            {camOff ? t.room.camOn : t.room.camOffBtn}
          </span>
        </button>

        <button
          type="button"
          onClick={handleBeautyButtonClick}
          title={beautyOn ? t.room.beautyOn : t.room.beauty}
          className={`flex items-center justify-center gap-2 w-11 h-11 sm:w-auto sm:h-auto sm:px-4 sm:py-2.5 rounded-full text-sm font-medium transition ${
            beautyOn
              ? "bg-blue-600 hover:bg-blue-700 text-white"
              : "bg-zinc-800 hover:bg-zinc-700 text-zinc-100"
          }`}
        >
          <Wand2 className="w-4 h-4" />
          <span className="hidden lg:inline">
            {beautyOn ? t.room.beautyOn : t.room.beauty}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setShowReactions((v) => !v)}
          title={t.room.reactBtn}
          className={`flex items-center justify-center gap-2 w-11 h-11 sm:w-auto sm:h-auto sm:px-4 sm:py-2.5 rounded-full text-sm font-medium transition ${
            showReactions
              ? "bg-blue-600 hover:bg-blue-700 text-white"
              : "bg-zinc-800 hover:bg-zinc-700 text-zinc-100"
          }`}
        >
          <Smile className="w-4 h-4" />
          <span className="hidden lg:inline">{t.room.reactBtn}</span>
        </button>

        <button
          type="button"
          onClick={toggleScreenShare}
          title={t.room.shareScreen}
          className={`flex items-center justify-center gap-2 w-11 h-11 sm:w-auto sm:h-auto sm:px-4 sm:py-2.5 rounded-full text-sm font-medium transition ${
            isScreenSharing
              ? "bg-blue-600 hover:bg-blue-700 text-white"
              : "bg-zinc-800 hover:bg-zinc-700 text-zinc-100"
          }`}
        >
          <MonitorUp className="w-4 h-4" />
          <span className="hidden md:inline">
            {isScreenSharing ? t.room.stopShare : t.room.shareScreen}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setShowChat((v) => !v)}
          title={t.room.chatBtn}
          className={`relative flex items-center justify-center gap-2 w-11 h-11 sm:w-auto sm:h-auto sm:px-4 sm:py-2.5 rounded-full text-sm font-medium transition ${
            showChat
              ? "bg-blue-600 hover:bg-blue-700 text-white"
              : "bg-zinc-800 hover:bg-zinc-700 text-zinc-100"
          }`}
        >
          <MessageSquare className="w-4 h-4" />
          <span className="hidden sm:inline">{t.room.chatBtn}</span>
          {unreadCount > 0 && (
            <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-red-600 text-[10px] font-bold flex items-center justify-center">
              {unreadCount > 9 ? "9+" : unreadCount}
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={leaveRoom}
          title={t.room.leaveRoom}
          className="flex items-center justify-center gap-2 w-12 h-11 sm:w-auto sm:h-auto sm:px-5 sm:py-2.5 rounded-full text-sm font-medium bg-red-600 hover:bg-red-700 text-white transition"
        >
          <PhoneOff className="w-4 h-4" />
          <span className="hidden sm:inline">{t.room.leaveRoom}</span>
        </button>
      </footer>
    </div>
  );
};

export default Room;
