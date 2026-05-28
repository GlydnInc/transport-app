/**
 * src/lib/safety/escort-engine.ts
 * GLYDN MODULE 3 — Escort Feature: Audio/Video Processing Engine
 */

import type {
  EscortPreferences,
  EscortSession,
  EscortRecordingMode,
} from './types';
import { escortStorage } from './escort-storage';

const AUDIO_SAMPLE_RATE     = 48_000;
const FFT_SIZE              = 2048;
const NOISE_FLOOR_THRESHOLD = -50;   
const MOTION_RMS_THRESHOLD  = 0.08;  

export type EscortEngineStatus =
  | 'idle' | 'armed' | 'recording' | 'paused' | 'stopping';

interface InstinctSignals {
  audioRms:       number;   
  motionVariance: number;   
  spectralFlux:   number; // == MODIFICATION: SPECTRUM FLUX STRUCTURAL ADDITION ==
}

export interface EscortEngineState {
  status:          EscortEngineStatus;
  currentMode:     EscortRecordingMode | null;
  activeSession:   EscortSession | null;
  isMuted:         boolean;
  isCamStreamCut:  boolean;
  activeFlags:     string[];
}

export class EscortEngine {
  private mediaRecorder: MediaRecorder | null = null;
  private stream:        MediaStream | null = null;
  private state:          EscortEngineState;
  private listeners:      Set<(s: EscortEngineState) => void> = new Set();
  
  private audioCtx:      AudioContext | null = null;
  private analyser:      AnalyserNode | null = null;
  private dataBuffer:    Float32Array = new Float32Array(0);
  // == MODIFICATION: SPECTRUM LOOK-BACK BUFFER ==
  private lastFrequencies: Float32Array = new Float32Array(0);
  
  private chunkIndex:    number = 0;
  private currentKey:    CryptoKey | null = null;
  private config:        EscortPreferences | null = null;
  private userId:        string | null = null;

  constructor() {
    this.state = {
      status: 'idle',
      currentMode: null,
      activeSession: null,
      isMuted: false,
      isCamStreamCut: false,
      activeFlags: [],
    };
  }

  public subscribe(fn: (s: EscortEngineState) => void): () => void {
    this.listeners.add(fn);
    fn({ ...this.state });
    return () => this.listeners.delete(fn);
  }

  private emit(): void {
    this.listeners.forEach(fn => fn({ ...this.state }));
  }

  public async arm(prefs: EscortPreferences, userId: string): Promise<void> {
    if (!prefs.enabled) throw new Error('Cannot arm escort engine: User opt-in explicitly disabled.');
    this.config = prefs;
    this.userId = userId;
    this.setState({ status: 'armed' });
  }

  public async startSession(userId: string, tripId: string | null, manualSessionId?: string): Promise<EscortSession> {
    if (this.state.status !== 'armed' || !this.config) {
      throw new Error('Engine must be armed before lifecycle activation.');
    }

    const modeToExecute = this.config.preferredMode === 'instinct' ? 'audio' : this.config.preferredMode;
    this.currentKey = await deriveEncryptionKey(userId);
    this.chunkIndex = 0;

    const session: EscortSession = {
      id: manualSessionId ?? crypto.randomUUID(),
      userId,
      tripId,
      status: 'recording',
      mode: this.config.preferredMode,
      resolvedMode: modeToExecute === 'video' ? 'video' : 'audio',
      startedAt: new Date().toISOString(),
      endedAt: null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    const constraints: MediaStreamConstraints = {
      audio: {
        echoCancellation: this.config.noiseSuppression,
        noiseSuppression: this.config.noiseSuppression,
        sampleRate: AUDIO_SAMPLE_RATE,
      },
      video: this.config.preferredMode === 'video' ? {
        facingMode: 'user',
        width: { ideal: 1280 },
        height: { ideal: 720 },
        frameRate: { ideal: 24 }
      } : false,
    };

    this.stream = await navigator.mediaDevices.getUserMedia(constraints);
    this.setupAudioAnalysis(this.stream);

    const options = { mimeType: this.stream.getVideoTracks().length > 0 ? getSupportedVideoMime() : getSupportedAudioMime() };
    this.mediaRecorder = new MediaRecorder(this.stream, options);

    this.mediaRecorder.ondataavailable = async (e) => {
      if (e.data && e.data.size > 0 && this.state.activeSession && this.currentKey) {
        const flags = [...this.state.activeFlags];
        await escortStorage.encryptAndStore(
          this.state.activeSession,
          this.chunkIndex++,
          e.data,
          this.currentKey,
          flags
        );
      }
    };

    this.mediaRecorder.start(this.config.maxClipDurationSec * 1000);
    
    this.setState({
      status: 'recording',
      currentMode: this.config.preferredMode,
      activeSession: session,
    });

    if (this.config.preferredMode === 'instinct') {
      this.runInstinctEvaluationLoop();
    }

    return session;
  }

  public async stopSession(): Promise<EscortSession | null> {
    if (!this.state.activeSession || !this.mediaRecorder) return null;

    this.setState({ status: 'stopping' });
    
    return new Promise((resolve) => {
      this.mediaRecorder!.onstop = () => {
        if (this.stream) {
          this.stream.getTracks().forEach(t => t.stop());
        }
        if (this.audioCtx) {
          this.audioCtx.close().catch(() => {});
        }

        const completedSession = {
          ...this.state.activeSession!,
          status: 'synced' as const,
          endedAt: new Date().toISOString(),
        };

        this.setState({
          status: 'idle',
          currentMode: null,
          activeSession: null,
          activeFlags: [],
        });

        this.currentKey = null;
        resolve(completedSession);
      };

      this.mediaRecorder!.stop();
    });
  }

  private setupAudioAnalysis(stream: MediaStream): void {
    try {
      this.audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const source = this.audioCtx.createMediaStreamSource(stream);
      this.analyser = this.audioCtx.createAnalyser();
      this.analyser.fftSize = FFT_SIZE;
      this.dataBuffer = new Float32Array(this.analyser.frequencyBinCount);
      this.lastFrequencies = new Float32Array(this.analyser.frequencyBinCount);
      source.connect(this.analyser);
    } catch {
      // Stream interface edge isolation
    }
  }

  private runInstinctEvaluationLoop(): void {
    if (this.state.status !== 'recording' || !this.config) return;

    setTimeout(() => {
      if (this.state.status !== 'recording') return;

      const signals = this.sampleEnvironmentalSignals();
      const anomalies = this.evaluateInstinctHeuristics(signals);

      if (anomalies.length > 0) {
        this.setState({ activeFlags: Array.from(new Set([...this.state.activeFlags, ...anomalies])) });
        
        if (anomalies.includes('potential_impact_event') && this.state.activeSession?.resolvedMode === 'audio') {
          this.escalateToVideoTrack();
        }
      }

      this.runInstinctEvaluationLoop();
    }, 1000);
  }

  private sampleEnvironmentalSignals(): InstinctSignals {
    let audioRms = 0;
    let spectralFlux = 0;

    if (this.analyser) {
      this.analyser.getFloatFrequencyData(this.dataBuffer);
      let sum = 0;
      let count = 0;
      
      for (let i = 0; i < this.dataBuffer.length; i++) {
        const val = this.dataBuffer[i];
        if (val > -120) {
          sum += Math.pow(10, val / 20);
          count++;
          // == MODIFICATION: INJECTED SPECTRAL FLUX DIFFERENCE ENGINE ==
          if (this.lastFrequencies[i] !== undefined) {
            spectralFlux += Math.max(0, val - this.lastFrequencies[i]);
          }
        }
      }
      audioRms = count > 0 ? sum / count : 0;
      this.lastFrequencies.set(this.dataBuffer);
    }

    return {
      audioRms,
      motionVariance: 0.0,
      spectralFlux
    };
  }

  private evaluateInstinctHeuristics(signals: InstinctSignals): string[] {
    const flags: string[] = [];
    const sens = this.config?.instinctSensitivity || 'medium';
    
    const rmsLimit = sens === 'high' ? MOTION_RMS_THRESHOLD * 0.7 : sens === 'low' ? MOTION_RMS_THRESHOLD * 1.4 : MOTION_RMS_THRESHOLD;
    
    if (signals.audioRms > rmsLimit) {
      flags.push('anomalous_audio_spike');
    }
    
    const dbfs = 20 * Math.log10(signals.audioRms + 1e-6);
    if (dbfs > NOISE_FLOOR_THRESHOLD + 20) {
      flags.push('loud_environment');
    }

    // == MODIFICATION: APPLIED SPECTRAL FLUX METRIC ASSESSMENT RULES ==
    const fluxLimit = sens === 'high' ? 350 : sens === 'low' ? 700 : 500;
    if (signals.spectralFlux > fluxLimit) {
      flags.push('potential_impact_event');
    }
    
    return flags;
  }

  private escalateToVideoTrack(): void {
    if (!this.stream || !this.config || typeof window === 'undefined') return;
    
    navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' } })
      .then((videoStream) => {
        const videoTrack = videoStream.getVideoTracks()[0];
        if (videoTrack && this.stream) {
          this.stream.addTrack(videoTrack);
          if (this.state.activeSession) {
            this.state.activeSession.resolvedMode = 'video';
          }
          this.setState({ currentMode: 'video' });
        }
      })
      .catch(() => {});
  }

  private setState(partial: Partial<EscortEngineState>): void {
    this.state = { ...this.state, ...partial };
    this.emit();
  }

  public getState(): EscortEngineState { return { ...this.state }; }
}

export const escortEngine = new EscortEngine();

async function deriveEncryptionKey(userId: string): Promise<CryptoKey> {
  const enc      = new TextEncoder();
  const keyMat   = await crypto.subtle.importKey(
    'raw', enc.encode(userId + ':glydn-escort'),
    { name: 'PBKDF2' }, false, ['deriveKey']
  );
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt: enc.encode('glydn-salt-v1'), iterations: 100_000, hash: 'SHA-256' },
    keyMat,
    { name: 'AES-GCM', length: 256 },
    false, ['encrypt', 'decrypt']
  );
}

function getSupportedVideoMime(): string {
  if (typeof window === 'undefined') return 'video/webm';
  const types = ['video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm'];
  return types.find(t => MediaRecorder.isTypeSupported(t)) ?? 'video/webm';
}

function getSupportedAudioMime(): string {
  if (typeof window === 'undefined') return 'audio/webm';
  const types = ['audio/webm;codecs=opus', 'audio/ogg;codecs=opus', 'audio/webm'];
  return types.find(t => MediaRecorder.isTypeSupported(t)) ?? 'audio/webm';
}