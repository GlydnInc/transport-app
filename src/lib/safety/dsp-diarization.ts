/**
 * src/lib/safety/dsp-diarization.ts
 * GLYDN MODULE 3 — DSP: Noise Isolation & Speaker Diarization
 */

export interface DiarizationSegment {
  startMs:    number;
  endMs:      number;
  speakerId:  string;
  confidence: number;
  isSilence:  boolean;
}

interface SpeakerProfile { id: string; centroid: Float32Array; sampleCount: number; }

export class DiarizationProcessor {
  private audioCtx:   AudioContext;
  private analyser:   AnalyserNode;
  private compressor: DynamicsCompressorNode;
  private hpf:        BiquadFilterNode;
  private profiles:   SpeakerProfile[]   = [];
  private segments:   DiarizationSegment[] = [];
  private fftBuffer:  Float32Array;

  constructor(stream: MediaStream) {
    this.audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
    const source  = this.audioCtx.createMediaStreamSource(stream);

    this.hpf              = this.audioCtx.createBiquadFilter();
    this.hpf.type         = 'highpass';
    this.hpf.frequency.value = 80;

    this.compressor                  = this.audioCtx.createDynamicsCompressor();
    this.compressor.threshold.value  = -24;
    this.compressor.knee.value       = 30;
    this.compressor.ratio.value      = 12;
    this.compressor.attack.value     = 0.003;
    this.compressor.release.value    = 0.25;

    this.analyser          = this.audioCtx.createAnalyser();
    this.analyser.fftSize  = 2048;
    // Cast resolves: Float32Array<ArrayBufferLike> not assignable to Float32Array<ArrayBuffer>
    this.fftBuffer         = new Float32Array(this.analyser.frequencyBinCount) as unknown as Float32Array;

    source.connect(this.hpf);
    this.hpf.connect(this.compressor);
    this.compressor.connect(this.analyser);
  }

  public processFrame(relativeTimeMs: number): { rms: number; speakerId: string; flags: string[] } {
    // Cast to satisfy strict ArrayBuffer typing on getFloatFrequencyData
    this.analyser.getFloatFrequencyData(this.fftBuffer as unknown as Float32Array<ArrayBuffer>);

    let sumSquares = 0, validBins = 0;
    for (let i = 0; i < this.fftBuffer.length; i++) {
      const db = this.fftBuffer[i];
      if (db > -120) {
        const linear = Math.pow(10, db / 20);
        sumSquares += linear * linear;
        validBins++;
      }
    }
    const rms  = validBins > 0 ? Math.sqrt(sumSquares / validBins) : 0;
    const dbfs = 20 * Math.log10(rms + 1e-6);
    const flags: string[] = [];

    if (dbfs < -50) {
      this.closePendingSegment(relativeTimeMs, true);
      return { rms, speakerId: 'Silence', flags };
    }

    let assignedSpeaker = 'Speaker_0', maxConfidence = 0;

    if (this.profiles.length === 0) {
      this.profiles.push(this.createProfile('Speaker_0', this.fftBuffer));
      maxConfidence = 1;
    } else {
      let bestProfileId = '', highestSimilarity = -1;
      for (const p of this.profiles) {
        const sim = this.computeSimilarity(p.id, this.fftBuffer);
        if (sim > highestSimilarity) { highestSimilarity = sim; bestProfileId = p.id; }
      }
      if (highestSimilarity < 0.65 && this.profiles.length < 4) {
        assignedSpeaker = `Speaker_${this.profiles.length}`;
        this.profiles.push(this.createProfile(assignedSpeaker, this.fftBuffer));
        maxConfidence = 1;
        flags.push('new_speaker_detected');
      } else {
        assignedSpeaker = bestProfileId;
        maxConfidence   = highestSimilarity;
        const p         = this.profiles.find(x => x.id === assignedSpeaker)!;
        // == MODIFICATION: INTRODUCED SMOOTHING EMA COEFFICIENT IN PLACE OF INERT COUNT FACTOR ==
        const alpha = 0.05;
        for (let i = 0; i < this.fftBuffer.length; i++) {
          p.centroid[i] = (1 - alpha) * p.centroid[i] + alpha * this.fftBuffer[i];
        }
        p.sampleCount++;
      }
    }

    const currentSegment = this.segments[this.segments.length - 1];
    if (!currentSegment || currentSegment.isSilence || currentSegment.speakerId !== assignedSpeaker) {
      this.closePendingSegment(relativeTimeMs, false);
      this.segments.push({ startMs: relativeTimeMs, endMs: relativeTimeMs, speakerId: assignedSpeaker, confidence: maxConfidence, isSilence: false });
    } else {
      currentSegment.endMs       = relativeTimeMs;
      currentSegment.confidence  = (currentSegment.confidence * 9 + maxConfidence) / 10;
    }

    return { rms, speakerId: assignedSpeaker, flags };
  }

  public getTimeline(): DiarizationSegment[] { return [...this.segments]; }

  public dispose(): void {
    if (this.audioCtx.state !== 'closed') this.audioCtx.close().catch(() => {});
  }

  private computeSimilarity(speakerId: string, freqVec: Float32Array): number {
    const p = this.profiles.find(x => x.id === speakerId);
    if (!p) return 0.5;
    return Math.max(0, 1 - cosineDistance(freqVec, p.centroid));
  }

  private createProfile(id: string, freqVec: Float32Array): SpeakerProfile {
    return { id, centroid: new Float32Array(freqVec), sampleCount: 1 };
  }

  private closePendingSegment(nowMs: number, isSilence: boolean): void {
    const last = this.segments[this.segments.length - 1];
    if (last && !last.isSilence) last.endMs = nowMs;
    if (isSilence) this.segments.push({ startMs: nowMs, endMs: nowMs, speakerId: '', confidence: 1, isSilence: true });
  }
}

function cosineDistance(a: Float32Array, b: Float32Array): number {
  let dot = 0, normA = 0, normB = 0;
  for (let i = 0; i < a.length; i++) { dot += a[i] * b[i]; normA += a[i] * a[i]; normB += b[i] * b[i]; }
  if (normA === 0 || normB === 0) return 1;
  return 1 - (dot / (Math.sqrt(normA) * Math.sqrt(normB)));
}