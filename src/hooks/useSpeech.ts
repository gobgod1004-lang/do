import { useState, useEffect, useCallback, useRef } from "react";

export function useSpeech() {
  const [isSupported, setIsSupported] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [recognitionError, setRecognitionError] = useState<string | null>(null);

  const recognitionRef = useRef<any>(null);
  const currentUtteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  useEffect(() => {
    // Check support for speech recognition and synthesis
    const hasSpeech = "speechSynthesis" in window;
    const hasRecognition = "webkitSpeechRecognition" in window || "SpeechRecognition" in window;
    setIsSupported(hasSpeech && hasRecognition);

    if (hasRecognition) {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      const rec = new SpeechRecognition();
      rec.continuous = false;
      rec.interimResults = false;
      rec.lang = "ko-KR"; // Korean
      recognitionRef.current = rec;
    }
  }, []);

  const speak = useCallback((text: string, onEndCallback?: () => void) => {
    if (!("speechSynthesis" in window)) return;

    // Cancel any ongoing speech first
    window.speechSynthesis.cancel();

    // Remove markdown formatting like asterisks or code symbols for cleaner TTS
    const cleanText = text
      .replace(/\*+/g, "")
      .replace(/#+/g, "")
      .replace(/`+/g, "")
      .replace(/\[.*?\]/g, "")
      .replace(/\(.*?\)/g, "");

    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.lang = "ko-KR";
    utterance.rate = 0.9; // Slightly slower, cozy rate for elderly ears
    utterance.pitch = 1.0;

    // Find Korean voice if available
    const voices = window.speechSynthesis.getVoices();
    const koVoice = voices.find((voice) => voice.lang.startsWith("ko"));
    if (koVoice) {
      utterance.voice = koVoice;
    }

    utterance.onstart = () => {
      setIsSpeaking(true);
    };

    utterance.onend = () => {
      setIsSpeaking(false);
      if (onEndCallback) onEndCallback();
    };

    utterance.onerror = (e) => {
      console.error("SpeechSynthesis error:", e);
      setIsSpeaking(false);
    };

    currentUtteranceRef.current = utterance;
    window.speechSynthesis.speak(utterance);
  }, []);

  const stopSpeaking = useCallback(() => {
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    }
  }, []);

  const startListening = useCallback((onResult: (text: string) => void, onEndCallback?: () => void) => {
    if (!recognitionRef.current) {
      setRecognitionError("음성 인식이 지원되지 않는 브라우저입니다.");
      return;
    }

    // Stop speaking before listening
    stopSpeaking();

    setRecognitionError(null);
    setIsListening(true);

    recognitionRef.current.onresult = (event: any) => {
      const resultText = event.results[0][0].transcript;
      onResult(resultText);
    };

    recognitionRef.current.onerror = (event: any) => {
      console.error("Speech recognition error:", event.error);
      if (event.error === "not-allowed") {
        setRecognitionError("마이크 사용 권한이 거부되었습니다.");
      } else {
        setRecognitionError(`음성 인식 오류가 발생했습니다 (${event.error})`);
      }
      setIsListening(false);
    };

    recognitionRef.current.onend = () => {
      setIsListening(false);
      if (onEndCallback) onEndCallback();
    };

    try {
      recognitionRef.current.start();
    } catch (e) {
      console.error("Error starting speech recognition:", e);
      setIsListening(false);
    }
  }, [stopSpeaking]);

  const stopListening = useCallback(() => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch (e) {
        console.error("Error stopping speech recognition:", e);
      }
      setIsListening(false);
    }
  }, []);

  return {
    isSupported,
    isListening,
    isSpeaking,
    recognitionError,
    speak,
    stopSpeaking,
    startListening,
    stopListening
  };
}
