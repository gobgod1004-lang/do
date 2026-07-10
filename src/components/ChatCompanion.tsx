import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Mic, MicOff, Send, Volume2, VolumeX, RefreshCw, Sparkles, AlertCircle } from "lucide-react";
import { useSpeech } from "../hooks/useSpeech";
import { ChatMessage, UserProfile } from "../types";

interface ChatCompanionProps {
  userProfile: UserProfile;
}

export default function ChatCompanion({ userProfile }: ChatCompanionProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);

  const chatEndRef = useRef<HTMLDivElement>(null);
  const speech = useSpeech();

  // Initial greeting
  useEffect(() => {
    const greetingText = `안녕하세요, ${userProfile.name} ${userProfile.type}! 오늘 하루 잘 지내셨어요? 봄날이가 어르신이랑 조곤조곤 수다 떨고 싶어서 기다렸답니다. 기분은 좀 어떠신가요? 무엇이든 편하게 이야기해 주세요.`;
    
    setMessages([
      {
        id: "greet",
        role: "model",
        text: greetingText,
        timestamp: new Date().toLocaleTimeString("ko-KR", { hour: "2-digit", minute: "2-digit" }),
      },
    ]);

    // Speak initial greeting if sound is enabled
    if (soundEnabled) {
      setTimeout(() => {
        speech.speak(greetingText);
      }, 800);
    }

    return () => {
      speech.stopSpeaking();
    };
  }, [userProfile.name, userProfile.type]);

  // Scroll to bottom on new messages
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // If mic delivers STT result, send it
  const handleVoiceInput = (voiceText: string) => {
    if (voiceText.trim()) {
      sendMessage(voiceText);
    }
  };

  const handleMicToggle = () => {
    if (speech.isListening) {
      speech.stopListening();
    } else {
      speech.speak("말씀해 주세요. 귀 기울여 듣고 있어요.");
      setTimeout(() => {
        speech.startListening(handleVoiceInput);
      }, 1500); // Wait a tiny bit for guidance to end
    }
  };

  const sendMessage = async (textToSend: string) => {
    if (!textToSend.trim() || isLoading) return;

    // 1. Add user message
    const userMsg: ChatMessage = {
      id: Math.random().toString(),
      role: "user",
      text: textToSend,
      timestamp: new Date().toLocaleTimeString("ko-KR", { hour: "2-digit", minute: "2-digit" }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputText("");
    setIsLoading(true);
    speech.stopSpeaking();

    // 2. Format history for backend proxy (send last 6 messages to keep context without hitting token limits)
    const history = messages.slice(-6).map((m) => ({
      role: m.role,
      text: m.text,
    }));

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message: textToSend,
          history,
          userName: userProfile.name,
          userType: userProfile.type,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "대화 중 오류 발생");
      }

      // 3. Add AI model reply
      const modelReply: ChatMessage = {
        id: Math.random().toString(),
        role: "model",
        text: data.reply,
        timestamp: new Date().toLocaleTimeString("ko-KR", { hour: "2-digit", minute: "2-digit" }),
      };

      setMessages((prev) => [...prev, modelReply]);

      // 4. Automatically read reply out loud if sound is enabled
      if (soundEnabled) {
        speech.speak(data.reply);
      }
    } catch (error: any) {
      console.error("Chat error:", error);
      const errorMsg: ChatMessage = {
        id: Math.random().toString(),
        role: "model",
        text: "어르신, 죄송해요. 제가 인터넷 연결이 살짝 흔들렸나 봐요. 한 번 더 말씀해 주시겠어요?",
        timestamp: new Date().toLocaleTimeString("ko-KR", { hour: "2-digit", minute: "2-digit" }),
      };
      setMessages((prev) => [...prev, errorMsg]);
      if (soundEnabled) {
        speech.speak(errorMsg.text);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handlePresetClick = (presetText: string) => {
    sendMessage(presetText);
  };

  const handleReplaySpeech = (text: string) => {
    speech.speak(text);
  };

  const handleResetChat = () => {
    const defaultText = `네, 어르신! 다시 처음부터 상냥하게 이야기를 나눠볼까요? 오늘 기분은 어떠신가요?`;
    setMessages([
      {
        id: "reset-" + Math.random().toString(),
        role: "model",
        text: defaultText,
        timestamp: new Date().toLocaleTimeString("ko-KR", { hour: "2-digit", minute: "2-digit" }),
      },
    ]);
    if (soundEnabled) {
      speech.speak(defaultText);
    }
  };

  return (
    <div className="flex flex-col h-[650px] bg-amber-50/20 border-4 border-amber-100 rounded-3xl overflow-hidden shadow-lg relative">
      {/* Top Banner with sound and restart buttons */}
      <div className="bg-amber-100/80 px-6 py-4 flex items-center justify-between border-b-2 border-amber-200">
        <div className="flex items-center gap-3">
          <div className="w-4 h-4 rounded-full bg-emerald-500 animate-pulse" />
          <span className="text-xl font-bold text-amber-950">
            {userProfile.name} {userProfile.type}의 봄날이
          </span>
        </div>
        <div className="flex items-center gap-2">
          {/* Sound Toggle */}
          <button
            onClick={() => {
              setSoundEnabled(!soundEnabled);
              if (soundEnabled) speech.stopSpeaking();
            }}
            className={`p-2.5 rounded-xl transition-colors border-2 ${
              soundEnabled
                ? "bg-amber-500 text-white border-amber-600"
                : "bg-white text-amber-700 border-amber-200 hover:bg-amber-50"
            }`}
            title={soundEnabled ? "목소리 켜짐" : "목소리 꺼짐"}
          >
            {soundEnabled ? <Volume2 size={24} /> : <VolumeX size={24} />}
          </button>
          
          {/* Chat Reset */}
          <button
            onClick={handleResetChat}
            className="p-2.5 bg-white border-2 border-amber-200 text-amber-700 hover:bg-amber-100 rounded-xl transition-colors flex items-center gap-1 font-bold"
            title="대화 다시 시작"
          >
            <RefreshCw size={22} />
            <span className="text-sm hidden sm:inline">다시 시작</span>
          </button>
        </div>
      </div>

      {/* Messages Feed */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        <AnimatePresence initial={false}>
          {messages.map((msg) => {
            const isUser = msg.role === "user";
            return (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 10, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.3 }}
                className={`flex ${isUser ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[85%] rounded-3xl p-5 shadow-sm border-2 relative ${
                    isUser
                      ? "bg-amber-500 text-white border-amber-600 rounded-tr-none"
                      : "bg-white text-slate-800 border-amber-100 rounded-tl-none"
                  }`}
                >
                  {/* Replay Speech Button for Model responses */}
                  {!isUser && (
                    <button
                      onClick={() => handleReplaySpeech(msg.text)}
                      className="absolute -right-3 -top-3 p-1.5 bg-amber-100 hover:bg-amber-200 text-amber-800 border-2 border-amber-300 rounded-full transition-all shadow-md"
                      title="소리로 다시 듣기"
                    >
                      <Volume2 size={16} />
                    </button>
                  )}

                  <p className="text-xl md:text-2xl font-bold leading-relaxed whitespace-pre-wrap">
                    {msg.text}
                  </p>
                  
                  <div
                    className={`text-sm font-semibold mt-2 ${
                      isUser ? "text-amber-100 text-right" : "text-slate-400"
                    }`}
                  >
                    {msg.timestamp}
                  </div>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>

        {/* Loading Bubble */}
        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-white border-2 border-amber-100 rounded-3xl rounded-tl-none p-5 shadow-sm max-w-[85%] flex items-center gap-3">
              <div className="flex space-x-2">
                <div className="w-3.5 h-3.5 bg-amber-500 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                <div className="w-3.5 h-3.5 bg-amber-500 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                <div className="w-3.5 h-3.5 bg-amber-500 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
              </div>
              <span className="text-lg font-bold text-slate-500">봄날이가 경청하며 생각 중이에요...</span>
            </div>
          </div>
        )}

        {/* Anchor to scroll */}
        <div ref={chatEndRef} />
      </div>

      {/* Suggested Prompt Buttons for Senior Convenience */}
      <div className="px-5 py-2.5 bg-amber-50/50 border-t-2 border-amber-100 flex flex-wrap gap-2 justify-center">
        <button
          onClick={() => handlePresetClick("나 심심해, 재미있는 이야기 해줘!")}
          className="bg-white hover:bg-amber-100 text-amber-900 font-bold border border-amber-200 px-4 py-2.5 rounded-full text-base shadow-sm transition-all flex items-center gap-1.5"
        >
          <Sparkles size={16} className="text-amber-500" />
          "심심해, 옛날 이야기 해줘"
        </button>
        <button
          onClick={() => handlePresetClick("봄날아, 오늘 날씨 어떤지 알아?")}
          className="bg-white hover:bg-amber-100 text-amber-900 font-bold border border-amber-200 px-4 py-2.5 rounded-full text-base shadow-sm transition-all"
        >
          ⛅ "오늘 날씨 어때?"
        </button>
        <button
          onClick={() => handlePresetClick("몸이 찌뿌둥한데 가벼운 운동 가르쳐줘")}
          className="bg-white hover:bg-amber-100 text-amber-900 font-bold border border-amber-200 px-4 py-2.5 rounded-full text-base shadow-sm transition-all"
        >
          🙆‍♂️ "찌뿌둥해, 실내 운동 알려줘"
        </button>
        <button
          onClick={() => handlePresetClick("머리 좋아지는 신기한 넌센스 퀴즈 하나 내줄래?")}
          className="bg-white hover:bg-amber-100 text-amber-900 font-bold border border-amber-200 px-4 py-2.5 rounded-full text-base shadow-sm transition-all"
        >
          🧠 "넌센스 퀴즈 내줘"
        </button>
        <button
          onClick={() => handlePresetClick("오늘 다리가 좀 아프고 기운이 없네...")}
          className="bg-red-50 hover:bg-red-100 text-red-900 font-bold border border-red-200 px-4 py-2.5 rounded-full text-base shadow-sm transition-all flex items-center gap-1.5"
        >
          <AlertCircle size={16} className="text-red-600 animate-pulse" />
          "어디가 좀 아프다"
        </button>
      </div>

      {/* Input controls (Keyboard and Big Voice Microphone Button) */}
      <div className="p-5 bg-white border-t-2 border-amber-200 flex flex-col md:flex-row items-center gap-4">
        {/* Large Speech MIC button */}
        <div className="w-full md:w-auto flex justify-center">
          <button
            onClick={handleMicToggle}
            className={`w-full md:w-48 h-20 rounded-2xl flex items-center justify-center gap-3 font-black text-xl transition-all shadow-lg active:scale-98 ${
              speech.isListening
                ? "bg-red-500 text-white animate-pulse shadow-red-200 border-3 border-red-600"
                : "bg-emerald-600 hover:bg-emerald-700 text-white shadow-emerald-100 border-3 border-emerald-700"
            }`}
          >
            {speech.isListening ? (
              <>
                <MicOff size={28} />
                <span>듣고 있어요...</span>
              </>
            ) : (
              <>
                <Mic size={28} className="animate-bounce" />
                <span>누르고 말하기</span>
              </>
            )}
          </button>
        </div>

        {/* Written text input fallback */}
        <div className="w-full flex-1 flex gap-2">
          <input
            type="text"
            placeholder={
              speech.isListening
                ? "귀를 쫑긋 세우고 듣고 있어요..."
                : "여기에 하고 싶은 말씀을 타자로 치셔도 돼요"
            }
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && sendMessage(inputText)}
            disabled={speech.isListening}
            className="flex-1 text-xl font-bold p-4 bg-slate-50 border-3 border-amber-200 rounded-2xl text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-4 focus:ring-amber-200 focus:border-amber-500"
          />
          <button
            onClick={() => sendMessage(inputText)}
            disabled={!inputText.trim() || isLoading || speech.isListening}
            className="w-16 bg-amber-500 hover:bg-amber-600 text-white rounded-2xl flex items-center justify-center disabled:opacity-40 transition-colors shadow-md border-2 border-amber-600 active:scale-95"
          >
            <Send size={24} />
          </button>
        </div>
      </div>

      {/* Mic permission/status notice popup */}
      {speech.recognitionError && (
        <div className="absolute top-20 left-1/2 -translate-x-1/2 bg-red-100 border-2 border-red-300 text-red-900 font-bold px-4 py-2.5 rounded-2xl shadow-lg text-sm md:text-base z-30 flex items-center gap-2">
          <AlertCircle size={20} className="text-red-600 flex-shrink-0" />
          <span>{speech.recognitionError}</span>
        </div>
      )}
    </div>
  );
}
