export class TextToSpeechHandler {
  private synth: SpeechSynthesis;
  private voice: SpeechSynthesisVoice | null = null;
  private lang: string = 'en-US';

  constructor() {
    this.synth = window.speechSynthesis;
  }

  private loadVoices(): Promise<void> {
    return new Promise((resolve) => {
      let voices = this.synth.getVoices();
      if (voices.length !== 0) {
        this.updateVoice(voices);
        resolve();
      } else {
        this.synth.onvoiceschanged = () => {
          voices = this.synth.getVoices();
          this.updateVoice(voices);
          resolve();
        };
      }
    });
  }

  private updateVoice(voices: SpeechSynthesisVoice[]) {
    // Try to find a high quality educational/natural sounding voice for the lang
    const preferredVoices = voices.filter(v => v.lang.startsWith(this.lang.split('-')[0]));
    
    // Prefer "Google" voices as they often sound more natural on Chrome
    const googleVoice = preferredVoices.find(v => v.name.includes('Google'));
    this.voice = googleVoice || preferredVoices[0] || null;
  }

  public setLanguage(lang: string) {
    this.lang = lang;
    this.updateVoice(this.synth.getVoices());
  }

  public async speak(text: string, onEnd?: () => void) {
    if (this.synth.speaking) {
      this.synth.cancel();
    }

    await this.loadVoices();

    const cleanText = text.replace(/[#*`]/g, ''); // Remove markdown characters
    const utterance = new SpeechSynthesisUtterance(cleanText);
    
    if (this.voice) {
      utterance.voice = this.voice;
    }
    
    utterance.lang = this.lang;
    utterance.pitch = 1;
    utterance.rate = 0.95; // Slightly slower for better clarity in education

    utterance.onend = () => {
      if (onEnd) onEnd();
    };

    this.synth.speak(utterance);
  }

  public stop() {
    if (this.synth.speaking) {
      this.synth.cancel();
    }
  }
}
