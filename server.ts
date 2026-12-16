import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;
const isProduction = process.env.NODE_ENV === 'production';

// Audio generation requires v1beta
const audioAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  apiVersion: 'v1beta',
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

interface ScriptLine {
  speaker: 'Announcer' | 'Builder';
  style: string;
  text: string;
}

const ADVERT_SCRIPTS: Record<number, ScriptLine[]> = {
  0: [
    {
      speaker: 'Builder',
      style: 'Authentic Nigerian Lagos English accent, shocked excited Lagos site builder shouting with disbelief and big energy',
      text: 'Builder: Haba! Look at this block I bought down the road! <gasp> Just one small tap and everything scattered straight to sand!',
    },
    {
      speaker: 'Announcer',
      style: 'Authentic Nigerian Lagos English accent, explosive high energy Nigerian commercial radio hype host, loud charismatic punchy delivery',
      text: 'Announcer: My people, stop wasting your hard earned money on weak blocks! Build with real strength from day one!',
    },
  ],
  1: [
    {
      speaker: 'Announcer',
      style: 'Authentic Nigerian Lagos English accent, booming enthusiastic Nigerian commercial host, joyful, fast paced and persuasive',
      text: 'Announcer: <breath> Welcome to Capstone Block Industry right here in Elesekan, Ibeju-Lekki! Heavy 6 inch and 9 inch solid and hollow blocks starting at 650 Naira!',
    },
    {
      speaker: 'Builder',
      style: 'Authentic Nigerian Lagos English accent, hyped up Lagos contractor speaking proudly with big energy',
      text: 'Builder: |Yeah| Washed river sand, full cement and watered steady for seven full days! Omo, this one na proper concrete!',
    },
  ],
  2: [
    {
      speaker: 'Announcer',
      style: 'Authentic Nigerian Lagos English accent, punchy energetic Lagos commercial presenter with strong rhythm and excitement',
      text: 'Announcer: Digging a water well, soakaway or deep septic pit? Roll in our steel reinforced well rings at 35,250 Naira!',
    },
    {
      speaker: 'Builder',
      style: 'Authentic Nigerian Lagos English accent, lively confident Lagos site engineer',
      text: 'Builder: That interlocking collar locks tight sharp sharp so coastal sand stays out for years!',
    },
  ],
  3: [
    {
      speaker: 'Builder',
      style: 'Authentic Nigerian Lagos English accent, curious upbeat Lagos homeowner planning a plot fence',
      text: 'Builder: Wait o! How do I calculate the exact blocks my plot fence will need?',
    },
    {
      speaker: 'Announcer',
      style: 'Authentic Nigerian Lagos English accent, rapid fire high energy Nigerian commercial announcer driving urgent action',
      text: 'Announcer: Just tap the Block Calculator right here on this website! Get your exact count in seconds and send your bill straight to WhatsApp!',
    },
  ],
  4: [
    {
      speaker: 'Announcer',
      style: 'Authentic Nigerian Lagos English accent, grand finale Nigerian commercial hype voice, thrilling, warm and urgent call to action',
      text: 'Announcer: <breath> Tippers and flatbeds leave Elesekan every single day across Awoyaya, Sangotedo and the whole Lekki corridor!',
    },
    {
      speaker: 'Builder',
      style: 'Authentic Nigerian Lagos English accent, ecstatic ready to order Lagos site boss',
      text: 'Builder: No dulling! Tap Request Quote right now or call 0703 536 77095 and let Capstone load your site today!',
    },
  ],
};

const CACHE_VERSION = 'v3';
const VOICE_CACHE_DIR = path.join(__dirname, '.voice-cache');
const audioCache = new Map<number, Buffer>();
const inFlightCache = new Map<number, Promise<Buffer>>();
let flashTtsQuotaExhausted = false;

const LITE_NIGERIAN_STYLES: Record<number, string> = {
  0: 'Authentic Nigerian Lagos English accent, shocked excited Lagos site builder then booming Nigerian radio commercial host, huge energy and punchy rhythm',
  1: 'Authentic Nigerian Lagos English accent, joyful booming Lagos commercial presenter speaking fast with pride and big sales energy',
  2: 'Authentic Nigerian Lagos English accent, confident punchy Lagos contractor and commercial host with upbeat rhythm',
  3: 'Authentic Nigerian Lagos English accent, rapid fire energetic Lagos commercial host driving urgent customer action',
  4: 'Authentic Nigerian Lagos English accent, grand finale Nigerian commercial hype voice, thrilling, warm and urgent call to action',
};

function getDiskCachePath(sceneId: number): string {
  return path.join(VOICE_CACHE_DIR, `scene-${sceneId}-${CACHE_VERSION}.wav`);
}

function readDiskCache(sceneId: number): Buffer | null {
  const filename = `scene-${sceneId}-${CACHE_VERSION}.wav`;
  const candidatePaths = [
    path.join(__dirname, 'dist', 'audio', 'advert', filename),
    path.join(__dirname, 'public', 'audio', 'advert', filename),
    getDiskCachePath(sceneId),
  ];

  for (const filePath of candidatePaths) {
    try {
      if (fs.existsSync(filePath)) {
        const data = fs.readFileSync(filePath);
        if (data.length > 44) {
          return data;
        }
      }
    } catch {
      // Try next location
    }
  }
  return null;
}

function writeDiskCache(sceneId: number, wavBuffer: Buffer): void {
  try {
    fs.mkdirSync(VOICE_CACHE_DIR, { recursive: true });
    fs.writeFileSync(getDiskCachePath(sceneId), wavBuffer);
  } catch {
    // Non-fatal if filesystem cache write fails
  }
}

function stripScreenplayTags(lines: ScriptLine[]): string {
  return lines
    .map((line) =>
      line.text
        .replace(/^(Announcer|Builder):\s*/i, '')
        .replace(/<[^>]+>/g, '')
        .replace(/\|([^|]+)\|/g, '$1')
        .replace(/\s+/g, ' ')
        .trim()
    )
    .join(' ');
}

function isRateLimitError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err);
  return msg.includes('429') || msg.toLowerCase().includes('rate limit') || msg.toLowerCase().includes('quota');
}

async function callFlashTts(lines: ScriptLine[]): Promise<Buffer> {
  const inputBlocks = lines.map((line) => ({
    type: 'text' as const,
    text: line.text,
    annotations: [
      {
        type: 'speech_metadata' as const,
        speaker: line.speaker,
        style: line.style,
      },
    ],
  }));

  const ttsPayload = {
    model: 'gemini-3.8-flash-tts',
    input: inputBlocks,
    response_format: { type: 'audio' },
    generation_config: {
      speech_config: {
        speakers: [
          {
            speaker: 'Announcer',
            voice: 'Fenrir',
          },
          {
            speaker: 'Builder',
            voice: 'Puck',
          },
        ],
      },
    },
    store: false,
  };

  const interaction = await audioAi.interactions.create(
    ttsPayload as unknown as Parameters<typeof audioAi.interactions.create>[0]
  );

  const audio =
    interaction && typeof interaction === 'object' && 'output_audio' in interaction
      ? (interaction as { output_audio?: { data?: string } }).output_audio
      : undefined;
  if (!audio?.data) {
    throw new Error('TTS model returned no audio output');
  }

  return Buffer.from(audio.data, 'base64');
}

async function callLiteTts(sceneId: number, lines: ScriptLine[]): Promise<Buffer> {
  const cleanText = stripScreenplayTags(lines);
  const style = LITE_NIGERIAN_STYLES[sceneId] ?? LITE_NIGERIAN_STYLES[0];

  const litePayload = {
    model: 'gemini-3.8-flash-lite-tts',
    input: [
      {
        type: 'text' as const,
        text: cleanText,
        annotations: [
          {
            type: 'speech_metadata' as const,
            style,
          },
        ],
      },
    ],
    response_format: { type: 'audio' },
    generation_config: {
      speech_config: [
        {
          language: 'en-US',
          voice: 'Fenrir',
        },
      ],
    },
    store: false,
  };

  const interaction = await audioAi.interactions.create(
    litePayload as unknown as Parameters<typeof audioAi.interactions.create>[0]
  );

  const audio =
    interaction && typeof interaction === 'object' && 'output_audio' in interaction
      ? (interaction as { output_audio?: { data?: string } }).output_audio
      : undefined;
  if (!audio?.data) {
    throw new Error('TTS lite model returned no audio output');
  }

  return Buffer.from(audio.data, 'base64');
}

async function synthesizeSceneAudio(sceneId: number): Promise<Buffer> {
  const memCached = audioCache.get(sceneId);
  if (memCached) {
    return memCached;
  }

  const diskCached = readDiskCache(sceneId);
  if (diskCached) {
    audioCache.set(sceneId, diskCached);
    return diskCached;
  }

  const pending = inFlightCache.get(sceneId);
  if (pending) {
    return pending;
  }

  const lines = ADVERT_SCRIPTS[sceneId];
  if (!lines) {
    throw new Error('Unknown advert scene');
  }

  const task = (async () => {
    let wavBuffer: Buffer;
    if (!flashTtsQuotaExhausted) {
      try {
        wavBuffer = await callFlashTts(lines);
      } catch (err) {
        if (isRateLimitError(err)) {
          flashTtsQuotaExhausted = true;
          console.warn('gemini-3.8-flash-tts Free Tier limit reached, switching to gemini-3.8-flash-lite-tts.');
        } else {
          console.warn('gemini-3.8-flash-tts error, trying gemini-3.8-flash-lite-tts:', err);
        }
        wavBuffer = await callLiteTts(sceneId, lines);
      }
    } else {
      wavBuffer = await callLiteTts(sceneId, lines);
    }

    audioCache.set(sceneId, wavBuffer);
    writeDiskCache(sceneId, wavBuffer);
    return wavBuffer;
  })();

  inFlightCache.set(sceneId, task);
  try {
    return await task;
  } finally {
    inFlightCache.delete(sceneId);
  }
}

async function startServer() {
  const app = express();
  app.use(express.json());

  app.get('/api/advert-voice/:sceneId', async (req, res) => {
    const sceneId = Number.parseInt(req.params.sceneId, 10);
    if (!Number.isInteger(sceneId) || sceneId < 0 || sceneId > 4) {
      res.status(400).json({ error: 'Invalid sceneId. Expected 0 to 4.' });
      return;
    }

    const memOrDisk = audioCache.get(sceneId) ?? readDiskCache(sceneId);
    if (memOrDisk) {
      audioCache.set(sceneId, memOrDisk);
      res.setHeader('Content-Type', 'audio/wav');
      res.setHeader('Cache-Control', 'public, max-age=3600');
      res.send(memOrDisk);
      return;
    }

    if (!process.env.GEMINI_API_KEY) {
      res.status(503).json({ error: 'GEMINI_API_KEY is not configured on the server.' });
      return;
    }

    try {
      const wavBuffer = await synthesizeSceneAudio(sceneId);
      res.setHeader('Content-Type', 'audio/wav');
      res.setHeader('Cache-Control', 'public, max-age=3600');
      res.send(wavBuffer);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to generate voiceover audio.';
      console.error('Advert voice synthesis error:', err);
      res.status(502).json({ error: message });
    }
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.use((_req, res) => {
      const indexHtml = path.join(distDir, 'index.html');
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Capstone server running at http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Server startup failed:', err);
  process.exit(1);
});
