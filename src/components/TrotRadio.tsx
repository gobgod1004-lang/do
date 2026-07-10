import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Radio, Play, Square, Music, Volume2, Disc, Heart } from "lucide-react";
import { DEFAULT_TROT_SONGS } from "../data";
import { useSpeech } from "../hooks/useSpeech";

export default function TrotRadio() {
  const [selectedSongId, setSelectedSongId] = useState(1);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentLyricIndex, setCurrentLyricIndex] = useState(0);

  const speech = useSpeech();
  const currentSong = DEFAULT_TROT_SONGS.find((s) => s.id === selectedSongId) || DEFAULT_TROT_SONGS[0];

  // Synth Audio variables
  const audioCtxRef = useRef<AudioContext | null>(null);
  const timerRef = useRef<any>(null);

  useEffect(() => {
    return () => {
      stopSynthMelody();
      speech.stopSpeaking();
    };
  }, []);

  // Simple happy Korean pentatonic scale synth melody (궁상각치우 style trot beat)
  const playSynthMelody = () => {
    stopSynthMelody();

    // Create AudioContext
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContextClass) return;
    const ctx = new AudioContextClass();
    audioCtxRef.current = ctx;

    // Frequencies representing a happy Korean pentatonic/trot motif
    // C4, D4, E4, G4, A4, C5 (C major pentatonic / Yo scale)
    const notes = [
      261.63, 293.66, 329.63, 392.00, 440.00, 523.25, 440.00, 392.00,
      329.63, 392.00, 523.25, 440.00, 392.00, 329.63, 293.66, 261.63
    ];
    let noteIdx = 0;

    const playNextNote = () => {
      if (!audioCtxRef.current || audioCtxRef.current.state === "closed") return;

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      // Use a warm triangle wave for a cozy retro whistle sound
      osc.type = "triangle";
      osc.frequency.setValueAtTime(notes[noteIdx % notes.length], ctx.currentTime);

      gain.gain.setValueAtTime(0.12, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.45);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + 0.5);

      // Advance lyric index periodically as visual feedback
      setCurrentLyricIndex((prev) => (prev + 1) % currentSong.lyrics.length);

      noteIdx++;
      // Loop the trot theme every 0.5s
      timerRef.current = setTimeout(playNextNote, 500);
    };

    playNextNote();
  };

  const stopSynthMelody = () => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
  };

  const handlePlay = () => {
    if (isPlaying) {
      handleStop();
      return;
    }

    setIsPlaying(true);
    setCurrentLyricIndex(0);

    // 1. Radio DJ warmly introduces the song
    const introText = `오늘의 어르신을 위한 추천 가요, ${currentSong.artist} 선배님의 명곡 '${currentSong.title}' 입니다. ${currentSong.vibe}이지요. 봄날이가 사랑을 듬뿍 담아 들려 드릴 테니 어깨춤을 들썩이며 흥겹게 같이 불러 보세요. 노래 나갑니다!`;
    speech.speak(introText, () => {
      // 2. Once speech ends, trigger our soft backing synth beat
      playSynthMelody();
    });
  };

  const handleStop = () => {
    setIsPlaying(false);
    stopSynthMelody();
    speech.stopSpeaking();
    setCurrentLyricIndex(0);
  };

  const handleSongSelect = (id: number) => {
    handleStop();
    setSelectedSongId(id);
    const song = DEFAULT_TROT_SONGS.find((s) => s.id === id);
    if (song) {
      speech.speak(`어르신께서 '${song.title}' 곡을 고르셨네요. 참 안목이 뛰어나십니다!`);
    }
  };

  return (
    <div className="bg-amber-50/10 border-4 border-amber-100 rounded-3xl p-6 md:p-8 shadow-lg max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between border-b-2 border-amber-100 pb-4">
        <h2 className="text-2xl font-black text-amber-950 flex items-center gap-2">
          <Radio className="text-amber-500 animate-pulse" size={30} />
          어르신 낭만 트로트 라디오
        </h2>
        <span className="text-sm md:text-base font-bold text-amber-800 bg-amber-100/50 px-3 py-1.5 rounded-lg">
          📻 봄날이가 읽어주는 노랫말과 멜로디
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Song list menu */}
        <div className="bg-white border-2 border-amber-100 rounded-2xl p-4 shadow-sm space-y-2.5 h-[340px] overflow-y-auto">
          <span className="block text-sm font-black text-amber-900 mb-2 px-1">명곡 선곡집</span>
          {DEFAULT_TROT_SONGS.map((song) => {
            const isSelected = song.id === selectedSongId;
            return (
              <button
                key={song.id}
                onClick={() => handleSongSelect(song.id)}
                className={`w-full p-4.5 rounded-xl border-2 text-left transition-all ${
                  isSelected
                    ? "bg-amber-500 text-white border-amber-600 shadow-md scale-102 font-black"
                    : "bg-white text-amber-950 border-amber-50 hover:bg-amber-50"
                }`}
              >
                <div className="text-lg leading-tight">{song.title}</div>
                <div className={`text-sm mt-1 ${isSelected ? "text-amber-100" : "text-amber-700 font-medium"}`}>
                  가수: {song.artist} ({song.releaseYear}년)
                </div>
              </button>
            );
          })}
        </div>

        {/* Player controls & Cassette/Vinyl */}
        <div className="bg-white border-2 border-amber-100 rounded-2xl p-6 shadow-sm md:col-span-2 flex flex-col justify-between h-[340px]">
          <div className="flex items-center gap-4">
            {/* Spinning Disc or Heart */}
            <div className="relative">
              <motion.div
                animate={isPlaying ? { rotate: 360 } : { rotate: 0 }}
                transition={isPlaying ? { repeat: Infinity, duration: 4, ease: "linear" } : {}}
                className={`w-24 h-24 rounded-full border-4 border-amber-900 flex items-center justify-center shadow-lg ${
                  isPlaying ? "bg-amber-800 text-amber-100" : "bg-slate-800 text-slate-400"
                }`}
              >
                <Disc size={44} />
                <div className="absolute w-6 h-6 rounded-full bg-white border border-slate-300" />
              </motion.div>
              {isPlaying && (
                <motion.div
                  animate={{ y: [-10, -25], x: [0, 10], opacity: [0, 1, 0] }}
                  transition={{ repeat: Infinity, duration: 1.5 }}
                  className="absolute -top-3 -right-3 text-amber-500"
                >
                  <Music size={24} />
                </motion.div>
              )}
            </div>

            <div>
              <span className="bg-amber-100 text-amber-900 text-xs font-black px-2.5 py-1 rounded-md border border-amber-300 inline-block mb-1.5">
                {currentSong.vibe}
              </span>
              <h3 className="text-2xl font-black text-amber-950 leading-tight">
                {currentSong.title}
              </h3>
              <p className="text-lg text-amber-800 font-bold mt-1">
                가수: {currentSong.artist}
              </p>
            </div>
          </div>

          {/* Equalizer animation */}
          <div className="h-16 flex items-end justify-center gap-2 bg-amber-50/30 rounded-xl p-3 border">
            {Array.from({ length: 15 }).map((_, idx) => (
              <motion.div
                key={idx}
                animate={
                  isPlaying
                    ? { height: [12, Math.random() * 45 + 15, 12] }
                    : { height: 8 }
                }
                transition={{
                  repeat: Infinity,
                  duration: 0.6 + Math.random() * 0.4,
                  ease: "easeInOut",
                }}
                className="w-2.5 bg-amber-400 rounded-full"
              />
            ))}
          </div>

          {/* Large buttons */}
          <div className="flex gap-4">
            <button
              onClick={handlePlay}
              className={`flex-1 font-black text-xl py-4.5 rounded-2xl transition-all shadow-md flex items-center justify-center gap-2 active:scale-95 ${
                isPlaying
                  ? "bg-rose-500 hover:bg-rose-600 text-white border-2 border-rose-600"
                  : "bg-amber-500 hover:bg-amber-600 text-white border-2 border-amber-600"
              }`}
            >
              {isPlaying ? (
                <>
                  <Square size={22} className="fill-white" />
                  <span>일시 정지 / 끄기</span>
                </>
              ) : (
                <>
                  <Play size={22} className="fill-white" />
                  <span>라디오 재생하기</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Lyrics Display Panel (Extremely Important: Large High Contrast scrollable) */}
      <div className="bg-amber-950 border-4 border-amber-800 rounded-3xl p-6 shadow-inner text-center space-y-4">
        <span className="text-amber-300 text-sm font-black tracking-widest uppercase block">
          🎤 큰 글씨 노랫말 가사판 🎤
        </span>
        
        <div className="min-h-[140px] flex flex-col justify-center items-center px-4">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentLyricIndex}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
              className="space-y-3"
            >
              <p className="text-3xl md:text-4xl font-extrabold text-amber-50 leading-tight">
                {currentSong.lyrics[currentLyricIndex]}
              </p>
              {currentSong.lyrics[currentLyricIndex + 1] && (
                <p className="text-xl md:text-2xl font-bold text-amber-400 opacity-60 leading-tight">
                  (다음: {currentSong.lyrics[currentLyricIndex + 1]})
                </p>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Manual lyrics navigation */}
        <div className="flex justify-center gap-4 pt-2">
          <button
            onClick={() => setCurrentLyricIndex((prev) => Math.max(0, prev - 1))}
            disabled={currentLyricIndex === 0}
            className="bg-amber-800 text-amber-100 disabled:opacity-40 px-4 py-2 rounded-xl text-base font-bold transition-colors border border-amber-700"
          >
            ◀ 이전 줄
          </button>
          <span className="text-amber-200 font-bold flex items-center">
            {currentLyricIndex + 1} / {currentSong.lyrics.length}
          </span>
          <button
            onClick={() => setCurrentLyricIndex((prev) => Math.min(currentSong.lyrics.length - 1, prev + 1))}
            disabled={currentLyricIndex === currentSong.lyrics.length - 1}
            className="bg-amber-800 text-amber-100 disabled:opacity-40 px-4 py-2 rounded-xl text-base font-bold transition-colors border border-amber-700"
          >
            다음 줄 ▶
          </button>
        </div>
      </div>
    </div>
  );
}
