import { useState, useEffect } from "react";
import { motion } from "motion/react";
import { Pill, Droplet, Footprints, Flame, CheckCircle, RefreshCw } from "lucide-react";
import { HealthChecklist } from "../types";
import { useSpeech } from "../hooks/useSpeech";

export default function HealthCare() {
  const [checklist, setChecklist] = useState<HealthChecklist>({
    medicationMorning: false,
    medicationNoon: false,
    medicationEvening: false,
    waterIntake: 0,
    walkedToday: false,
    stretching: false,
  });

  const speech = useSpeech();

  // Load from localStorage
  useEffect(() => {
    const saved = localStorage.getItem("senior_health_checklist");
    if (saved) {
      try {
        setChecklist(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to parse checklist:", e);
      }
    }
  }, []);

  const saveChecklist = (newChecklist: HealthChecklist) => {
    setChecklist(newChecklist);
    localStorage.setItem("senior_health_checklist", JSON.stringify(newChecklist));
  };

  const handleMedicationChange = (time: "Morning" | "Noon" | "Evening") => {
    const key = `medication${time}` as keyof HealthChecklist;
    const currentVal = checklist[key] as boolean;
    const updated = { ...checklist, [key]: !currentVal };
    saveChecklist(updated);

    if (!currentVal) {
      const timeKor = time === "Morning" ? "아침" : time === "Noon" ? "점심" : "저녁";
      speech.speak(`참 기특하십니다! ${timeKor} 약을 잊지 않고 알맞게 챙겨 드셨군요! 아픈 곳 없이 건강해지실 거예요.`);
    }
  };

  const handleWaterClick = (change: number) => {
    const current = checklist.waterIntake;
    const next = Math.max(0, Math.min(8, current + change));
    const updated = { ...checklist, waterIntake: next };
    saveChecklist(updated);

    if (change > 0) {
      if (next === 8) {
        speech.speak("우와! 오늘 하루 목표 수분 섭취량 여덟 잔을 전부 달성하셨어요! 어르신 몸 속 노폐물이 싹 씻겨 내려갈 만큼 대단히 건강해지셨습니다!");
      } else {
        speech.speak(`시원한 물 한 잔! 벌써 오늘 ${next}잔째 물을 마셔주셨네요. 피부도 맑아지고 장 건강에도 아주 최고랍니다.`);
      }
    }
  };

  const handleActivityToggle = (activity: "walkedToday" | "stretching") => {
    const currentVal = checklist[activity] as boolean;
    const updated = { ...checklist, [activity]: !currentVal };
    saveChecklist(updated);

    if (!currentVal) {
      if (activity === "walkedToday") {
        speech.speak("햇빛 아래에서 총총 산책을 다녀오셨군요! 다리 근육이 튼튼해지고 기분도 상쾌해지셨을 거예요. 참 멋지세요!");
      } else {
        speech.speak("영차영차! 찌뿌둥한 관절을 풀기 위해 맨손 체조와 스트레칭을 훌륭히 완수하셨습니다. 온몸에 활기가 돌 거예요!");
      }
    }
  };

  const handleReset = () => {
    const resetList: HealthChecklist = {
      medicationMorning: false,
      medicationNoon: false,
      medicationEvening: false,
      waterIntake: 0,
      walkedToday: false,
      stretching: false,
    };
    saveChecklist(resetList);
    speech.speak("오늘의 건강 일지를 깨끗하게 새로 시작합니다! 오늘도 건강 수명 백 세를 향해 봄날이랑 화이팅 해요!");
  };

  const totalTasks = 6; // morning, noon, evening, water(>=8), walked, stretched
  const completedTasks = 
    (checklist.medicationMorning ? 1 : 0) +
    (checklist.medicationNoon ? 1 : 0) +
    (checklist.medicationEvening ? 1 : 0) +
    (checklist.waterIntake >= 8 ? 1 : 0) +
    (checklist.walkedToday ? 1 : 0) +
    (checklist.stretching ? 1 : 0);

  const percent = Math.round((completedTasks / totalTasks) * 100);

  return (
    <div className="bg-sky-50/20 border-4 border-sky-100 rounded-3xl p-6 md:p-8 shadow-lg max-w-4xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b-2 border-sky-100 pb-4">
        <h2 className="text-2xl font-black text-sky-950 flex items-center gap-2">
          <CheckCircle className="text-sky-600" size={30} />
          매일매일 건강 돌봄 일지
        </h2>
        <button
          onClick={handleReset}
          className="self-start sm:self-center bg-white hover:bg-slate-50 border-2 border-sky-200 text-sky-900 px-4 py-2 rounded-xl text-base font-bold flex items-center gap-1.5 transition-colors shadow-sm"
        >
          <RefreshCw size={18} />
          새 일지로 초기화
        </button>
      </div>

      {/* Progress Chart Bar */}
      <div className="bg-white border-2 border-sky-100 rounded-2xl p-5 shadow-sm space-y-2">
        <div className="flex justify-between items-center text-lg font-black text-sky-950">
          <span>오늘의 건강 점수</span>
          <span className="text-sky-600">{percent}% 완료</span>
        </div>
        <div className="w-full bg-slate-100 rounded-full h-6 overflow-hidden border">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${percent}%` }}
            transition={{ duration: 0.5 }}
            className="bg-sky-500 h-full rounded-full"
          />
        </div>
        <p className="text-sm text-sky-800 font-bold mt-1 text-center">
          {percent === 100 
            ? "👑 대단하십니다! 오늘의 모든 건강 수칙을 전부 완수하셨어요! 박수 짝짝짝!"
            : "건강한 생활 습관이 무병장수의 보약이랍니다. 한 가지씩 차분히 실천해 보세요!"}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Medication checklist card */}
        <div className="bg-white border-2 border-sky-100 rounded-2xl p-6 shadow-sm space-y-4">
          <h3 className="text-xl font-black text-sky-950 flex items-center gap-2 border-b pb-2">
            <Pill className="text-rose-500" size={24} />
            잊지 말고 영양제/처방약 먹기
          </h3>
          <div className="space-y-3">
            {[
              { id: "Morning", label: "아침 약 챙겨 먹기", color: "bg-amber-100 text-amber-800 border-amber-300" },
              { id: "Noon", label: "점심 약 챙겨 먹기", color: "bg-sky-100 text-sky-800 border-sky-300" },
              { id: "Evening", label: "저녁 약 챙겨 먹기", color: "bg-indigo-100 text-indigo-800 border-indigo-300" }
            ].map((med) => {
              const key = `medication${med.id}` as keyof HealthChecklist;
              const isChecked = checklist[key] as boolean;
              return (
                <button
                  key={med.id}
                  onClick={() => handleMedicationChange(med.id as any)}
                  className={`w-full p-4 rounded-xl border-2 font-bold text-lg text-left transition-all flex items-center justify-between ${
                    isChecked
                      ? "bg-slate-100 text-slate-400 border-slate-200 line-through"
                      : "bg-white border-slate-200 hover:bg-slate-50 text-slate-800"
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <span className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-black border ${
                      isChecked ? "bg-slate-200 border-slate-300" : med.color
                    }`}>
                      ✔
                    </span>
                    {med.label}
                  </span>
                  <span className={`font-black text-sm px-2.5 py-1 rounded-md ${
                    isChecked ? "bg-slate-200 text-slate-400" : "bg-emerald-100 text-emerald-800 border border-emerald-200"
                  }`}>
                    {isChecked ? "먹었어요" : "아직이에요"}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Water tracker card */}
        <div className="bg-white border-2 border-sky-100 rounded-2xl p-6 shadow-sm space-y-4">
          <h3 className="text-xl font-black text-sky-950 flex items-center gap-2 border-b pb-2">
            <Droplet className="text-sky-500 fill-sky-500 animate-pulse" size={24} />
            수분 충전 하루 8잔 물 마시기
          </h3>
          <div className="text-center py-2">
            <span className="text-4xl font-black text-sky-600">{checklist.waterIntake}</span>
            <span className="text-2xl font-black text-slate-400"> / 8잔 완료</span>
          </div>

          {/* Glasses indicators */}
          <div className="grid grid-cols-4 gap-3 py-1">
            {Array.from({ length: 8 }).map((_, idx) => (
              <div
                key={idx}
                className={`h-11 border-2 rounded-xl flex items-end justify-center overflow-hidden transition-all relative ${
                  idx < checklist.waterIntake
                    ? "bg-sky-100 border-sky-500 scale-102"
                    : "bg-slate-50 border-slate-200"
                }`}
              >
                {idx < checklist.waterIntake && (
                  <motion.div
                    initial={{ y: 40 }}
                    animate={{ y: 0 }}
                    className="absolute inset-0 bg-sky-400 opacity-80"
                  />
                )}
                <span className="z-10 font-black text-xs text-sky-900 leading-none mb-1">
                  {idx + 1}잔
                </span>
              </div>
            ))}
          </div>

          {/* Plus / Minus buttons */}
          <div className="grid grid-cols-2 gap-4 pt-2">
            <button
              onClick={() => handleWaterClick(1)}
              disabled={checklist.waterIntake >= 8}
              className="bg-sky-500 hover:bg-sky-600 disabled:opacity-40 text-white font-black py-4.5 rounded-xl transition-all shadow-md text-lg active:scale-95"
            >
              ➕ 한 잔 더 마시기
            </button>
            <button
              onClick={() => handleWaterClick(-1)}
              disabled={checklist.waterIntake <= 0}
              className="bg-white border-2 border-slate-300 hover:bg-slate-50 text-slate-700 font-extrabold py-4.5 rounded-xl transition-all text-lg active:scale-95"
            >
              ➖ 빼기 (취소)
            </button>
          </div>
        </div>

        {/* Exercises checklists card */}
        <div className="bg-white border-2 border-sky-100 rounded-2xl p-6 shadow-sm space-y-4 md:col-span-2">
          <h3 className="text-xl font-black text-sky-950 flex items-center gap-2 border-b pb-2">
            <Footprints className="text-emerald-500" size={24} />
            가벼운 일상 근육 운동
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Walk */}
            <button
              onClick={() => handleActivityToggle("walkedToday")}
              className={`p-6 rounded-2xl border-3 text-left transition-all flex items-center justify-between ${
                checklist.walkedToday
                  ? "bg-emerald-50 text-slate-400 border-emerald-200"
                  : "bg-white border-slate-200 hover:bg-slate-50 text-slate-800"
              }`}
            >
              <div className="flex items-center gap-4">
                <div className={`w-14 h-14 rounded-full flex items-center justify-center border-2 ${
                  checklist.walkedToday ? "bg-emerald-200 border-emerald-300" : "bg-emerald-50 border-emerald-100 text-emerald-600"
                }`}>
                  <Footprints size={28} />
                </div>
                <div>
                  <span className="font-black text-xl block">가벼운 야외 산책</span>
                  <span className="text-sm text-slate-500">동네 10분 돌며 햇볕 쬐기</span>
                </div>
              </div>
              <span className={`px-3 py-1.5 rounded-xl font-black text-base ${
                checklist.walkedToday ? "bg-emerald-200 text-emerald-800" : "bg-slate-100 text-slate-500"
              }`}>
                {checklist.walkedToday ? "참 잘했어요! 완료" : "운동 완료"}
              </span>
            </button>

            {/* Stretching */}
            <button
              onClick={() => handleActivityToggle("stretching")}
              className={`p-6 rounded-2xl border-3 text-left transition-all flex items-center justify-between ${
                checklist.stretching
                  ? "bg-amber-50 text-slate-400 border-amber-200"
                  : "bg-white border-slate-200 hover:bg-slate-50 text-slate-800"
              }`}
            >
              <div className="flex items-center gap-4">
                <div className={`w-14 h-14 rounded-full flex items-center justify-center border-2 ${
                  checklist.stretching ? "bg-amber-200 border-amber-300" : "bg-amber-50 border-amber-100 text-amber-600"
                }`}>
                  <Flame size={28} />
                </div>
                <div>
                  <span className="font-black text-xl block">맨손 기지개 & 체조</span>
                  <span className="text-sm text-slate-500">실내에서 관절 돌리며 스트레칭</span>
                </div>
              </div>
              <span className={`px-3 py-1.5 rounded-xl font-black text-base ${
                checklist.stretching ? "bg-amber-200 text-amber-800" : "bg-slate-100 text-slate-500"
              }`}>
                {checklist.stretching ? "최고예요! 완료" : "체조 완료"}
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
