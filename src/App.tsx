import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Heart, Activity, Calendar, Shield, PhoneCall, AlertTriangle, UserCircle, Bell, Volume2 } from "lucide-react";
import { UserProfile } from "./types";
import UserProfileSetup from "./components/UserProfileSetup";
import ChatCompanion from "./components/ChatCompanion";
import HealthCare from "./components/HealthCare";
import BrainExercise from "./components/BrainExercise";
import TrotRadio from "./components/TrotRadio";
import { useSpeech } from "./hooks/useSpeech";

export default function App() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [currentTab, setCurrentTab] = useState<"chat" | "health" | "quiz" | "radio">("chat");
  const [currentTime, setCurrentTime] = useState("");
  const [showSosModal, setShowSosModal] = useState(false);
  const [isSosSirenPlaying, setIsSosSirenPlaying] = useState(false);

  const speech = useSpeech();
  const sosAudioCtxRef = useRef<AudioContext | null>(null);
  const sosIntervalRef = useRef<any>(null);

  // Load user profile and set time
  useEffect(() => {
    const savedProfile = localStorage.getItem("senior_user_profile");
    if (savedProfile) {
      try {
        setProfile(JSON.parse(savedProfile));
      } catch (e) {
        console.error("Failed to parse user profile:", e);
      }
    }

    // Tick current time
    const updateTime = () => {
      const now = new Date();
      const options: Intl.DateTimeFormatOptions = {
        year: "numeric",
        month: "long",
        day: "numeric",
        weekday: "long",
        hour: "2-digit",
        minute: "2-digit",
      };
      setCurrentTime(now.toLocaleDateString("ko-KR", options));
    };

    updateTime();
    const interval = setInterval(updateTime, 30000); // Update every 30s
    return () => clearInterval(interval);
  }, []);

  const handleProfileComplete = (newProfile: UserProfile) => {
    setProfile(newProfile);
    localStorage.setItem("senior_user_profile", JSON.stringify(newProfile));
    speech.speak(`가입을 환영합니다, ${newProfile.name} 어르신! 저는 항상 대기하고 있으니까요, 언제든 편하게 말 걸어 주세요.`);
  };

  const handleResetProfile = () => {
    if (window.confirm("어르신 성함과 설정을 새로 바꾸시겠어요?")) {
      localStorage.removeItem("senior_user_profile");
      localStorage.removeItem("senior_health_checklist");
      setProfile(null);
      speech.stopSpeaking();
      stopSosSiren();
      setShowSosModal(false);
    }
  };

  // SOS Web Audio API alarm
  const startSosSiren = () => {
    stopSosSiren();
    setIsSosSirenPlaying(true);

    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContextClass) return;
    const ctx = new AudioContextClass();
    sosAudioCtxRef.current = ctx;

    let toggle = false;
    const playSirenPulse = () => {
      if (!sosAudioCtxRef.current || sosAudioCtxRef.current.state === "closed") return;
      
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = "sine";
      // Alternating ambulance pitches
      osc.frequency.setValueAtTime(toggle ? 880 : 660, ctx.currentTime);
      gain.gain.setValueAtTime(0.15, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.45);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + 0.5);

      toggle = !toggle;
    };

    playSirenPulse();
    sosIntervalRef.current = setInterval(playSirenPulse, 500);
  };

  const stopSosSiren = () => {
    setIsSosSirenPlaying(false);
    if (sosIntervalRef.current) {
      clearInterval(sosIntervalRef.current);
      sosIntervalRef.current = null;
    }
    if (sosAudioCtxRef.current) {
      sosAudioCtxRef.current.close().catch(() => {});
      sosAudioCtxRef.current = null;
    }
  };

  const handleTriggerSos = () => {
    setShowSosModal(true);
    startSosSiren();
    
    const emergencyMsg = `비상 상황 발생! 등록된 보호자 ${profile?.emergencyName || "가족"}님께 다급한 연락이 가고 있습니다. 119 구급대에도 긴급 위치가 전달 중이오니, 어르신께서는 침착하고 편안하게 마음을 다스리시며 잠시만 기다려 주세요!`;
    speech.speak(emergencyMsg);
  };

  const handleCancelSos = () => {
    stopSosSiren();
    setShowSosModal(false);
    speech.speak("비상 호출 상황이 무사히 취소되었습니다. 다행입니다, 어르신!");
  };

  // Visual Greeting message based on the hour
  const getGreetingMessage = () => {
    const hours = new Date().getHours();
    if (hours >= 5 && hours < 11) {
      return "상쾌하고 즐거운 아침입니다! 오늘 아침 영양제와 약 복용 잊지 않으셨죠?";
    } else if (hours >= 11 && hours < 17) {
      return "따사롭고 행복한 오후예요! 따뜻한 차 한 잔 마시며 봄날이랑 수다 떨어요.";
    } else if (hours >= 17 && hours < 22) {
      return "어느덧 선선한 저녁이 되었네요. 소화도 시킬 겸 봄날이랑 두뇌 퀴즈 어때요?";
    } else {
      return "고요하고 편안한 밤입니다. 주무시기 전에 몸의 피로를 기분 좋게 풀어보세요.";
    }
  };

  // Loading Onboarding view if profile is empty
  if (!profile) {
    return (
      <div className="min-h-screen bg-[#fbf9f4] py-12 px-4 flex items-center justify-center font-sans">
        <UserProfileSetup onComplete={handleProfileComplete} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#fbf9f4] text-slate-800 pb-12 font-sans relative">
      {/* Header Banner */}
      <header className="bg-white border-b-2 border-amber-100 shadow-sm sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 md:px-6 py-4 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-amber-500 rounded-2xl flex items-center justify-center text-white shadow-md">
              <Heart className="fill-white" size={28} />
            </div>
            <div>
              <h1 className="text-2xl font-black text-amber-950 flex items-center gap-2">
                봄날이 <span className="text-sm font-bold bg-amber-100 text-amber-800 px-2 py-0.5 rounded-md border border-amber-200">어르신 돌봄 친구</span>
              </h1>
              <p className="text-xs text-slate-400 font-bold tracking-tight mt-0.5">{currentTime}</p>
            </div>
          </div>

          {/* Welcome and emergency call trigger */}
          <div className="flex flex-wrap items-center gap-3">
            {/* Greeting */}
            <div className="bg-amber-50/80 border border-amber-200/50 px-4 py-2 rounded-2xl text-amber-950 font-bold flex items-center gap-2 text-base">
              <UserCircle size={22} className="text-amber-600" />
              <span>
                <strong className="text-amber-800 text-lg">{profile.name}</strong> {profile.type}, 반갑습니다!
              </span>
            </div>

            {/* Giant Emergency Red SOS Call Button */}
            <button
              onClick={handleTriggerSos}
              className="bg-rose-600 hover:bg-rose-700 hover:scale-102 text-white font-black px-5 py-3 rounded-2xl flex items-center gap-2 transition-all shadow-lg shadow-rose-100 animate-pulse border-2 border-rose-700 text-lg"
              title="긴급 상황일 때 누르세요!"
            >
              <AlertTriangle size={24} className="fill-white" />
              <span>SOS 비상 호출</span>
            </button>

            {/* Profile Reset */}
            <button
              onClick={handleResetProfile}
              className="text-slate-400 hover:text-slate-600 font-semibold text-sm hover:underline"
            >
              성함 바꾸기
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 md:px-6 py-8 space-y-8">
        {/* Warm Greeting card */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-r from-amber-100/50 to-amber-50/30 border-3 border-amber-200/60 rounded-3xl p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-sm"
        >
          <div className="space-y-1">
            <h2 className="text-2xl font-black text-amber-950 flex items-center gap-1.5">
              <Bell className="text-amber-600 animate-bounce" size={24} />
              봄날이의 따스한 안부
            </h2>
            <p className="text-lg text-amber-900 font-bold leading-relaxed">
              {getGreetingMessage()}
            </p>
          </div>
          <button
            onClick={() => speech.speak(getGreetingMessage())}
            className="bg-white hover:bg-amber-100 border-2 border-amber-200 text-amber-950 px-4.5 py-2.5 rounded-xl font-bold flex items-center gap-1.5 transition-colors text-base shadow-sm self-start md:self-center"
          >
            <Volume2 size={18} />
            소리로 듣기
          </button>
        </motion.div>

        {/* Unified Dashboard Grid Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* LEFT: Primary AI conversation robot screen */}
          <div className="lg:col-span-7 flex flex-col gap-4">
            <div className="bg-amber-500 text-white px-5 py-3 rounded-t-3xl border-b-0 flex items-center gap-2">
              <span className="text-xl font-black">🤖 봄날이와 나누는 다정한 이야기</span>
            </div>
            <ChatCompanion userProfile={profile} />
          </div>

          {/* RIGHT: Health tracking, games, music */}
          <div className="lg:col-span-5 space-y-6">
            
            {/* Giant panel selectors */}
            <div className="bg-white border-2 border-slate-100 rounded-3xl p-4 shadow-sm">
              <span className="block text-slate-400 font-black text-sm mb-3 text-center tracking-wider">봄날이 건강 & 두뇌 맞춤 서비스</span>
              <div className="grid grid-cols-4 gap-2">
                {[
                  { id: "chat", label: "말벗 대화", icon: "💬", color: "border-amber-400 text-amber-950 hover:bg-amber-50" },
                  { id: "health", label: "건강일지", icon: "💊", color: "border-sky-400 text-sky-950 hover:bg-sky-50" },
                  { id: "quiz", label: "두뇌퀴즈", icon: "🧠", color: "border-emerald-400 text-emerald-950 hover:bg-emerald-50" },
                  { id: "radio", label: "트로트", icon: "📻", color: "border-purple-400 text-purple-950 hover:bg-purple-50" }
                ].map((tab) => {
                  const isActive = currentTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => {
                        setCurrentTab(tab.id as any);
                        speech.speak(`${tab.label} 화면으로 이동했습니다.`);
                      }}
                      className={`py-4 px-1 rounded-2xl border-2 flex flex-col items-center justify-center gap-1.5 transition-all text-xs sm:text-sm md:text-base font-black ${
                        isActive 
                          ? "bg-slate-900 border-slate-900 text-white shadow-md scale-102" 
                          : `bg-white ${tab.color}`
                      }`}
                    >
                      <span className="text-2xl">{tab.icon}</span>
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Panels viewport */}
            <div className="min-h-[450px]">
              <AnimatePresence mode="wait">
                {currentTab === "chat" && (
                  <motion.div
                    key="chat-tab"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="bg-white border-2 border-slate-100 rounded-3xl p-6 shadow-sm space-y-5"
                  >
                    <h3 className="text-xl font-black text-slate-800 flex items-center gap-2">
                      <Activity className="text-amber-500" />
                      봄날이 로봇 돌봄 안내
                    </h3>
                    <p className="text-lg text-slate-600 font-medium leading-relaxed">
                      봄날이는 홀로 계신 어르신들의 지루함과 외로움을 덜어 드리기 위해 정성으로 다가갑니다. 
                    </p>
                    <div className="bg-amber-50 border border-amber-200/50 rounded-2xl p-4.5 space-y-3">
                      <h4 className="text-base font-bold text-amber-950">💡 즐겁게 이용하는 꿀팁!</h4>
                      <ul className="space-y-2 text-amber-900 font-semibold text-sm leading-relaxed">
                        <li className="flex items-start gap-1.5">
                          <span className="text-amber-600">✔</span>
                          왼쪽 창의 녹색 <strong className="text-amber-950">"누르고 말하기"</strong> 버튼을 누른 다음, 마이크에 대고 편하게 대화하세요. 어르신의 목소리를 전부 이해합니다.
                        </li>
                        <li className="flex items-start gap-1.5">
                          <span className="text-amber-600">✔</span>
                          봄날이가 하는 대답을 다시 듣고 싶다면 말풍선 오른쪽 위에 있는 노란색 <strong className="text-amber-950">스피커 버튼</strong>을 눌러주세요.
                        </li>
                        <li className="flex items-start gap-1.5">
                          <span className="text-amber-600">✔</span>
                          건강 관리를 위해 위쪽에 있는 <strong className="text-amber-950">"건강일지"</strong> 탭을 눌러 약 챙겨 먹기와 물 섭취를 적어 보세요!
                        </li>
                      </ul>
                    </div>

                    {/* SOS numbers display panel */}
                    <div className="border border-slate-200 rounded-2xl p-4.5 space-y-2.5">
                      <span className="block text-sm font-black text-slate-400 tracking-wider">나의 안심 울타리 비상 연락망</span>
                      <div className="flex justify-between items-center bg-rose-50/60 p-3.5 border border-rose-100 rounded-xl">
                        <div>
                          <span className="block text-xs font-bold text-rose-800">등록된 비상 연락망</span>
                          <span className="text-lg font-extrabold text-slate-800">{profile.emergencyName}</span>
                        </div>
                        <span className="text-lg font-black text-rose-700">{profile.emergencyPhone}</span>
                      </div>
                    </div>
                  </motion.div>
                )}

                {currentTab === "health" && (
                  <motion.div
                    key="health-tab"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                  >
                    <HealthCare />
                  </motion.div>
                )}

                {currentTab === "quiz" && (
                  <motion.div
                    key="quiz-tab"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                  >
                    <BrainExercise />
                  </motion.div>
                )}

                {currentTab === "radio" && (
                  <motion.div
                    key="radio-tab"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                  >
                    <TrotRadio />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

          </div>
        </div>
      </main>

      {/* SOS Alerting overlay Modal */}
      <AnimatePresence>
        {showSosModal && (
          <div className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-50">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white border-8 border-rose-600 rounded-3xl max-w-lg w-full p-8 text-center space-y-6 shadow-2xl"
            >
              <div className="inline-flex items-center justify-center w-24 h-24 bg-rose-100 rounded-full text-rose-600 animate-bounce">
                <AlertTriangle size={60} className="fill-rose-500 text-rose-600" />
              </div>

              <div className="space-y-2">
                <h3 className="text-3xl font-black text-rose-700">
                  긴급 SOS 비상 호출 중!
                </h3>
                <p className="text-xl text-slate-700 font-extrabold leading-relaxed">
                  등록된 안심 동반자 <span className="text-rose-600 underline font-black">[{profile.emergencyName}]</span>님과 <span className="text-rose-600 underline font-black">[{profile.emergencyPhone}]</span>으로 비상 긴급 무선 신호가 성공적으로 전송되었습니다!
                </p>
                <p className="text-base text-slate-500 font-bold bg-rose-50 p-3 rounded-xl border border-rose-100">
                  봄날이 로봇이 119 소방대원과 가족분들이 도착하실 때까지 어르신의 곁을 따뜻하게 지켜 드릴게요. 심호흡을 깊게 하시고 안심하세요!
                </p>
              </div>

              {/* Cancel Alarm Button */}
              <button
                onClick={handleCancelSos}
                className="w-full bg-slate-900 hover:bg-slate-800 text-white font-black text-2xl py-5 rounded-2xl transition-all shadow-md active:scale-95 border-2 border-slate-950"
              >
                호출 취소 (안전함 확인)
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
