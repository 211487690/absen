/**
 * Utility for Web Audio Chimes and Indonesian Speech Synthesis Voice Announcer
 */

class SoundAndVoiceService {
  private audioCtx: AudioContext | null = null;
  private isMuted: boolean = false;

  constructor() {
    // Lazy AudioContext to avoid auto-play policy blocks
  }

  private getAudioContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.audioCtx) {
      const AudioCtxClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtxClass) {
        this.audioCtx = new AudioCtxClass();
      }
    }
    if (this.audioCtx && this.audioCtx.state === 'suspended') {
      this.audioCtx.resume().catch(() => {});
    }
    return this.audioCtx;
  }

  public setMuted(muted: boolean) {
    this.isMuted = muted;
    if (muted && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }

  public getMuted(): boolean {
    return this.isMuted;
  }

  /**
   * Play a pleasant bell / chime chord
   */
  public playSuccessChime() {
    if (this.isMuted) return;
    try {
      const ctx = this.getAudioContext();
      if (!ctx) return;

      const now = ctx.currentTime;
      const notes = [523.25, 659.25, 783.99, 1046.5]; // C5, E5, G5, C6 chord

      notes.forEach((freq, index) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + index * 0.08);

        gain.gain.setValueAtTime(0, now + index * 0.08);
        gain.gain.linearRampToValueAtTime(0.18, now + index * 0.08 + 0.04);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + index * 0.08 + 1.2);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(now + index * 0.08);
        osc.stop(now + index * 0.08 + 1.2);
      });
    } catch {
      // AudioContext fallback
    }
  }

  /**
   * Play an alert / warning tone
   */
  public playWarningTone() {
    if (this.isMuted) return;
    try {
      const ctx = this.getAudioContext();
      if (!ctx) return;

      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(320, now);
      osc.frequency.setValueAtTime(260, now + 0.15);

      gain.gain.setValueAtTime(0.2, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      osc.stop(now + 0.4);
    } catch {
      // Ignore
    }
  }

  /**
   * Speak attendance announcement in Indonesian
   */
  public speakAttendance(options: {
    nama: string;
    kelasOrJabatan: string;
    tipe: 'masuk' | 'pulang';
    waktu: string;
    isGuru?: boolean;
    customTemplate?: string;
    speed?: number;
    pitch?: number;
  }) {
    if (this.isMuted) return;
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      return;
    }

    const {
      nama,
      kelasOrJabatan,
      tipe,
      waktu,
      isGuru = false,
      speed = 1.0,
      pitch = 1.0,
    } = options;

    let textToSpeak = '';
    const cleanTime = waktu.substring(0, 5); // HH:mm

    if (isGuru) {
      if (tipe === 'masuk') {
        textToSpeak = `Alhamdulillah! ${nama}, jabatan ${kelasOrJabatan}, tercatat hadir masuk pada pukul ${cleanTime}. Jazakumullah khairan katsiran.`;
      } else {
        textToSpeak = `Alhamdulillah! ${nama} tercatat hadir pulang pada pukul ${cleanTime}. Hati-hati di jalan, barakallah fiik.`;
      }
    } else {
      if (tipe === 'masuk') {
        textToSpeak = `Alhamdulillah! Ananda ${nama}, dari kelas ${kelasOrJabatan}, tercatat hadir masuk pada pukul ${cleanTime}. Semangat mengaji dan semoga ilmunya berkah!`;
      } else {
        textToSpeak = `Alhamdulillah! Ananda ${nama} tercatat hadir pulang pada pukul ${cleanTime}. Hati-hati di jalan pulang!`;
      }
    }

    try {
      // Cancel previous utterances to avoid lag
      window.speechSynthesis.cancel();

      const utterance = new SpeechSynthesisUtterance(textToSpeak);
      utterance.rate = speed || 1.0;
      utterance.pitch = pitch || 1.0;
      utterance.lang = 'id-ID';

      // Find an Indonesian voice if available
      const voices = window.speechSynthesis.getVoices();
      const idVoice = voices.find(
        (v) => v.lang.startsWith('id') || v.name.toLowerCase().includes('indonesia')
      );
      if (idVoice) {
        utterance.voice = idVoice;
      }

      window.speechSynthesis.speak(utterance);
    } catch {
      // Speech synthesis error fallback
    }
  }

  /**
   * Speak arbitrary text
   */
  public speakText(text: string, speed = 1.0, pitch = 1.0) {
    if (this.isMuted) return;
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;

    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = speed;
      utterance.pitch = pitch;
      utterance.lang = 'id-ID';

      const voices = window.speechSynthesis.getVoices();
      const idVoice = voices.find(
        (v) => v.lang.startsWith('id') || v.name.toLowerCase().includes('indonesia')
      );
      if (idVoice) {
        utterance.voice = idVoice;
      }

      window.speechSynthesis.speak(utterance);
    } catch {
      // Ignore
    }
  }
}

export const soundAndVoice = new SoundAndVoiceService();
