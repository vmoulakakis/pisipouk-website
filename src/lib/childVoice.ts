// Only locally provided Greek speech; no network TTS fallback or microphone input.
export function localGreekVoices(voices: SpeechSynthesisVoice[]): SpeechSynthesisVoice[] {
  return voices.filter(v => v.localService === true && /^el(?:-|_|$)/i.test(v.lang));
}
export function stopChildSpeech(): void {
  if (typeof window !== "undefined" && "speechSynthesis" in window) {
    try { window.speechSynthesis.cancel(); } catch { /* unsupported or unavailable */ }
  }
}
export function speakLocalGreek(text: string, onUnavailable?: (message: string) => void): boolean {
  const unavailable = () => { onUnavailable?.("Δεν υπάρχει διαθέσιμη τοπική ελληνική φωνή. Διαβάστε μαζί το κείμενο."); return false; };
  if (typeof window === "undefined" || !("speechSynthesis" in window) || typeof SpeechSynthesisUtterance === "undefined") return unavailable();
  try {
    const synth = window.speechSynthesis;
    const voice = localGreekVoices(synth.getVoices())[0];
    if (!voice) return unavailable();
    stopChildSpeech();
    const utterance = new SpeechSynthesisUtterance(text.slice(0, 1000));
    utterance.lang = "el-GR"; utterance.voice = voice; utterance.rate = 0.85; utterance.volume = 0.8;
    utterance.onerror = () => onUnavailable?.("Η αφήγηση σταμάτησε. Το κείμενο παραμένει διαθέσιμο.");
    synth.speak(utterance); return true;
  } catch { return unavailable(); }
}
