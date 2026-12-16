import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowRight, Loader2, Pause, Play, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import type { ViewName } from '../data/catalog';
import scene0Wav from '../assets/audio/scene-0-v3.wav';
import scene1Wav from '../assets/audio/scene-1-v3.wav';
import scene2Wav from '../assets/audio/scene-2-v3.wav';
import scene3Wav from '../assets/audio/scene-3-v3.wav';
import scene4Wav from '../assets/audio/scene-4-v3.wav';

const BUNDLED_SCENE_AUDIO: Record<number, string> = {
  0: scene0Wav,
  1: scene1Wav,
  2: scene2Wav,
  3: scene3Wav,
  4: scene4Wav,
};

const SILENT_WAV =
  'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA';

interface AdvertScene {
  id: number;
  title: string;
  headline: string;
  captionLines: string[];
  startSec: number;
  endSec: number;
}

const SCENES: AdvertScene[] = [
  {
    id: 0,
    title: '01. Stop wasting money',
    headline: 'Tired of blocks that turn to sand?',
    captionLines: [
      'One tap and a cheap yard block crumbles before mortar even touches it.',
      'Build with real concrete strength from day one.',
    ],
    startSec: 0,
    endSec: 6,
  },
  {
    id: 1,
    title: '02. Capstone quality',
    headline: 'Washed sand, full cement and 7 days of water.',
    captionLines: [
      'Heavy 6 inch and 9 inch Solid and Hollow blocks from ₦650.',
      'Cast steady and watered 7 full days on our Elesekan yard.',
    ],
    startSec: 6,
    endSec: 12,
  },
  {
    id: 2,
    title: '03. Lock tight rings',
    headline: 'Steel reinforced well rings that keep sand out.',
    captionLines: [
      'Built for water wells, soakaways and deep septic pits at ₦35,250.',
      'Our interlocking collar locks plumb for years.',
    ],
    startSec: 12,
    endSec: 18,
  },
  {
    id: 3,
    title: '04. Count in seconds',
    headline: 'Count and quote your blocks in seconds',
    captionLines: [
      'Punch your plot fence or building wall into our Block Calculator.',
      'Fire your full bill straight to our WhatsApp desk in one tap.',
    ],
    startSec: 18,
    endSec: 24,
  },
  {
    id: 4,
    title: '05. Load your site',
    headline: 'Daily tippers across Ibeju-Lekki and Lekki.',
    captionLines: [
      'Tap Request Quote or call +234 703 536 77095 today.',
      'Let Capstone load your plot on time.',
    ],
    startSec: 24,
    endSec: 30,
  },
];

const SCENE_DURATION_SEC = 6;
const TOTAL_DURATION = SCENES.length * SCENE_DURATION_SEC;

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function drawOpenBook(ctx: CanvasRenderingContext2D, x: number, y: number, facing: 1 | -1) {
  ctx.save();
  ctx.translate(x + 4 * facing, y - 6);
  ctx.rotate(-0.18 * facing);

  // Navy hardcover backing
  ctx.fillStyle = '#0A1C2E';
  ctx.strokeStyle = '#0A1C2E';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.roundRect(-20, -13, 40, 26, 2.5);
  ctx.fill();

  // Left white page
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(-18, -11, 17, 22);
  ctx.strokeRect(-18, -11, 17, 22);

  // Right white page
  ctx.fillRect(1, -11, 17, 22);
  ctx.strokeRect(1, -11, 17, 22);

  // Spine seam
  ctx.strokeStyle = '#144B8A';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(0, -12);
  ctx.lineTo(0, 12);
  ctx.stroke();

  // Page ruled lines
  ctx.strokeStyle = '#94A3B8';
  ctx.lineWidth = 1.2;
  for (let i = 0; i < 3; i++) {
    const ly = -6 + i * 5;
    ctx.beginPath();
    ctx.moveTo(-15, ly);
    ctx.lineTo(-4, ly);
    ctx.moveTo(4, ly);
    ctx.lineTo(15, ly);
    ctx.stroke();
  }

  ctx.restore();
}

function drawPen(ctx: CanvasRenderingContext2D, x: number, y: number, angle: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);

  // Bright amber pen barrel for instant visibility
  ctx.fillStyle = '#E08A1E';
  ctx.strokeStyle = '#0A1C2E';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.roundRect(-5, -2.6, 26, 5.2, 1.5);
  ctx.fill();
  ctx.stroke();

  // Pen tip nib
  ctx.fillStyle = '#0A1C2E';
  ctx.beginPath();
  ctx.moveTo(21, -2.4);
  ctx.lineTo(29, 0);
  ctx.lineTo(21, 2.4);
  ctx.closePath();
  ctx.fill();

  // Pen cap band
  ctx.fillStyle = '#144B8A';
  ctx.fillRect(-5, -2.4, 7, 4.8);

  ctx.restore();
}

function drawHostStickman(
  ctx: CanvasRenderingContext2D,
  x: number,
  groundY: number,
  options: {
    lean?: number;
    walkPhase?: number;
    stride?: number;
    leftHand: { x: number; y: number };
    rightHand: { x: number; y: number };
    facing?: 1 | -1;
    shocked?: boolean;
    hatColor?: string;
    talking?: boolean;
    talkPhase?: number;
    holdBookAndPen?: boolean;
    penAngle?: number;
  }
) {
  const {
    lean = 0,
    walkPhase = 0,
    stride = 0,
    leftHand,
    rightHand,
    facing = 1,
    shocked = false,
    hatColor = '#144B8A',
    talking = false,
    talkPhase = 0,
    holdBookAndPen = true,
    penAngle,
  } = options;

  const hipX = x;
  const hipY = groundY - 46;
  const shoulderX = hipX + Math.sin(lean) * 44;
  const shoulderY = hipY - Math.cos(lean) * 44;
  const headBob = talking ? Math.sin(talkPhase * 0.5) * 1.4 : 0;
  const headX = shoulderX + Math.sin(lean * 0.7) * 16;
  const headY = shoulderY - Math.cos(lean * 0.7) * 16 + headBob;

  const strideX = Math.cos(walkPhase) * 18 * stride;
  const liftL = Math.max(0, Math.sin(walkPhase)) * 9 * stride;
  const liftR = Math.max(0, Math.sin(walkPhase + Math.PI)) * 9 * stride;

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Ground shadow
  ctx.fillStyle = 'rgba(10, 28, 46, 0.14)';
  ctx.beginPath();
  ctx.ellipse(hipX, groundY + 3, 22, 5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Legs
  ctx.strokeStyle = '#0A1C2E';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(hipX, hipY);
  ctx.lineTo(hipX - 10 + strideX * 0.4, hipY + 23);
  ctx.lineTo(hipX - 12 + strideX, groundY - liftL);
  ctx.moveTo(hipX, hipY);
  ctx.lineTo(hipX + 10 - strideX * 0.4, hipY + 23);
  ctx.lineTo(hipX + 12 - strideX, groundY - liftR);
  ctx.stroke();

  // Torso
  ctx.lineWidth = 4.6;
  ctx.beginPath();
  ctx.moveTo(hipX, hipY);
  ctx.lineTo(shoulderX, shoulderY);
  ctx.stroke();

  // Back arm (holding open book)
  ctx.lineWidth = 3.8;
  ctx.beginPath();
  ctx.moveTo(shoulderX, shoulderY + 4);
  ctx.lineTo((shoulderX + leftHand.x) / 2 - 4 * facing, (shoulderY + leftHand.y) / 2 + 8);
  ctx.lineTo(leftHand.x, leftHand.y);
  ctx.stroke();

  if (holdBookAndPen) {
    drawOpenBook(ctx, leftHand.x, leftHand.y, facing);
  }

  // Front arm (holding pen)
  ctx.strokeStyle = '#0A1C2E';
  ctx.lineWidth = 3.8;
  ctx.beginPath();
  ctx.moveTo(shoulderX, shoulderY + 4);
  ctx.lineTo((shoulderX + rightHand.x) / 2 - 2 * facing, (shoulderY + rightHand.y) / 2 + 7);
  ctx.lineTo(rightHand.x, rightHand.y);
  ctx.stroke();

  if (holdBookAndPen) {
    const computedPenAngle =
      penAngle ??
      Math.atan2(rightHand.y - (shoulderY + 4), rightHand.x - shoulderX) * 0.55 - 0.35 * facing;
    drawPen(ctx, rightHand.x, rightHand.y, computedPenAngle);
  }

  // Head
  ctx.fillStyle = '#FFFFFF';
  ctx.strokeStyle = '#0A1C2E';
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.arc(headX, headY, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Eye
  ctx.fillStyle = '#0A1C2E';
  const eyeX = headX + 4.5 * facing;
  ctx.beginPath();
  ctx.arc(eyeX, headY - 1.5, 1.8, 0, Math.PI * 2);
  ctx.fill();

  // Animated talking mouth
  if (talking) {
    const openAmt = 0.28 + 0.72 * Math.abs(Math.sin(talkPhase));
    const mouthX = headX + 5 * facing;
    const mouthY = headY + 4.5;
    const mouthRy = 1.6 + openAmt * 3.4;

    ctx.fillStyle = '#0A1C2E';
    ctx.beginPath();
    ctx.ellipse(mouthX, mouthY, 3.8, mouthRy, 0, 0, Math.PI * 2);
    ctx.fill();

    if (openAmt > 0.55) {
      ctx.fillStyle = '#E11D48';
      ctx.beginPath();
      ctx.ellipse(mouthX, mouthY + mouthRy * 0.35, 2.2, mouthRy * 0.35, 0, 0, Math.PI);
      ctx.fill();
    }

    // Pulsing speech waves beside mouth
    const wavePulse = (talkPhase * 0.4) % 1;
    ctx.strokeStyle = `rgba(20, 75, 138, ${0.85 - wavePulse * 0.55})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(headX + 12 * facing, mouthY - 1, 7 + wavePulse * 5, -0.55, 0.55);
    ctx.stroke();

    ctx.strokeStyle = `rgba(20, 75, 138, ${0.55 - wavePulse * 0.4})`;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(headX + 14 * facing, mouthY - 1, 12 + wavePulse * 6, -0.5, 0.5);
    ctx.stroke();
  } else {
    ctx.strokeStyle = '#0A1C2E';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    if (shocked) {
      ctx.arc(headX + 4 * facing, headY + 5, 2.8, 0, Math.PI * 2);
    } else {
      ctx.arc(headX + 4 * facing, headY + 3, 4.2, 0.1, Math.PI - 0.1);
    }
    ctx.stroke();
  }

  // Hard hat
  ctx.fillStyle = hatColor;
  ctx.beginPath();
  ctx.arc(headX, headY - 3.5, 13.6, Math.PI, 0);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = hatColor;
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(headX - 14 * facing, headY - 3.5);
  ctx.lineTo(headX + 17 * facing, headY - 3.5);
  ctx.stroke();

  ctx.restore();
}

function drawSpeechTag(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  text: string,
  accent = false
) {
  ctx.save();
  ctx.font = '600 13px "Plus Jakarta Sans", sans-serif';
  const padX = 12;
  const textW = ctx.measureText(text).width;
  const boxW = textW + padX * 2;
  const boxH = 30;

  ctx.fillStyle = accent ? '#144B8A' : '#FFFFFF';
  ctx.strokeStyle = '#0A1C2E';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.roundRect(x - boxW / 2, y - boxH, boxW, boxH, 6);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = accent ? '#FFFFFF' : '#0A1C2E';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y - boxH / 2 + 1);
  ctx.restore();
}

interface StickmanAdvertProps {
  onNavigate: (view: ViewName, scrollId?: string) => void;
}

export function StickmanAdvert({ onNavigate }: StickmanAdvertProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const [currentSceneIdx, setCurrentSceneIdx] = useState(0);
  const [sceneProgress, setSceneProgress] = useState(0);
  const [voiceOn, setVoiceOn] = useState(true);
  const [audioLoading, setAudioLoading] = useState(false);
  const [audioError, setAudioError] = useState<string | null>(null);
  const [awaitingGesture, setAwaitingGesture] = useState(false);

  const sceneIdxRef = useRef(0);
  const sceneElapsedRef = useRef(0);
  const playingRef = useRef(true);
  const voiceOnRef = useRef(true);
  const awaitingGestureRef = useRef(false);

  const audioElRef = useRef<HTMLAudioElement | null>(null);
  const audioUnlockedRef = useRef(false);
  const audioUrlCacheRef = useRef<Map<number, string>>(new Map());
  const inFlightRef = useRef<Map<number, Promise<string>>>(new Map());

  playingRef.current = isPlaying;
  voiceOnRef.current = voiceOn;
  awaitingGestureRef.current = awaitingGesture;

  const activeScene = SCENES[currentSceneIdx];

  const stopAudio = useCallback(() => {
    const audio = audioElRef.current;
    if (audio) {
      audio.onended = null;
      audio.pause();
      audio.currentTime = 0;
    }
  }, []);

  const fetchSceneAudioUrl = useCallback(async (sceneId: number): Promise<string> => {
    const bundledUrl = BUNDLED_SCENE_AUDIO[sceneId];
    if (bundledUrl) return bundledUrl;

    const cached = audioUrlCacheRef.current.get(sceneId);
    if (cached) return cached;

    const existingPromise = inFlightRef.current.get(sceneId);
    if (existingPromise) return existingPromise;

    const promise = (async () => {
      const response = await fetch(`/api/advert-voice/${sceneId}?v=3`);
      if (!response.ok) {
        let message = 'Unable to load studio voiceover.';
        try {
          const payload = (await response.json()) as { error?: string };
          if (payload.error) message = payload.error;
        } catch {
          // Keep default error message
        }
        throw new Error(message);
      }
      const blob = await response.blob();
      const objectUrl = URL.createObjectURL(blob);
      audioUrlCacheRef.current.set(sceneId, objectUrl);
      return objectUrl;
    })();

    inFlightRef.current.set(sceneId, promise);
    try {
      return await promise;
    } finally {
      inFlightRef.current.delete(sceneId);
    }
  }, []);

  // Synchronize studio WAV playback with active scene whenever voiceOn + isPlaying are active
  useEffect(() => {
    let cancelled = false;

    if (!voiceOn || !isPlaying) {
      stopAudio();
      setAudioLoading(false);
      setAwaitingGesture(false);
      awaitingGestureRef.current = false;
      return;
    }

    const playSceneVoice = async () => {
      setAudioError(null);
      try {
        const bundledUrl = BUNDLED_SCENE_AUDIO[currentSceneIdx];
        let url = bundledUrl;
        if (!url) {
          setAudioLoading(true);
          url = await fetchSceneAudioUrl(currentSceneIdx);
        }
        if (cancelled || !voiceOnRef.current || !playingRef.current) return;

        // Warm next scene asset silently so transitions feel instant
        const nextIdx = (currentSceneIdx + 1) % SCENES.length;
        const nextBundled = BUNDLED_SCENE_AUDIO[nextIdx];
        if (nextBundled) {
          void fetch(nextBundled).catch(() => {});
        } else {
          void fetchSceneAudioUrl(nextIdx).catch(() => {});
        }

        if (!audioElRef.current) {
          audioElRef.current = new Audio();
        }
        const audio = audioElRef.current;
        audio.onended = null;
        audio.src = url;
        audio.currentTime = 0;

        audio.onended = () => {
          if (cancelled || !voiceOnRef.current || !playingRef.current) return;
          const next = (sceneIdxRef.current + 1) % SCENES.length;
          sceneIdxRef.current = next;
          sceneElapsedRef.current = 0;
          setCurrentSceneIdx(next);
          setSceneProgress(0);
        };

        setAudioLoading(false);
        await audio.play();
        if (!cancelled) {
          audioUnlockedRef.current = true;
          awaitingGestureRef.current = false;
          setAwaitingGesture(false);
          sceneElapsedRef.current = 0;
        }
      } catch (err) {
        if (cancelled) return;
        setAudioLoading(false);
        if (err instanceof Error && err.name === 'AbortError') {
          return;
        }
        if (err instanceof Error && err.name === 'NotAllowedError') {
          awaitingGestureRef.current = true;
          setAwaitingGesture(true);
          return;
        }
        setAudioError(
          err instanceof Error ? err.message : 'Studio voiceover could not play.'
        );
        setVoiceOn(false);
      }
    };

    void playSceneVoice();

    return () => {
      cancelled = true;
      stopAudio();
    };
  }, [voiceOn, isPlaying, currentSceneIdx, fetchSceneAudioUrl, stopAudio]);

  // Eagerly create and unlock the persistent Audio element on the visitor's first interaction
  useEffect(() => {
    if (!audioElRef.current) {
      audioElRef.current = new Audio();
    }

    const unlockOnGesture = () => {
      if (audioUnlockedRef.current) return;
      const audio = audioElRef.current;
      if (!audio) return;

      if (audio.src && audio.src !== SILENT_WAV) {
        if (voiceOnRef.current && playingRef.current && audio.paused) {
          audio.currentTime = 0;
          sceneElapsedRef.current = 0;
          void audio
            .play()
            .then(() => {
              audioUnlockedRef.current = true;
              awaitingGestureRef.current = false;
              setAwaitingGesture(false);
            })
            .catch(() => {
              awaitingGestureRef.current = true;
              setAwaitingGesture(true);
            });
        }
        return;
      }

      // Bless this HTMLAudioElement synchronously while scene audio initializes
      audio.src = SILENT_WAV;
      void audio
        .play()
        .then(() => {
          audio.pause();
          audio.currentTime = 0;
          audioUnlockedRef.current = true;
          awaitingGestureRef.current = false;
          setAwaitingGesture(false);
        })
        .catch(() => {});
    };

    window.addEventListener('click', unlockOnGesture, { passive: true });
    window.addEventListener('touchend', unlockOnGesture, { passive: true });
    window.addEventListener('pointerdown', unlockOnGesture, { passive: true });
    window.addEventListener('keydown', unlockOnGesture, { passive: true });

    return () => {
      window.removeEventListener('click', unlockOnGesture);
      window.removeEventListener('touchend', unlockOnGesture);
      window.removeEventListener('pointerdown', unlockOnGesture);
      window.removeEventListener('keydown', unlockOnGesture);
    };
  }, []);

  // Clean up cached Blob URLs on unmount
  useEffect(() => {
    const cache = audioUrlCacheRef.current;
    return () => {
      stopAudio();
      cache.forEach((url) => URL.revokeObjectURL(url));
      cache.clear();
    };
  }, [stopAudio]);

  // 60fps Canvas Storyboard Animation Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setIsPlaying(false);
    }

    let rafId = 0;
    let lastTs = performance.now();
    let uiSyncAccumulator = 0;

    const drawStage = (now: number) => {
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;

      if (playingRef.current && !prefersReduced) {
        sceneElapsedRef.current += dt;

        // When voiceover is silent or waiting for first browser gesture, advance every 6 seconds.
        // Once voiceover is playing, audio.onended triggers the scene advance so lines never clip.
        if ((!voiceOnRef.current || awaitingGestureRef.current) && sceneElapsedRef.current >= SCENE_DURATION_SEC) {
          const next = (sceneIdxRef.current + 1) % SCENES.length;
          sceneIdxRef.current = next;
          sceneElapsedRef.current = 0;
          setCurrentSceneIdx(next);
        }

        uiSyncAccumulator += dt;
        if (uiSyncAccumulator > 0.08) {
          uiSyncAccumulator = 0;
          const pct =
            voiceOnRef.current && !awaitingGestureRef.current && audioElRef.current?.duration
              ? clamp01(audioElRef.current.currentTime / audioElRef.current.duration)
              : clamp01(sceneElapsedRef.current / SCENE_DURATION_SEC);
          setSceneProgress(pct);
        }
      }

      const rect = canvas.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) {
        rafId = requestAnimationFrame(drawStage);
        return;
      }

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const targetW = Math.floor(rect.width * dpr);
      const targetH = Math.floor(rect.height * dpr);
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, rect.width, rect.height);

      const scale = Math.min(rect.width / 800, rect.height / 360);
      const offsetX = (rect.width - 800 * scale) / 2;
      const offsetY = (rect.height - 360 * scale) / 2;
      ctx.translate(offsetX, offsetY);
      ctx.scale(scale, scale);

      const sceneIdx = sceneIdxRef.current;
      // Smoothly loop local animation inside the current scene if voice line runs slightly past 6s
      const audioDuration =
        voiceOnRef.current && audioElRef.current?.duration && Number.isFinite(audioElRef.current.duration)
          ? audioElRef.current.duration
          : SCENE_DURATION_SEC;
      const localT = clamp01(sceneElapsedRef.current / Math.max(SCENE_DURATION_SEC, audioDuration));
      const groundY = 306;

      // Ground line
      ctx.strokeStyle = '#0A1C2E';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(30, groundY);
      ctx.lineTo(770, groundY);
      ctx.stroke();

      ctx.fillStyle = '#466584';
      ctx.font = '600 12px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(`Scene 0${sceneIdx + 1} / 05`, 36, 36);

      const talkPhase = (now / 1000) * 14;
      const isTalking = playingRef.current;

      if (sceneIdx === 0) {
        const tapProgress = clamp01(localT * 1.45);
        const broken = localT > 0.36;
        const blockX = 450;
        const blockY = groundY - 46;
        const gestureY = Math.sin(talkPhase * 0.4) * 10;

        drawHostStickman(ctx, 250, groundY, {
          lean: broken ? -0.14 : 0.14,
          leftHand: { x: 284, y: groundY - 64 },
          rightHand: broken
            ? { x: 310, y: groundY - 88 + gestureY }
            : { x: lerp(305, blockX - 16, tapProgress), y: groundY - 58 },
          facing: 1,
          shocked: broken,
          hatColor: '#144B8A',
          talking: isTalking,
          talkPhase,
          holdBookAndPen: true,
        });

        if (!broken) {
          ctx.fillStyle = '#D6D0C4';
          ctx.strokeStyle = '#0A1C2E';
          ctx.lineWidth = 2.2;
          ctx.fillRect(blockX, blockY, 92, 46);
          ctx.strokeRect(blockX, blockY, 92, 46);
          drawSpeechTag(ctx, 496, blockY - 14, 'Weak yard mix?');
        } else {
          const fallT = clamp01((localT - 0.36) * 2.2);
          ctx.fillStyle = '#C7BFB1';
          ctx.strokeStyle = '#0A1C2E';
          ctx.lineWidth = 1.8;
          ctx.save();
          ctx.translate(blockX + 16 - fallT * 12, groundY - 14);
          ctx.rotate(-0.4 * fallT);
          ctx.fillRect(-16, -12, 32, 24);
          ctx.strokeRect(-16, -12, 32, 24);
          ctx.restore();

          ctx.save();
          ctx.translate(blockX + 74 + fallT * 16, groundY - 12);
          ctx.rotate(0.5 * fallT);
          ctx.fillRect(-18, -10, 36, 20);
          ctx.strokeRect(-18, -10, 36, 20);
          ctx.restore();

          for (let i = 0; i < 4; i++) {
            ctx.fillStyle = `rgba(100, 116, 139, ${(1 - fallT) * 0.35})`;
            ctx.beginPath();
            ctx.arc(
              blockX + 20 + i * 18,
              groundY - 24 - fallT * 24 - (i % 2) * 10,
              10 + fallT * 10,
              0,
              Math.PI * 2
            );
            ctx.fill();
          }

          drawSpeechTag(ctx, 250, groundY - 128, 'Haba! Scattered to sand!');
        }
      } else if (sceneIdx === 1) {
        const wave = Math.sin(localT * Math.PI * 8);
        drawHostStickman(ctx, 200, groundY, {
          lean: 0.08,
          leftHand: { x: 234, y: groundY - 64 },
          rightHand: { x: 274, y: groundY - 82 + wave * 11 },
          facing: 1,
          hatColor: '#144B8A',
          talking: isTalking,
          talkPhase,
          holdBookAndPen: true,
        });

        const sx = 380;
        for (let r = 0; r < 3; r++) {
          for (let c = 0; c < 3; c++) {
            const bx = sx + c * 64 + (r % 2 === 1 ? 14 : 0);
            const by = groundY - 32 - r * 32;
            const isCap = r === 2 && c === 1;
            ctx.fillStyle = isCap ? '#144B8A' : '#E5E1D8';
            ctx.strokeStyle = '#0A1C2E';
            ctx.lineWidth = 2;
            ctx.fillRect(bx, by, 60, 30);
            ctx.strokeRect(bx, by, 60, 30);
          }
        }

        for (let d = 0; d < 6; d++) {
          const dropPhase = (localT * 4 + d * 0.17) % 1;
          const dx = sx + 22 + d * 32;
          const dy = 110 + dropPhase * 95;
          ctx.strokeStyle = 'rgba(20, 75, 138, 0.65)';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(dx, dy);
          ctx.lineTo(dx - 2, dy + 9);
          ctx.stroke();
        }

        drawSpeechTag(ctx, 480, 96, '7 day wet cure · ₦650 to ₦1,050', true);
      } else if (sceneIdx === 2) {
        const rollT = clamp01(localT * 1.35);
        const ringX = lerp(310, 490, rollT);
        const ringAngle = (ringX - 310) / 36;
        const pointWave = Math.sin(talkPhase * 0.45) * 9;

        // Presenter stickman visibly holding book and pen while talking
        drawHostStickman(ctx, 135, groundY, {
          lean: 0.06,
          leftHand: { x: 168, y: groundY - 64 },
          rightHand: { x: 205, y: groundY - 78 + pointWave },
          facing: 1,
          hatColor: '#144B8A',
          talking: isTalking,
          talkPhase,
          holdBookAndPen: true,
        });

        // Site helper rolling the steel-reinforced ring
        drawHostStickman(ctx, ringX - 54, groundY, {
          lean: rollT < 1 ? 0.22 : 0.04,
          walkPhase: rollT * Math.PI * 6,
          stride: rollT < 1 ? 1 : 0,
          leftHand: { x: ringX - 28, y: groundY - 56 },
          rightHand: { x: ringX - 20, y: groundY - 46 },
          facing: 1,
          hatColor: '#64748B',
          talking: false,
          holdBookAndPen: false,
        });

        ctx.save();
        ctx.translate(ringX, groundY - 38);
        ctx.rotate(ringAngle);
        ctx.fillStyle = '#DDD8CE';
        ctx.strokeStyle = '#0A1C2E';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.arc(0, 0, 38, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.strokeStyle = '#144B8A';
        ctx.lineWidth = 2;
        ctx.setLineDash([5, 5]);
        ctx.beginPath();
        ctx.arc(0, 0, 29, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = '#F4F3EF';
        ctx.strokeStyle = '#0A1C2E';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(0, 0, 21, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();

        ctx.fillStyle = '#E5E1D8';
        ctx.strokeStyle = '#0A1C2E';
        ctx.lineWidth = 2.2;
        ctx.fillRect(585, groundY - 124, 96, 60);
        ctx.strokeRect(585, groundY - 124, 96, 60);
        ctx.fillRect(585, groundY - 62, 96, 60);
        ctx.strokeRect(585, groundY - 62, 96, 60);

        drawSpeechTag(ctx, 633, groundY - 142, 'Interlocking collar · ₦35,250', true);
      } else if (sceneIdx === 3) {
        const pulse = Math.sin(localT * Math.PI * 6);
        drawHostStickman(ctx, 195, groundY, {
          lean: 0.08,
          leftHand: { x: 228, y: groundY - 64 },
          rightHand: { x: 302, y: groundY - 114 + pulse * 10 },
          facing: 1,
          hatColor: '#144B8A',
          talking: isTalking,
          talkPhase,
          holdBookAndPen: true,
        });

        ctx.fillStyle = '#FFFFFF';
        ctx.strokeStyle = '#0A1C2E';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.roundRect(330, 86, 320, 190, 8);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#0A1C2E';
        ctx.fillRect(330, 86, 320, 34);
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '700 13px "Plus Jakarta Sans", sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText('Capstone Block Calculator', 348, 108);

        const counted = Math.round(lerp(120, 1850, clamp01(localT * 1.4)) / 10) * 10;
        ctx.fillStyle = '#144B8A';
        ctx.font = '800 32px "Plus Jakarta Sans", sans-serif';
        ctx.fillText(`${counted.toLocaleString('en-NG')} blocks`, 352, 168);

        ctx.fillStyle = '#525E6B';
        ctx.font = '500 13px "Plus Jakarta Sans", sans-serif';
        ctx.fillText('Full Plot Perimeter · 10 courses', 352, 194);

        ctx.fillStyle = '#144B8A';
        ctx.beginPath();
        ctx.roundRect(352, 218, 220, 36, 5);
        ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '700 13px "Plus Jakarta Sans", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('Send Quote to WhatsApp', 462, 241);
      } else {
        const driveT = clamp01(localT * 1.15);
        const truckX = lerp(290, 690, driveT);
        const wheelAngle = (truckX - 290) / 20;
        const bounce = Math.sin(driveT * Math.PI * 10) * 2;
        const waveY = Math.sin(localT * Math.PI * 12) * 11;

        drawHostStickman(ctx, 150, groundY, {
          lean: 0.04,
          leftHand: { x: 184, y: groundY - 64 },
          rightHand: { x: 205, y: groundY - 102 + waveY },
          facing: 1,
          hatColor: '#144B8A',
          talking: isTalking,
          talkPhase,
          holdBookAndPen: true,
        });

        ctx.save();
        ctx.translate(truckX, groundY + bounce);

        ctx.fillStyle = '#0A1C2E';
        ctx.fillRect(0, -40, 260, 10);

        ctx.fillStyle = '#CBD5E1';
        ctx.strokeStyle = '#0A1C2E';
        ctx.lineWidth = 2.4;
        ctx.fillRect(0, -48, 175, 10);
        ctx.strokeRect(0, -48, 175, 10);

        ctx.fillStyle = '#0A1C2E';
        ctx.fillRect(10, -47, 152, 16);
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '700 10px "Plus Jakarta Sans", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('CAPSTONE BLOCK INDUSTRY', 86, -35.5);

        for (let i = 0; i < 6; i++) {
          ctx.fillStyle = i === 4 ? '#144B8A' : '#E5E1D8';
          ctx.strokeStyle = '#0A1C2E';
          ctx.lineWidth = 1.8;
          ctx.fillRect(16 + (i % 3) * 34, -68 - Math.floor(i / 3) * 18, 30, 16);
          ctx.strokeRect(16 + (i % 3) * 34, -68 - Math.floor(i / 3) * 18, 30, 16);
        }

        ctx.fillStyle = '#144B8A';
        ctx.strokeStyle = '#0A1C2E';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(182, -40);
        ctx.lineTo(182, -96);
        ctx.lineTo(232, -96);
        ctx.lineTo(258, -68);
        ctx.lineTo(260, -40);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#EAF1F8';
        ctx.beginPath();
        ctx.moveTo(214, -90);
        ctx.lineTo(228, -90);
        ctx.lineTo(246, -68);
        ctx.lineTo(214, -68);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        [44, 134, 224].forEach((wx) => {
          ctx.save();
          ctx.translate(wx, -18 - bounce * 0.6);
          ctx.rotate(wheelAngle);
          ctx.fillStyle = '#0A1C2E';
          ctx.beginPath();
          ctx.arc(0, 0, 18, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#E5E1D8';
          ctx.beginPath();
          ctx.arc(0, 0, 8.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#0A1C2E';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(-8.5, 0);
          ctx.lineTo(8.5, 0);
          ctx.moveTo(0, -8.5);
          ctx.lineTo(0, 8.5);
          ctx.stroke();
          ctx.restore();
        });
        ctx.restore();

        drawSpeechTag(ctx, 165, groundY - 125, 'On the way to your plot!', true);
      }

      ctx.restore();
      rafId = requestAnimationFrame(drawStage);
    };

    rafId = requestAnimationFrame(drawStage);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const jumpToScene = (sceneIdx: number) => {
    sceneIdxRef.current = sceneIdx;
    sceneElapsedRef.current = 0;
    setCurrentSceneIdx(sceneIdx);
    setSceneProgress(0);
    setIsPlaying(true);
  };

  const handleRestart = () => {
    sceneIdxRef.current = 0;
    sceneElapsedRef.current = 0;
    setCurrentSceneIdx(0);
    setSceneProgress(0);
    setIsPlaying(true);
  };

  const handleToggleVoice = () => {
    setAudioError(null);
    if (voiceOn && awaitingGesture) {
      awaitingGestureRef.current = false;
      setAwaitingGesture(false);
      if (audioElRef.current?.src && audioElRef.current.paused) {
        audioElRef.current.currentTime = 0;
        sceneElapsedRef.current = 0;
        void audioElRef.current.play().catch(() => {});
      }
      if (!isPlaying) setIsPlaying(true);
      return;
    }
    setVoiceOn((v) => {
      const next = !v;
      if (next && !isPlaying) {
        setIsPlaying(true);
      }
      return next;
    });
  };

  const overallProgressPct =
    ((currentSceneIdx + sceneProgress) / SCENES.length) * 100;

  return (
    <section
      id="advert"
      className="border-b border-yard-rule bg-yard-paper py-16 lg:py-20"
      aria-labelledby="advert-heading"
    >
      <div className="mx-auto max-w-6xl px-6">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <p className="text-sm font-medium text-yard-steel">
              {TOTAL_DURATION} second animated site guide
            </p>
            <h2
              id="advert-heading"
              className="mt-1 font-display text-3xl font-bold text-yard-navy sm:text-4xl"
            >
              See how Capstone works
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleToggleVoice}
              className={`inline-flex items-center gap-2 rounded-md px-4 py-2 text-xs font-semibold transition-colors ${
                voiceOn
                  ? 'bg-yard-cobalt text-white hover:bg-yard-navy'
                  : 'border border-yard-cobalt bg-yard-paper text-yard-cobalt hover:bg-yard-cobalt hover:text-white'
              }`}
            >
              {audioLoading ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                  Loading Voice...
                </>
              ) : voiceOn && awaitingGesture ? (
                <>
                  <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Tap to Unmute Voice
                </>
              ) : voiceOn ? (
                <>
                  <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Studio Voiceover On
                </>
              ) : (
                <>
                  <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
                  Voiceover Off
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => setIsPlaying((p) => !p)}
              className="inline-flex items-center gap-2 rounded-md bg-yard-navy px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-yard-cobalt"
            >
              {isPlaying ? (
                <>
                  <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                  Pause
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5" aria-hidden="true" />
                  Play
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleRestart}
              className="inline-flex items-center gap-1.5 rounded-md border border-yard-rule bg-yard-stone px-3.5 py-2 text-xs font-semibold text-yard-navy transition-colors hover:border-yard-steel"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Replay
            </button>
          </div>
        </div>

        {audioError && (
          <div
            role="alert"
            className="mt-4 rounded-md border border-amber-300 bg-amber-50 px-4 py-2.5 text-xs font-medium text-amber-900"
          >
            {audioError}
          </div>
        )}

        {/* Theater Stage */}
        <div className="mt-8 overflow-hidden border border-yard-rule bg-yard-stone">
          <div className="grid lg:grid-cols-12">
            <div className="concrete-grain relative aspect-[16/8] w-full bg-yard-stone lg:col-span-8">
              <canvas
                ref={canvasRef}
                className="block h-full w-full"
                aria-label="Animated stickman advert explaining Capstone Block Industry blocks, well rings, calculator and delivery"
              />
              {voiceOn && awaitingGesture && !audioLoading && (
                <button
                  type="button"
                  onClick={handleToggleVoice}
                  className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-md bg-yard-cobalt px-3 py-1.5 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-yard-navy"
                >
                  <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Tap anywhere for voiceover
                </button>
              )}
            </div>

            <div className="flex flex-col justify-between border-t border-yard-rule bg-yard-paper p-6 lg:col-span-4 lg:border-l lg:border-t-0 lg:p-8">
              <div>
                <div className="text-xs font-semibold text-yard-cobalt">
                  {activeScene.title}
                </div>
                <h3 className="mt-2 font-display text-2xl font-bold leading-snug text-yard-navy">
                  {activeScene.headline}
                </h3>
                <p className="mt-4 text-sm leading-relaxed text-yard-muted">
                  {activeScene.captionLines.map((line, idx) => (
                    <span key={line}>
                      {idx > 0 && <br />}
                      {line}
                    </span>
                  ))}
                </p>
              </div>

              <div className="mt-6 flex flex-wrap gap-3 border-t border-yard-rule pt-5">
                <button
                  type="button"
                  onClick={() => onNavigate('calculator')}
                  className="inline-flex items-center gap-1.5 rounded-md border border-yard-navy px-4 py-2 text-xs font-semibold text-yard-navy transition-colors hover:bg-yard-navy hover:text-white"
                >
                  Open Calculator
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('quote')}
                  className="inline-flex items-center gap-1.5 rounded-md bg-yard-cobalt px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-yard-navy"
                >
                  Request Quote
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="h-1.5 w-full bg-yard-mortar">
            <svg
              viewBox="0 0 1000 6"
              preserveAspectRatio="none"
              className="block h-full w-full"
              aria-hidden="true"
            >
              <rect x="0" y="0" width={overallProgressPct * 10} height="6" fill="#144B8A" />
            </svg>
          </div>

          {/* Clickable 5 Chapter Strip */}
          <div className="grid divide-y divide-yard-rule border-t border-yard-rule bg-yard-paper sm:grid-cols-5 sm:divide-x sm:divide-y-0">
            {SCENES.map((scene) => {
              const active = scene.id === currentSceneIdx;
              return (
                <button
                  key={scene.id}
                  type="button"
                  onClick={() => jumpToScene(scene.id)}
                  className={`px-4 py-3 text-left text-xs font-semibold transition-colors ${
                    active
                      ? 'bg-yard-navy text-white'
                      : 'text-yard-muted hover:bg-yard-stone hover:text-yard-navy'
                  }`}
                >
                  {scene.title}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
