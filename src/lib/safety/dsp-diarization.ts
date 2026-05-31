'use client';

export class AudioDiarizationPipeline {
  private audioContext: AudioContext | null = null;
  private analyser: AnalyserNode | null = null;
  private fftBuffer: Float32Array = new Float32Array(0);
  private isProcessing: boolean = false;

  public initializeHardwareNode(stream: MediaStream): void {
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    this.audioContext = new AudioContextClass();
    const source = this.audioContext.createMediaStreamSource(stream);
    this.analyser = this.audioContext.createAnalyser();
    this.analyser.fftSize = 2048;
    this.fftBuffer = new Float32Array(this.analyser.frequencyBinCount);
    source.connect(this.analyser);
    this.isProcessing = true;
  }

  public processSpectrumSlice(): number {
    if (!this.isProcessing || !this.analyser) return 0;
    
    // cast via unknown to enforce strict standard Float32Array mapping over SharedArrayBuffer signatures
    this.analyser.getFloatFrequencyData(this.fftBuffer as unknown as Float32Array);
    
    let magnitudeSum = 0;
    for (let i = 0; i < this.fftBuffer.length; i++) {
      if (this.fftBuffer[i] > -Infinity) {
        magnitudeSum += Math.pow(10, this.fftBuffer[i] / 20);
      }
    }
    return magnitudeSum / this.fftBuffer.length;
  }

  public terminatePipeline(): void {
    if (this.audioContext) {
      this.audioContext.close();
    }
    this.isProcessing = false;
    this.analyser = null;
  }
}