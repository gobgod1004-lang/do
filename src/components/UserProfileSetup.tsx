import React, { useState } from "react";
import { motion } from "motion/react";
import { Heart, UserCheck, PhoneCall } from "lucide-react";
import { UserProfile } from "../types";

interface UserProfileSetupProps {
  onComplete: (profile: UserProfile) => void;
}

export default function UserProfileSetup({ onComplete }: UserProfileSetupProps) {
  const [name, setName] = useState("");
  const [type, setType] = useState<"할머니" | "할아버지" | "어르신">("할머니");
  const [emergencyName, setEmergencyName] = useState("");
  const [emergencyPhone, setEmergencyPhone] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError("성함을 적어주세요. 봄날이가 예쁘게 부를게요!");
      return;
    }

    onComplete({
      name: name.trim(),
      type,
      emergencyName: emergencyName.trim() || "보호자",
      emergencyPhone: emergencyPhone.trim() || "119",
      hasSetup: true,
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -15 }}
      className="max-w-2xl mx-auto bg-amber-50/70 border-4 border-amber-200/80 rounded-3xl p-8 shadow-xl"
    >
      <div className="text-center mb-8">
        <div className="inline-flex items-center justify-center w-20 h-20 bg-amber-100 rounded-full text-amber-500 mb-4 animate-pulse">
          <Heart size={44} className="fill-amber-500" />
        </div>
        <h1 className="text-3xl font-black text-amber-900 tracking-tight mb-2">
          안녕하세요! 저는 '봄날이'입니다
        </h1>
        <p className="text-lg text-amber-800 font-medium leading-relaxed">
          어르신의 따뜻한 말벗이 되어 드리는 인공지능 로봇이에요.<br />
          대화를 시작하기 전에 어르신에 대해 조금 알려주실래요?
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Name Selection */}
        <div>
          <label className="block text-xl font-bold text-amber-950 mb-2">
            1. 어르신의 성함이 어떻게 되시나요?
          </label>
          <input
            type="text"
            placeholder="예: 김순자, 이영수"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              setError("");
            }}
            className="w-full text-2xl font-bold p-4 bg-white border-3 border-amber-300 rounded-2xl text-amber-900 focus:outline-none focus:ring-4 focus:ring-amber-200 focus:border-amber-500 placeholder-amber-200"
          />
          {error && <p className="text-red-500 text-lg font-bold mt-2">{error}</p>}
        </div>

        {/* Title Selection */}
        <div>
          <label className="block text-xl font-bold text-amber-950 mb-3">
            2. 봄날이가 어떻게 부르면 좋을까요?
          </label>
          <div className="grid grid-cols-3 gap-4">
            {(["할머니", "할아버지", "어르신"] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setType(t)}
                className={`py-5 px-4 text-xl font-black rounded-2xl border-3 transition-all ${
                  type === t
                    ? "bg-amber-500 text-white border-amber-600 shadow-lg scale-102"
                    : "bg-white text-amber-800 border-amber-200 hover:bg-amber-100/50"
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        {/* Emergency Contacts */}
        <div className="bg-white/60 border-2 border-dashed border-amber-200 rounded-2xl p-5 space-y-4">
          <h3 className="text-lg font-black text-amber-900 flex items-center gap-2">
            <PhoneCall className="text-amber-600" size={20} />
            비상시 연락할 곳 (선택사항)
          </h3>
          <p className="text-sm text-amber-700 font-medium">
            어르신이 아프시거나 도움이 필요할 때 연락할 자녀분이나 요양보호사의 연락처를 적어두시면 봄날이가 비상 대피를 도울게요.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <span className="block text-sm font-bold text-amber-900 mb-1">보호자 성함/관계</span>
              <input
                type="text"
                placeholder="예: 큰아들, 요양보호사"
                value={emergencyName}
                onChange={(e) => setEmergencyName(e.target.value)}
                className="w-full text-lg p-3 bg-white border-2 border-amber-200 rounded-xl text-amber-900 focus:outline-none focus:ring-2 focus:ring-amber-200 focus:border-amber-500 placeholder-amber-200"
              />
            </div>
            <div>
              <span className="block text-sm font-bold text-amber-900 mb-1">전화번호</span>
              <input
                type="text"
                placeholder="예: 010-1234-5678"
                value={emergencyPhone}
                onChange={(e) => setEmergencyPhone(e.target.value)}
                className="w-full text-lg p-3 bg-white border-2 border-amber-200 rounded-xl text-amber-900 focus:outline-none focus:ring-2 focus:ring-amber-200 focus:border-amber-500 placeholder-amber-200"
              />
            </div>
          </div>
        </div>

        {/* Start Button */}
        <button
          type="submit"
          className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-black text-2xl py-6 rounded-3xl transition-all shadow-xl hover:shadow-2xl flex items-center justify-center gap-3 active:scale-98"
        >
          <UserCheck size={30} />
          봄날이랑 대화하기 시작!
        </button>
      </form>
    </motion.div>
  );
}
