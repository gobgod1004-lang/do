import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Award, HelpCircle, ArrowRight, RefreshCw, Lightbulb, CheckCircle2, XCircle } from "lucide-react";
import { DEFAULT_QUIZZES } from "../data";
import { useSpeech } from "../hooks/useSpeech";

export default function BrainExercise() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [showHint, setShowHint] = useState(false);
  const [score, setScore] = useState(0);
  const [quizFinished, setQuizFinished] = useState(false);

  const speech = useSpeech();
  const currentQuiz = DEFAULT_QUIZZES[currentIndex];

  const handleOptionClick = (idx: number) => {
    if (selectedOption !== null) return; // Answer locked in
    setSelectedOption(idx);

    const isCorrect = idx === currentQuiz.answerIndex;
    if (isCorrect) {
      setScore((prev) => prev + 1);
      const praise = `정답입니다! 어르신 참 똑똑하셔요! ${currentQuiz.explanation}`;
      speech.speak(praise);
    } else {
      const correction = `아쉽지만 정답은 ${currentQuiz.options[currentQuiz.answerIndex]}입니다. 걱정하지 마세요, 대단히 잘하고 계십니다!`;
      speech.speak(correction);
    }
  };

  const handleNext = () => {
    setSelectedOption(null);
    setShowHint(false);
    if (currentIndex + 1 < DEFAULT_QUIZZES.length) {
      setCurrentIndex((prev) => prev + 1);
      speech.speak(`다음 문제로 가볼까요? ${DEFAULT_QUIZZES[currentIndex + 1].question}`);
    } else {
      setQuizFinished(true);
      const finishMessage = `축하합니다! 오늘 두뇌 운동 퀴즈를 모두 완료하셨어요. 총 ${DEFAULT_QUIZZES.length}개 문제 중에 ${score + (selectedOption === currentQuiz.answerIndex ? 1 : 0)}문제를 맞히셨습니다. 훌륭하세요!`;
      speech.speak(finishMessage);
    }
  };

  const handleRestart = () => {
    setCurrentIndex(0);
    setSelectedOption(null);
    setShowHint(false);
    setScore(0);
    setQuizFinished(false);
    speech.speak("처음부터 신나게 퀴즈를 다시 시작할게요! 첫 번째 문제 나갑니다.");
  };

  const handleSpeakQuestion = () => {
    speech.speak(`${currentQuiz.question} 1번 ${currentQuiz.options[0]}, 2번 ${currentQuiz.options[1]}, 3번 ${currentQuiz.options[2]}, 4번 ${currentQuiz.options[3]}`);
  };

  return (
    <div className="bg-emerald-50/20 border-4 border-emerald-100 rounded-3xl p-6 md:p-8 shadow-lg max-w-4xl mx-auto">
      <div className="flex items-center justify-between border-b-2 border-emerald-100 pb-4 mb-6">
        <h2 className="text-2xl font-black text-emerald-950 flex items-center gap-2">
          <HelpCircle className="text-emerald-600" size={30} />
          뇌 튼튼 치매 예방 퀴즈
        </h2>
        <span className="bg-emerald-100 text-emerald-800 text-lg font-bold px-3.5 py-1 rounded-full border border-emerald-200">
          오늘의 점수: {score}점
        </span>
      </div>

      <AnimatePresence mode="wait">
        {!quizFinished ? (
          <motion.div
            key={currentIndex}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-6"
          >
            {/* Progress and Speaker button */}
            <div className="flex justify-between items-center text-emerald-800">
              <span className="text-lg font-black bg-emerald-100/50 px-3 py-1 rounded-lg">
                문제 {currentIndex + 1} / {DEFAULT_QUIZZES.length}
              </span>
              <button
                onClick={handleSpeakQuestion}
                className="bg-white hover:bg-emerald-100 border-2 border-emerald-200 text-emerald-950 px-4 py-2 rounded-xl font-bold flex items-center gap-1.5 transition-colors shadow-sm"
              >
                🔊 문제 읽어줘
              </button>
            </div>

            {/* Question Text */}
            <div className="bg-white border-2 border-emerald-100 rounded-2xl p-6 shadow-sm">
              <p className="text-2xl md:text-3xl font-extrabold text-emerald-950 leading-snug">
                {currentQuiz.question}
              </p>
            </div>

            {/* Options Buttons */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {currentQuiz.options.map((option, idx) => {
                const isSelected = selectedOption === idx;
                const isCorrectAnswer = idx === currentQuiz.answerIndex;
                let btnStyle = "bg-white border-emerald-200 hover:bg-emerald-50 text-emerald-950 hover:border-emerald-300";

                if (selectedOption !== null) {
                  if (isSelected) {
                    btnStyle = isCorrectAnswer
                      ? "bg-emerald-600 text-white border-emerald-700 shadow-md scale-102"
                      : "bg-rose-500 text-white border-rose-600 shadow-md scale-102";
                  } else if (isCorrectAnswer) {
                    btnStyle = "bg-emerald-100 border-emerald-500 text-emerald-950 font-black";
                  } else {
                    btnStyle = "bg-white/50 border-emerald-100 text-slate-400 opacity-60";
                  }
                }

                return (
                  <button
                    key={idx}
                    onClick={() => handleOptionClick(idx)}
                    disabled={selectedOption !== null}
                    className={`p-6 text-xl md:text-2xl font-black rounded-2xl border-3 text-left transition-all flex items-center justify-between ${btnStyle}`}
                  >
                    <span className="flex items-center gap-3">
                      <span className="w-9 h-9 rounded-full bg-emerald-100/80 text-emerald-900 border border-emerald-300 flex items-center justify-center text-lg font-black flex-shrink-0">
                        {idx + 1}
                      </span>
                      {option}
                    </span>

                    {/* Result Icons */}
                    {selectedOption !== null && (
                      <span>
                        {isCorrectAnswer ? (
                          <CheckCircle2 size={30} className={isSelected ? "text-white" : "text-emerald-600"} />
                        ) : (
                          isSelected && <XCircle size={30} className="text-white" />
                        )}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Hint & Explanation details */}
            <div className="pt-4 border-t border-emerald-100 flex flex-col gap-4">
              {selectedOption === null ? (
                <div>
                  {!showHint ? (
                    <button
                      onClick={() => {
                        setShowHint(true);
                        speech.speak(`힌트는요! ${currentQuiz.hint}`);
                      }}
                      className="text-amber-700 hover:text-amber-800 font-extrabold flex items-center gap-1.5 text-lg"
                    >
                      <Lightbulb size={20} className="animate-bounce" />
                      힌트(도움말) 보기
                    </button>
                  ) : (
                    <div className="bg-amber-50 border-2 border-amber-200 rounded-2xl p-4 flex gap-3 text-amber-900">
                      <Lightbulb size={24} className="text-amber-500 flex-shrink-0 mt-1" />
                      <div>
                        <span className="font-extrabold text-lg block mb-0.5">💡 봄날이의 힌트</span>
                        <p className="text-lg font-semibold">{currentQuiz.hint}</p>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className={`p-5 rounded-2xl border-2 flex gap-3 ${
                  selectedOption === currentQuiz.answerIndex
                    ? "bg-emerald-50 border-emerald-200 text-emerald-950"
                    : "bg-rose-50 border-rose-100 text-rose-950"
                }`}>
                  <div className="flex-shrink-0 mt-1">
                    {selectedOption === currentQuiz.answerIndex ? (
                      <CheckCircle2 size={24} className="text-emerald-600" />
                    ) : (
                      <XCircle size={24} className="text-rose-500" />
                    )}
                  </div>
                  <div>
                    <span className="font-black text-xl block mb-1">
                      {selectedOption === currentQuiz.answerIndex ? "정답이에요! 짝짝짝!" : "괜찮아요, 정답을 배워봅시다!"}
                    </span>
                    <p className="text-lg font-bold leading-relaxed">{currentQuiz.explanation}</p>
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              {selectedOption !== null && (
                <div className="flex justify-end pt-2">
                  <button
                    onClick={handleNext}
                    className="bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xl px-8 py-4.5 rounded-2xl transition-colors shadow-lg flex items-center gap-2 hover:scale-102 active:scale-98"
                  >
                    <span>{currentIndex + 1 === DEFAULT_QUIZZES.length ? "퀴즈 끝내기" : "다음 문제"}</span>
                    <ArrowRight size={22} />
                  </button>
                </div>
              )}
            </div>
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center py-10 space-y-6"
          >
            <div className="inline-flex items-center justify-center w-24 h-24 bg-amber-100 rounded-full text-amber-500 animate-bounce">
              <Award size={64} className="fill-amber-500" />
            </div>
            
            <div className="space-y-2">
              <h3 className="text-3xl font-black text-emerald-950">
                어르신, 참 장하십니다! 
              </h3>
              <p className="text-xl text-emerald-800 font-bold max-w-lg mx-auto leading-relaxed">
                오늘의 뇌 튼튼 치매 예방 퀴즈 {DEFAULT_QUIZZES.length}문제를 모두 풀고 완주하셨습니다! 어르신의 총 명점수는 <span className="text-amber-600 text-2xl font-black">{score * 10}점</span> 이에요!
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
              <button
                onClick={handleRestart}
                className="bg-amber-500 hover:bg-amber-600 border-2 border-amber-600 text-white font-black text-xl px-8 py-5 rounded-2xl transition-all shadow-md flex items-center justify-center gap-2 hover:scale-102 active:scale-98"
              >
                <RefreshCw size={22} />
                처음부터 다시 도전!
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
