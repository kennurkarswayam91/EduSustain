export class SpeechRecognitionHandler {
  private recognition: any;
  private isListening: boolean = false;
  private isInitializing: boolean = false;
  private networkRetryCount: number = 0;
  private readonly MAX_NETWORK_RETRIES = 3;
  private onTranscriptCallback: (transcript: string) => void = () => {};
  private onErrorCallback: (error: string) => void = () => {};
  private onStatusChangeCallback: (status: 'idle' | 'listening' | 'processing') => void = () => {};

  constructor(lang: string = 'en-US') {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      this.recognition = new SpeechRecognition();
      this.recognition.continuous = true;
      this.recognition.interimResults = true;
      this.recognition.lang = lang;

      this.recognition.onresult = (event: any) => {
        let interimTranscript = '';
        let finalTranscript = '';

        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            finalTranscript += event.results[i][0].transcript;
          } else {
            interimTranscript += event.results[i][0].transcript;
          }
        }

        this.onTranscriptCallback(finalTranscript || interimTranscript);
      };

      this.recognition.onstart = () => {
        this.isListening = true;
        this.isInitializing = false;
        this.networkRetryCount = 0; // Reset count on success
        this.onStatusChangeCallback('listening');
      };

      this.recognition.onend = () => {
        this.isListening = false;
        this.isInitializing = false;
        this.onStatusChangeCallback('idle');
      };

      this.recognition.onerror = (event: any) => {
        console.error('Speech recognition error:', event.error);
        
        const currentLang = this.recognition.lang;
        
        // Ensure state is reset
        this.isListening = false;
        this.isInitializing = false;
        this.onStatusChangeCallback('idle');
        
        // Handle specific errors
        if (event.error === 'network') {
          if (this.networkRetryCount < this.MAX_NETWORK_RETRIES) {
            this.networkRetryCount++;
            console.warn(`Speech recognition network error (Attempt ${this.networkRetryCount}). Retrying...`);
            
            try {
              this.recognition.abort();
            } catch(e) {}
            
            setTimeout(() => {
              if (!this.isListening && !this.isInitializing) {
                 this.start(this.onTranscriptCallback, this.onStatusChangeCallback, this.onErrorCallback);
              }
            }, 1000 * this.networkRetryCount); // Exponential backoff
            return;
          } else {
            console.error('Max speech recognition retries reached. Connection failed.');
            this.networkRetryCount = 0; // Reset for next manual attempt
            this.onErrorCallback('Stable internet connection required for voice features.');
            return;
          }
        }

        if (event.error === 'no-speech') {
           // Standard timeout when user doesn't say anything
           return;
        }
        
        this.onErrorCallback(event.error);
      };
    }
  }

  public setLanguage(lang: string) {
    if (this.recognition) {
      const wasListening = this.isListening;
      try {
        if (wasListening || this.isInitializing) {
          this.recognition.abort();
        }
        this.recognition.lang = lang;
        if (wasListening) {
          // Small delay to allow browser to clear state
          setTimeout(() => {
            this.start(this.onTranscriptCallback, this.onStatusChangeCallback, this.onErrorCallback);
          }, 100);
        }
      } catch (e) {
        console.error('Error updating language:', e);
      }
    }
  }

  public start(onTranscript: (t: string) => void, onStatusChange: (s: any) => void, onError?: (e: string) => void) {
    if (!this.recognition) {
      onError?.('not-supported');
      return;
    }
    
    this.onTranscriptCallback = onTranscript;
    this.onStatusChangeCallback = onStatusChange;
    this.onErrorCallback = onError || (() => {});
    
    // Clear any stuck state or prevent double start
    if (this.isListening || this.isInitializing) {
      console.warn('Speech recognition was active or initializing. Aborting for fresh start.');
      try {
        this.recognition.abort();
      } catch (e) {}
      this.isListening = false;
      this.isInitializing = false;
      
      // Small delay for browser to clear state
      setTimeout(() => this.start(onTranscript, onStatusChange, onError), 200);
      return;
    }

    try {
      this.isInitializing = true;
      this.recognition.start();
      
      // Safety timeout
      setTimeout(() => {
        if (this.isInitializing && !this.isListening) {
          console.warn('Speech recognition start timeout.');
          this.isInitializing = false;
          this.onStatusChangeCallback('idle');
          try { this.recognition.abort(); } catch(e) {}
        }
      }, 4000);

    } catch (e) {
      console.error('Failed to start recognition:', e);
      this.isListening = false;
      this.isInitializing = false;
      this.onStatusChangeCallback('idle');
      
      const errMsg = e instanceof Error ? e.message : String(e);
      if (errMsg.includes('already started') || (e instanceof DOMException && e.name === 'InvalidStateError')) {
        this.isListening = true; 
        this.onStatusChangeCallback('listening');
      } else {
        onError?.(errMsg);
      }
    }
  }

  public stop() {
    if (this.recognition) {
      try {
        this.recognition.stop();
      } catch (e) {
        this.recognition.abort();
      }
      this.isListening = false;
      this.isInitializing = false;
    }
  }

  public abort() {
    if (this.recognition) {
      try {
        this.recognition.abort();
      } catch (e) {}
      this.isListening = false;
      this.isInitializing = false;
    }
  }
}
