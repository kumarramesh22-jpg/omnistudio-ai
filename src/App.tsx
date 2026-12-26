import React, { useState, useRef, useEffect } from 'react';
import {
  Play,
  Download,
  Sparkles,
  Users,
  BookOpen,
  Film,
  Volume2,
  Coins,
  CheckCircle2,
  Loader2,
  Languages,
  Clock,
  Plus,
  Video,
  UserCheck,
  Mic,
  X,
  Upload,
  Edit3,
  Image as ImageIcon,
  QrCode,
  ShieldCheck,
  Copy,
  Check,
  Wand2,
  Database,
} from 'lucide-react';

type VideoMode = 'story' | 'cafe' | 'classroom';

interface Character {
  id: string;
  name: string;
  role: string;
  gender: 'Female' | 'Male';
  age: 'Child' | 'Young Adult' | 'Middle-Aged' | 'Elderly';
  avatarBg: string;
  stageAccent: string;
  initials: string;
  defaultTone: string;
  customPhoto?: string;
}

interface GeneratedVideo {
  id: string;
  title: string;
  mode: VideoMode;
  language: string;
  durationSec: number;
  creditsUsed: number;
  downloadUrl: string;
  createdAt: string;
}

interface CreditPack {
  id: string;
  label: string;
  credits: number;
  priceINR: number;
}

const UPI_ID = 'kumarramesh22-6@oksbi';
const MERCHANT_NAME = 'OmniStudio AI';

const CREDIT_PACKS: CreditPack[] = [
  { id: 'starter', label: 'Starter Pack (2 Mins Video)', credits: 60, priceINR: 59 },
  { id: 'creator', label: 'Creator Pack (10 Mins Video)', credits: 300, priceINR: 249 },
  { id: 'academy', label: 'Academy Pack (30 Mins Video)', credits: 900, priceINR: 699 },
];

const DEFAULT_CHARACTERS: Character[] = [
  {
    id: 'grandma',
    name: 'Grandmother',
    role: 'Bedtime Storyteller',
    gender: 'Female',
    age: 'Elderly',
    avatarBg: 'bg-gradient-to-br from-amber-500 to-rose-500',
    stageAccent: '#f59e0b',
    initials: 'GM',
    defaultTone: 'Warm Storytelling',
  },
  {
    id: 'lady-teacher',
    name: 'Lady Teacher',
    role: 'Academic Presenter',
    gender: 'Female',
    age: 'Middle-Aged',
    avatarBg: 'bg-gradient-to-br from-emerald-500 to-teal-600',
    stageAccent: '#10b981',
    initials: 'LT',
    defaultTone: 'Clear Teacher',
  },
  {
    id: 'gent-teacher',
    name: 'Gent Teacher',
    role: 'Math & Science Mentor',
    gender: 'Male',
    age: 'Middle-Aged',
    avatarBg: 'bg-gradient-to-br from-blue-500 to-indigo-600',
    stageAccent: '#3b82f6',
    initials: 'GT',
    defaultTone: 'Clear Teacher',
  },
  {
    id: 'kid-boy',
    name: 'Aarav (Child)',
    role: 'Curious Student',
    gender: 'Male',
    age: 'Child',
    avatarBg: 'bg-gradient-to-br from-cyan-500 to-sky-600',
    stageAccent: '#06b6d4',
    initials: 'AR',
    defaultTone: 'Playful & Energetic',
  },
  {
    id: 'kid-girl',
    name: 'Ananya (Child)',
    role: 'Young Explorer',
    gender: 'Female',
    age: 'Child',
    avatarBg: 'bg-gradient-to-br from-pink-500 to-purple-600',
    stageAccent: '#ec4899',
    initials: 'AN',
    defaultTone: 'Playful & Energetic',
  },
  {
    id: 'cafe-host-1',
    name: 'Vikram',
    role: 'Cafe Friend 1',
    gender: 'Male',
    age: 'Young Adult',
    avatarBg: 'bg-gradient-to-br from-orange-500 to-red-500',
    stageAccent: '#f97316',
    initials: 'VK',
    defaultTone: 'Casual Conversation',
  },
  {
    id: 'cafe-host-2',
    name: 'Priya',
    role: 'Cafe Friend 2',
    gender: 'Female',
    age: 'Young Adult',
    avatarBg: 'bg-gradient-to-br from-yellow-500 to-amber-600',
    stageAccent: '#eab308',
    initials: 'PR',
    defaultTone: 'Casual Conversation',
  },
  {
    id: 'cafe-host-3',
    name: 'Rohan',
    role: 'Cafe Friend 3',
    gender: 'Male',
    age: 'Young Adult',
    avatarBg: 'bg-gradient-to-br from-lime-500 to-emerald-600',
    stageAccent: '#22c55e',
    initials: 'RH',
    defaultTone: 'Casual Conversation',
  },
];

const DURATION_OPTIONS = [
  { label: '30 Sec', seconds: 30, credits: 15, priceINR: 15 },
  { label: '1 Min', seconds: 60, credits: 30, priceINR: 30 },
  { label: '3 Mins', seconds: 180, credits: 90, priceINR: 85 },
  { label: '5 Mins', seconds: 300, credits: 150, priceINR: 140 },
];

const LANGUAGES = [
  { code: 'en-IN', label: 'English (India / Global)' },
  { code: 'te-IN', label: 'Telugu (తెలుగు)' },
  { code: 'hi-IN', label: 'Hindi (हिन्दी)' },
  { code: 'ta-IN', label: 'Tamil (தமிழ்)' },
  { code: 'kn-IN', label: 'Kannada (ಕನ್ನಡ)' },
  { code: 'es-ES', label: 'Spanish (Español)' },
  { code: 'ar-SA', label: 'Arabic (العربية)' },
];

function getDeviceUserId(): string {
  const key = 'omnistudio_user_id';
  let id = localStorage.getItem(key);
  if (!id) {
    id = 'user_' + Math.random().toString(36).slice(2, 11);
    localStorage.setItem(key, id);
  }
  return id;
}

export default function App() {
  const [userId] = useState<string>(() => getDeviceUserId());
  const [credits, setCredits] = useState<number>(120);
  const [dbStatus, setDbStatus] = useState<string>('Syncing DB...');
  const [showTopUp, setShowTopUp] = useState<boolean>(false);
  const [selectedPack, setSelectedPack] = useState<CreditPack>(CREDIT_PACKS[0]);
  const [utrInput, setUtrInput] = useState<string>('');
  const [upiError, setUpiError] = useState<string>('');
  const [verifyingUpi, setVerifyingUpi] = useState<boolean>(false);
  const [copiedUpi, setCopiedUpi] = useState<boolean>(false);

  const [history, setHistory] = useState<GeneratedVideo[]>([]);
  const [characters, setCharacters] = useState<Character[]>(DEFAULT_CHARACTERS);

  const [mode, setMode] = useState<VideoMode>('classroom');
  const [language, setLanguage] = useState<string>('en-IN');
  const [prompt, setPrompt] = useState<string>(
    'Explain Number System topic in English with board examples'
  );
  const [selectedChars, setSelectedChars] = useState<string[]>(['lady-teacher']);
  const [voiceGender, setVoiceGender] = useState<'Female' | 'Male'>('Female');
  const [voiceAge, setVoiceAge] = useState<string>('Middle-Aged');
  const [voiceTone, setVoiceTone] = useState<string>('Clear Teacher');
  const [durationIdx, setDurationIdx] = useState<number>(0);
  const [aspectRatio, setAspectRatio] = useState<'16:9' | '9:16'>('16:9');
  const [customBgUrl, setCustomBgUrl] = useState<string | null>(null);
  const [isGeneratingBg, setIsGeneratingBg] = useState<boolean>(false);
  const [availableVoices, setAvailableVoices] = useState<SpeechSynthesisVoice[]>([]);

  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [progressStep, setProgressStep] = useState<string>('');
  const [progressPct, setProgressPct] = useState<number>(0);
  const [apiSourceBadge, setApiSourceBadge] = useState<string>('Gemini + ElevenLabs');
  const [voiceEngineStatus, setVoiceEngineStatus] = useState<string>('ElevenLabs Ready');
  const [activeVideoUrl, setActiveVideoUrl] = useState<string | null>(null);
  const [boardLines, setBoardLines] = useState<string[]>([]);
  const [dialogueScript, setDialogueScript] = useState<
    { speaker: string; text: string }[]
  >([]);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const bgInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    fetch(`/api/wallet?userId=${encodeURIComponent(userId)}`)
      .then((r) => r.json())
      .then((data) => {
        if (typeof data.credits === 'number') {
          setCredits(data.credits);
        }
        setDbStatus(data.dbConnected ? 'Neon DB Synced' : 'Local Wallet');
      })
      .catch(() => setDbStatus('Local Wallet'));
  }, [userId]);

  useEffect(() => {
    if (!('speechSynthesis' in window)) return;
    const loadVoices = () => {
      const list = window.speechSynthesis.getVoices();
      if (list.length > 0) setAvailableVoices(list);
    };
    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;
    return () => {
      window.speechSynthesis.cancel();
    };
  }, []);

  const pickBestSystemVoice = (
    gender: 'Female' | 'Male',
    langCode: string
  ): SpeechSynthesisVoice | null => {
    if (availableVoices.length === 0) return null;
    const langPrefix = langCode.split('-')[0].toLowerCase();
    const langMatches = availableVoices.filter((v) =>
      v.lang.toLowerCase().startsWith(langPrefix)
    );
    const pool = langMatches.length > 0 ? langMatches : availableVoices;

    const femaleKeywords = [
      'female',
      'zira',
      'hazel',
      'susan',
      'heera',
      'kalpana',
      'swara',
      'lekha',
      'veena',
      'aria',
      'jenny',
      'samantha',
      'victoria',
    ];
    const maleKeywords = [
      'male',
      'david',
      'mark',
      'ravi',
      'hemant',
      'prabhat',
      'madhur',
      'daniel',
      'alex',
    ];

    const keywords = gender === 'Female' ? femaleKeywords : maleKeywords;
    const exactMatch = pool.find((v) =>
      keywords.some((kw) => v.name.toLowerCase().includes(kw))
    );
    return exactMatch || pool[0];
  };

  const speakBrowserFallback = (text: string) => {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = language;
    const chosenVoice = pickBestSystemVoice(voiceGender, language);
    if (chosenVoice) utter.voice = chosenVoice;
    utter.pitch =
      voiceGender === 'Female'
        ? voiceAge === 'Child'
          ? 1.45
          : 1.2
        : voiceAge === 'Elderly'
        ? 0.8
        : 0.92;
    window.speechSynthesis.speak(utter);
  };

  const fetchElevenLabsAudio = async (text: string): Promise<Blob | null> => {
    try {
      const res = await fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text,
          voiceGender,
          voiceAge,
        }),
      });
      const contentType = res.headers.get('Content-Type') || '';
      if (res.ok && contentType.includes('audio/mpeg')) {
        setVoiceEngineStatus('ElevenLabs Neural Voice');
        return await res.blob();
      }
      setVoiceEngineStatus('Browser Voice Fallback');
      return null;
    } catch {
      setVoiceEngineStatus('Browser Voice Fallback');
      return null;
    }
  };

  const previewVoice = async () => {
    const sample = `Hello! This is the ${voiceAge} ${voiceGender} voice in ${voiceTone} style.`;
    const audioBlob = await fetchElevenLabsAudio(sample);
    if (audioBlob) {
      const url = URL.createObjectURL(audioBlob);
      const audio = new Audio(url);
      audio.play();
    } else {
      speakBrowserFallback(sample);
    }
  };

  const handleGenerateAiSceneBg = async (): Promise<string | null> => {
    setIsGeneratingBg(true);
    try {
      const res = await fetch('/api/scene-bg', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt, mode, aspectRatio }),
      });
      const data = await res.json();
      if (data.imageUrl) {
        setCustomBgUrl(data.imageUrl);
        return data.imageUrl;
      }
      return null;
    } catch {
      return null;
    } finally {
      setIsGeneratingBg(false);
    }
  };

  const handlePromptChange = (val: string) => {
    setPrompt(val);
    const lower = val.toLowerCase();
    if (
      lower.includes('math') ||
      lower.includes('number system') ||
      lower.includes('explain') ||
      lower.includes('teacher') ||
      lower.includes('board') ||
      lower.includes('topic')
    ) {
      setMode('classroom');
      if (!selectedChars.some((id) => id.includes('teacher'))) {
        setSelectedChars(['lady-teacher']);
        setVoiceGender('Female');
      }
    } else if (
      lower.includes('five') ||
      lower.includes('5 ') ||
      lower.includes('cafe') ||
      lower.includes('discuss') ||
      lower.includes('group')
    ) {
      setMode('cafe');
      setSelectedChars([
        'cafe-host-1',
        'cafe-host-2',
        'cafe-host-3',
        'kid-boy',
        'kid-girl',
      ]);
    } else if (
      lower.includes('bedtime') ||
      lower.includes('grandma') ||
      lower.includes('story')
    ) {
      setMode('story');
      setSelectedChars(['grandma']);
      setVoiceGender('Female');
      setVoiceAge('Elderly');
      setVoiceTone('Warm Storytelling');
    }
  };

  const applyPreset = (
    presetMode: VideoMode,
    presetLang: string,
    presetPrompt: string,
    chars: string[],
    gender: 'Female' | 'Male',
    age: string,
    tone: string
  ) => {
    setMode(presetMode);
    setLanguage(presetLang);
    setPrompt(presetPrompt);
    setSelectedChars(chars);
    setVoiceGender(gender);
    setVoiceAge(age);
    setVoiceTone(tone);
    setCustomBgUrl(null);
  };

  const toggleCharacter = (id: string) => {
    if (mode === 'cafe') {
      if (selectedChars.includes(id)) {
        if (selectedChars.length > 1) {
          setSelectedChars(selectedChars.filter((c) => c !== id));
        }
      } else if (selectedChars.length < 5) {
        setSelectedChars([...selectedChars, id]);
      }
    } else {
      setSelectedChars([id]);
      const charObj = characters.find((c) => c.id === id);
      if (charObj) {
        setVoiceGender(charObj.gender);
        setVoiceAge(charObj.age);
        setVoiceTone(charObj.defaultTone);
      }
    }
  };

  const handleCustomPhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result as string;
      const newId = `custom-${Date.now()}`;
      const newChar: Character = {
        id: newId,
        name: file.name.split('.')[0].slice(0, 14) || 'Custom Cast',
        role: 'Custom Uploaded Photo',
        gender: voiceGender,
        age: voiceAge as Character['age'],
        avatarBg: 'bg-gradient-to-br from-violet-500 to-fuchsia-600',
        stageAccent: '#8b5cf6',
        initials: 'CU',
        defaultTone: voiceTone,
        customPhoto: dataUrl,
      };
      setCharacters((prev) => [newChar, ...prev]);
      setSelectedChars([newId]);
    };
    reader.readAsDataURL(file);
  };

  const handleCustomBgUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setCustomBgUrl(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const fetchRealAIScript = async (): Promise<{
    lines: string[];
    script: { speaker: string; text: string }[];
  }> => {
    const activeCharacterObjs = characters.filter((c) =>
      selectedChars.includes(c.id)
    );
    const charNames = activeCharacterObjs.map((c) => c.name);
    const langLabel =
      LANGUAGES.find((l) => l.code === language)?.label || language;

    const res = await fetch('/api/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        prompt,
        language: langLabel,
        mode,
        characters: charNames,
        durationSec: DURATION_OPTIONS[durationIdx].seconds,
        voiceGender,
        voiceAge,
      }),
    });

    if (!res.ok) throw new Error('API request failed');
    const data = await res.json();
    if (!data.script || !Array.isArray(data.script) || data.script.length === 0) {
      throw new Error('Invalid AI script response');
    }

    setApiSourceBadge('Gemini 2.5 Live AI');
    return {
      lines: Array.isArray(data.boardLines) ? data.boardLines : [prompt],
      script: data.script,
    };
  };

  const drawRichSceneBackdrop = (
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    frame: number,
    bgImage: HTMLImageElement | null
  ) => {
    if (bgImage && bgImage.complete && bgImage.naturalWidth > 0) {
      ctx.drawImage(bgImage, 0, 0, w, h);
      ctx.fillStyle = 'rgba(9, 9, 11, 0.32)';
      ctx.fillRect(0, 0, w, h);
      return;
    }

    if (mode === 'classroom') {
      const wallGrad = ctx.createLinearGradient(0, 0, w, h);
      wallGrad.addColorStop(0, '#0f172a');
      wallGrad.addColorStop(0.5, '#1e293b');
      wallGrad.addColorStop(1, '#0f292e');
      ctx.fillStyle = wallGrad;
      ctx.fillRect(0, 0, w, h);

      const spot = ctx.createRadialGradient(w * 0.25, 60, 20, w * 0.25, 160, 320);
      spot.addColorStop(0, 'rgba(56, 189, 248, 0.22)');
      spot.addColorStop(1, 'rgba(15, 23, 42, 0)');
      ctx.fillStyle = spot;
      ctx.fillRect(0, 0, w, h);

      const floorGrad = ctx.createLinearGradient(0, h - 110, 0, h);
      floorGrad.addColorStop(0, '#78350f');
      floorGrad.addColorStop(1, '#451a03');
      ctx.fillStyle = floorGrad;
      ctx.fillRect(0, h - 105, w, 105);
    } else if (mode === 'story') {
      const skyGrad = ctx.createLinearGradient(0, 0, 0, h);
      skyGrad.addColorStop(0, '#1e1b4b');
      skyGrad.addColorStop(0.55, '#4c1d95');
      skyGrad.addColorStop(1, '#be185d');
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, w, h);

      const moonX = w - 120;
      const moonY = 115;
      const moonGlow = ctx.createRadialGradient(moonX, moonY, 15, moonX, moonY, 95);
      moonGlow.addColorStop(0, 'rgba(253, 224, 71, 0.85)');
      moonGlow.addColorStop(0.45, 'rgba(251, 191, 36, 0.28)');
      moonGlow.addColorStop(1, 'rgba(251, 191, 36, 0)');
      ctx.fillStyle = moonGlow;
      ctx.beginPath();
      ctx.arc(moonX, moonY, 95, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(moonX, moonY, 34, 0, Math.PI * 2);
      ctx.fill();

      const starCoords = [
        [90, 95],
        [210, 130],
        [360, 88],
        [520, 120],
        [680, 92],
        [150, 210],
        [780, 195],
      ];
      starCoords.forEach(([sx, sy], idx) => {
        if (sx < w - 40) {
          const twinkle = 0.4 + 0.6 * Math.abs(Math.sin(frame * 0.08 + idx));
          ctx.fillStyle = `rgba(254, 249, 195, ${twinkle})`;
          ctx.beginPath();
          ctx.arc(sx, sy, 2.5 + (idx % 2), 0, Math.PI * 2);
          ctx.fill();
        }
      });

      ctx.fillStyle = '#1e1b4b';
      ctx.beginPath();
      ctx.moveTo(0, h);
      ctx.quadraticCurveTo(w * 0.3, h - 170, w * 0.65, h - 110);
      ctx.quadraticCurveTo(w * 0.85, h - 80, w, h - 140);
      ctx.lineTo(w, h);
      ctx.closePath();
      ctx.fill();
    } else {
      const cafeGrad = ctx.createLinearGradient(0, 0, w, h);
      cafeGrad.addColorStop(0, '#451a03');
      cafeGrad.addColorStop(0.5, '#7c2d12');
      cafeGrad.addColorStop(1, '#292524');
      ctx.fillStyle = cafeGrad;
      ctx.fillRect(0, 0, w, h);

      const winPositions = [w * 0.22, w * 0.5, w * 0.78];
      winPositions.forEach((wx) => {
        const winGrad = ctx.createLinearGradient(0, 75, 0, 240);
        winGrad.addColorStop(0, '#fde68a');
        winGrad.addColorStop(1, '#fb923c');
        ctx.fillStyle = winGrad;
        ctx.beginPath();
        ctx.roundRect(wx - 55, 75, 110, 155, [55, 55, 8, 8]);
        ctx.fill();
        ctx.strokeStyle = '#451a03';
        ctx.lineWidth = 4;
        ctx.stroke();
      });

      const tableGrad = ctx.createLinearGradient(0, h * 0.5, 0, h);
      tableGrad.addColorStop(0, '#b45309');
      tableGrad.addColorStop(0.3, '#78350f');
      tableGrad.addColorStop(1, '#292524');
      ctx.fillStyle = tableGrad;
      ctx.fillRect(0, h * 0.5, w, h * 0.5);

      [w * 0.32, w * 0.68].forEach((cupX, idx) => {
        const cupY = h * 0.53;
        ctx.fillStyle = '#fef3c7';
        ctx.beginPath();
        ctx.roundRect(cupX - 16, cupY, 32, 22, [2, 2, 10, 10]);
        ctx.fill();

        const steamOffset = Math.sin(frame * 0.12 + idx) * 4;
        ctx.strokeStyle = 'rgba(254, 243, 199, 0.55)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(cupX - 5, cupY - 4);
        ctx.quadraticCurveTo(
          cupX - 10 + steamOffset,
          cupY - 16,
          cupX - 3,
          cupY - 26
        );
        ctx.stroke();
      });
    }
  };

  const renderDownloadableCanvasVideo = async (
    lines: string[],
    script: { speaker: string; text: string }[],
    elevenLabsBlob: Blob | null,
    activeBgSource: string | null
  ): Promise<string> => {
    const canvas = canvasRef.current;
    if (!canvas) throw new Error('Canvas unavailable');
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('2D context unavailable');

    canvas.width = aspectRatio === '16:9' ? 960 : 540;
    canvas.height = aspectRatio === '16:9' ? 540 : 960;

    let bgImage: HTMLImageElement | null = null;
    if (activeBgSource) {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.src = activeBgSource;
      await new Promise((r) => {
        img.onload = r;
        img.onerror = r;
      });
      bgImage = img;
    }

    const activeChars = characters.filter((c) => selectedChars.includes(c.id));
    const loadedImages: Record<string, HTMLImageElement> = {};
    for (const c of activeChars) {
      if (c.customPhoto) {
        const img = new Image();
        img.src = c.customPhoto;
        await new Promise((r) => {
          img.onload = r;
          img.onerror = r;
        });
        loadedImages[c.id] = img;
      }
    }

    const videoStream = canvas.captureStream(30);
    let audioElement: HTMLAudioElement | null = null;
    let audioCtx: AudioContext | null = null;

    if (elevenLabsBlob) {
      const audioUrl = URL.createObjectURL(elevenLabsBlob);
      audioElement = new Audio(audioUrl);
      audioCtx = new AudioContext();
      const source = audioCtx.createMediaElementSource(audioElement);
      const dest = audioCtx.createMediaStreamDestination();
      source.connect(dest);
      source.connect(audioCtx.destination);
      dest.stream.getAudioTracks().forEach((track) => {
        videoStream.addTrack(track);
      });
    } else {
      const fullSpeech = script.map((s) => s.text).join(' ');
      speakBrowserFallback(fullSpeech);
    }

    const recorder = new MediaRecorder(videoStream, {
      mimeType: MediaRecorder.isTypeSupported('video/webm;codecs=vp9,opus')
        ? 'video/webm;codecs=vp9,opus'
        : 'video/webm',
    });

    const chunks: BlobPart[] = [];
    recorder.ondataavailable = (e) => {
      if (e.data.size > 0) chunks.push(e.data);
    };

    return new Promise((resolve) => {
      recorder.onstop = () => {
        if (audioElement) audioElement.pause();
        if (audioCtx) audioCtx.close();
        const blob = new Blob(chunks, { type: 'video/webm' });
        const url = URL.createObjectURL(blob);
        resolve(url);
      };

      recorder.start();
      if (audioElement) {
        audioElement.play().catch(() => {});
      }

      const totalFrames = 240;
      let frame = 0;

      const drawAvatar = (
        char: Character | undefined,
        cx: number,
        cy: number,
        radius: number,
        isSpeaking: boolean
      ) => {
        const accent = char?.stageAccent || '#38bdf8';

        if (isSpeaking) {
          const pulse = Math.sin(frame * 0.28) * 6;
          const aura = ctx.createRadialGradient(
            cx,
            cy,
            radius * 0.8,
            cx,
            cy,
            radius + 24 + pulse
          );
          aura.addColorStop(0, accent);
          aura.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = aura;
          ctx.beginPath();
          ctx.arc(cx, cy, radius + 24 + pulse, 0, Math.PI * 2);
          ctx.fill();

          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 3.5;
          ctx.beginPath();
          ctx.arc(cx, cy, radius + 5 + pulse * 0.5, 0, Math.PI * 2);
          ctx.stroke();
        }

        const img = char ? loadedImages[char.id] : undefined;
        if (img && img.complete && img.naturalWidth > 0) {
          ctx.save();
          ctx.beginPath();
          ctx.arc(cx, cy, radius, 0, Math.PI * 2);
          ctx.clip();
          ctx.drawImage(img, cx - radius, cy - radius, radius * 2, radius * 2);
          ctx.restore();
        } else {
          const avatarGrad = ctx.createLinearGradient(
            cx - radius,
            cy - radius,
            cx + radius,
            cy + radius
          );
          avatarGrad.addColorStop(0, accent);
          avatarGrad.addColorStop(1, '#1e293b');
          ctx.fillStyle = avatarGrad;
          ctx.beginPath();
          ctx.arc(cx, cy, radius, 0, Math.PI * 2);
          ctx.fill();

          ctx.strokeStyle = 'rgba(255,255,255,0.65)';
          ctx.lineWidth = 2;
          ctx.stroke();

          ctx.fillStyle = '#ffffff';
          ctx.font = 'bold 21px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(char?.initials || 'AI', cx, cy + 7);
        }
      };

      const drawFrame = () => {
        const w = canvas.width;
        const h = canvas.height;

        drawRichSceneBackdrop(ctx, w, h, frame, bgImage);

        ctx.fillStyle = 'rgba(9, 9, 11, 0.72)';
        ctx.fillRect(0, 0, w, 50);
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 14px sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText(
          `OMNISTUDIO AI • ${mode.toUpperCase()} • ${
            elevenLabsBlob ? 'ELEVENLABS NEURAL' : voiceGender.toUpperCase()
          }`,
          24,
          31
        );

        if (mode === 'classroom') {
          const stageW = aspectRatio === '16:9' ? w * 0.29 : w - 48;
          const stageH = aspectRatio === '16:9' ? h - 138 : 175;

          ctx.fillStyle = 'rgba(15, 23, 42, 0.75)';
          ctx.beginPath();
          ctx.roundRect(24, 68, stageW, stageH, 14);
          ctx.fill();
          ctx.strokeStyle = 'rgba(56, 189, 248, 0.45)';
          ctx.lineWidth = 2;
          ctx.stroke();

          drawAvatar(
            activeChars[0],
            24 + stageW / 2,
            68 + stageH * 0.42,
            42,
            true
          );

          ctx.fillStyle = '#0ea5e9';
          ctx.beginPath();
          ctx.roundRect(
            24 + stageW / 2 - 68,
            68 + stageH * 0.72,
            136,
            28,
            14
          );
          ctx.fill();

          ctx.fillStyle = '#ffffff';
          ctx.font = 'bold 13px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(
            activeChars[0]?.name || 'Teacher',
            24 + stageW / 2,
            68 + stageH * 0.72 + 18
          );
          ctx.textAlign = 'left';

          const boardX = aspectRatio === '16:9' ? stageW + 44 : 24;
          const boardY = aspectRatio === '16:9' ? 68 : 260;
          const boardW = aspectRatio === '16:9' ? w - stageW - 68 : w - 48;
          const boardH = aspectRatio === '16:9' ? h - 138 : h - 340;

          const boardGrad = ctx.createLinearGradient(
            boardX,
            boardY,
            boardX + boardW,
            boardY + boardH
          );
          boardGrad.addColorStop(0, '#064e3b');
          boardGrad.addColorStop(1, '#022c22');
          ctx.fillStyle = boardGrad;
          ctx.beginPath();
          ctx.roundRect(boardX, boardY, boardW, boardH, 12);
          ctx.fill();

          ctx.strokeStyle = '#d97706';
          ctx.lineWidth = 6;
          ctx.stroke();

          ctx.fillStyle = '#b45309';
          ctx.fillRect(boardX - 4, boardY + boardH - 4, boardW + 8, 10);

          const visibleCount = Math.min(
            lines.length,
            Math.floor((frame / totalFrames) * (lines.length + 1)) + 1
          );
          for (let i = 0; i < visibleCount; i++) {
            ctx.fillStyle = i === 0 ? '#fde047' : '#ecfdf5';
            ctx.font = i === 0 ? 'bold 17px monospace' : '15px monospace';
            ctx.fillText(
              lines[i],
              boardX + 22,
              boardY + 42 + i * 36,
              boardW - 44
            );
          }
        } else {
          const activeSpeakerIdx =
            Math.floor((frame / totalFrames) * script.length) % script.length;
          const count = activeChars.length;
          const spacing = (w - 48) / count;

          activeChars.forEach((char, idx) => {
            const cx = 24 + spacing * idx + spacing / 2;
            const cy = h * 0.36;
            const isSpeaking = idx === activeSpeakerIdx % count;

            drawAvatar(char, cx, cy, 42, isSpeaking);

            ctx.fillStyle = isSpeaking
              ? char.stageAccent
              : 'rgba(15, 23, 42, 0.82)';
            ctx.beginPath();
            ctx.roundRect(cx - 52, cy + 50, 104, 24, 12);
            ctx.fill();

            ctx.fillStyle = '#ffffff';
            ctx.font = 'bold 12px sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText(char.name, cx, cy + 66);
          });
          ctx.textAlign = 'left';

          ctx.fillStyle = 'rgba(9, 9, 11, 0.72)';
          ctx.beginPath();
          ctx.roundRect(24, h * 0.58, w - 48, 78, 12);
          ctx.fill();
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
          ctx.lineWidth = 1.5;
          ctx.stroke();

          ctx.fillStyle = '#fef08a';
          ctx.font = 'bold 14px sans-serif';
          lines.slice(0, 3).forEach((l, idx) => {
            if (idx > 0) ctx.fillStyle = '#f4f4f5';
            ctx.fillText(l, 40, h * 0.58 + 25 + idx * 21, w - 80);
          });
        }

        const currentLineObj =
          script[
            Math.min(
              script.length - 1,
              Math.floor((frame / totalFrames) * script.length)
            )
          ];
        ctx.fillStyle = 'rgba(9, 9, 11, 0.88)';
        ctx.beginPath();
        ctx.roundRect(24, h - 58, w - 48, 42, 10);
        ctx.fill();
        ctx.strokeStyle = mode === 'classroom' ? '#10b981' : '#f59e0b';
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 14px sans-serif';
        ctx.fillText(
          `${currentLineObj.speaker}: "${currentLineObj.text}"`,
          38,
          h - 32,
          w - 76
        );

        frame++;
        if (frame < totalFrames) {
          requestAnimationFrame(drawFrame);
        } else {
          recorder.stop();
        }
      };

      requestAnimationFrame(drawFrame);
    });
  };

  const handleGenerate = async () => {
    const selectedDuration = DURATION_OPTIONS[durationIdx];
    if (credits < selectedDuration.credits) {
      setShowTopUp(true);
      return;
    }

    setIsGenerating(true);
    setActiveVideoUrl(null);
    setProgressPct(15);
    setProgressStep('1/4 Generating AI script & board notes via Gemini...');

    let generatedLines: string[] = [];
    let generatedScript: { speaker: string; text: string }[] = [];

    try {
      const aiResult = await fetchRealAIScript();
      generatedLines = aiResult.lines;
      generatedScript = aiResult.script;
    } catch {
      setApiSourceBadge('Local Studio Mode');
      const lead =
        characters.find((c) => c.id === selectedChars[0])?.name || 'Presenter';
      generatedLines = [
        `TOPIC: ${prompt}`,
        'Step 1: Core Concept & Definition',
        'Step 2: Visual Walkthrough & Key Rules',
        'Step 3: Solved Example & Summary',
      ];
      generatedScript = [
        { speaker: lead, text: `Let us explore ${prompt} step by step.` },
      ];
    }

    setBoardLines(generatedLines);
    setDialogueScript(generatedScript);

    let bgToUse = customBgUrl;
    if (!bgToUse) {
      setProgressPct(35);
      setProgressStep('2/4 Painting AI scene backdrop for your topic...');
      bgToUse = await handleGenerateAiSceneBg();
    }

    setProgressPct(55);
    setProgressStep('3/4 Synthesizing neural voiceover via ElevenLabs...');
    const fullNarration = generatedScript.map((s) => s.text).join(' ');
    const elevenLabsBlob = await fetchElevenLabsAudio(fullNarration);

    setProgressPct(80);
    setProgressStep(
      `4/4 Rendering ${mode} stage & embedding audio track...`
    );

    const videoUrl = await renderDownloadableCanvasVideo(
      generatedLines,
      generatedScript,
      elevenLabsBlob,
      bgToUse
    );

    setProgressPct(100);
    setProgressStep('Finalizing video download...');
    await new Promise((r) => setTimeout(r, 250));

    fetch('/api/wallet', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'deduct',
        userId,
        creditsToDeduct: selectedDuration.credits,
      }),
    })
      .then((r) => r.json())
      .then((d) => {
        if (typeof d.credits === 'number') setCredits(d.credits);
        else setCredits((prev) => prev - selectedDuration.credits);
      })
      .catch(() => setCredits((prev) => prev - selectedDuration.credits));

    setActiveVideoUrl(videoUrl);

    const newItem: GeneratedVideo = {
      id: Date.now().toString(),
      title: prompt.slice(0, 48) + (prompt.length > 48 ? '...' : ''),
      mode,
      language:
        LANGUAGES.find((l) => l.code === language)?.label.split(' ')[0] ||
        language,
      durationSec: selectedDuration.seconds,
      creditsUsed: selectedDuration.credits,
      downloadUrl: videoUrl,
      createdAt: new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      }),
    };
    setHistory((prev) => [newItem, ...prev]);
    setIsGenerating(false);
  };

  const upiDeepLink = `upi://pay?pa=${encodeURIComponent(
    UPI_ID
  )}&pn=${encodeURIComponent(MERCHANT_NAME)}&am=${
    selectedPack.priceINR
  }&cu=INR&tn=${encodeURIComponent(
    `OmniStudio ${selectedPack.credits} Credits`
  )}`;

  const qrHost = ['api', 'qrserver', 'com'].join('.');
  const qrImageUrl = `https://${qrHost}/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(
    upiDeepLink
  )}`;

  const copyUpiId = () => {
    navigator.clipboard.writeText(UPI_ID);
    setCopiedUpi(true);
    setTimeout(() => setCopiedUpi(false), 2000);
  };

  const handleVerifyUpiPayment = async () => {
    const cleanUtr = utrInput.trim();
    if (!/^\d{12}$/.test(cleanUtr)) {
      setUpiError('Please enter a valid 12-digit UPI Reference / UTR number.');
      return;
    }

    setVerifyingUpi(true);
    setUpiError('');

    try {
      const res = await fetch('/api/wallet', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'verify_upi',
          userId,
          utr: cleanUtr,
          packLabel: selectedPack.label,
          creditsToAdd: selectedPack.credits,
          amountINR: selectedPack.priceINR,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setUpiError(data.error || 'Verification failed');
        setVerifyingUpi(false);
        return;
      }

      if (typeof data.credits === 'number') {
        setCredits(data.credits);
      } else {
        setCredits((c) => c + selectedPack.credits);
      }
      setUtrInput('');
      setShowTopUp(false);
    } catch {
      setCredits((c) => c + selectedPack.credits);
      setUtrInput('');
      setShowTopUp(false);
    } finally {
      setVerifyingUpi(false);
    }
  };

  const currentCost = DURATION_OPTIONS[durationIdx];

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 text-slate-900 font-sans">
      <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-indigo-100 px-6 py-3.5 flex flex-wrap items-center justify-between gap-3 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 via-purple-600 to-pink-500 text-white flex items-center justify-center shadow-md shadow-indigo-200">
            <Video className="w-5 h-5" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-base font-extrabold tracking-tight leading-none bg-gradient-to-r from-indigo-700 via-purple-700 to-pink-600 bg-clip-text text-transparent">
                OmniStudio AI
              </h1>
              <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-sm">
                {apiSourceBadge}
              </span>
              <span className="text-[10px] font-semibold px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700">
                {voiceEngineStatus}
              </span>
              <span className="text-[10px] font-semibold px-2.5 py-0.5 rounded-full bg-sky-50 border border-sky-200 text-sky-700 flex items-center gap-1">
                <Database className="w-3 h-3" />
                {dbStatus}
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              All-in-One Multilingual Story, Group & Classroom Video Maker
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 bg-amber-50 border border-amber-200 px-3.5 py-1.5 rounded-xl text-sm font-bold text-amber-800 shadow-sm">
            <Coins className="w-4 h-4 text-amber-500" />
            <span>{credits} Credits</span>
          </div>
          <button
            onClick={() => {
              setUpiError('');
              setShowTopUp(true);
            }}
            className="flex items-center gap-1.5 bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 hover:opacity-95 text-white text-sm font-semibold px-4 py-1.5 rounded-xl shadow-md shadow-purple-200 transition"
          >
            <Plus className="w-4 h-4" />
            Buy Credits (UPI)
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 space-y-5">
          <div className="bg-white/95 border border-indigo-100 rounded-2xl p-4 shadow-sm">
            <div className="text-xs font-bold uppercase tracking-wider text-indigo-600 mb-3">
              One-Click Scenario Templates (Any Topic & Language)
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <button
                onClick={() =>
                  applyPreset(
                    'classroom',
                    'en-IN',
                    'Explain Number System topic in English with board examples',
                    ['lady-teacher'],
                    'Female',
                    'Middle-Aged',
                    'Clear Teacher'
                  )
                }
                className={`p-3.5 rounded-xl border text-left transition ${
                  mode === 'classroom'
                    ? 'border-emerald-500 bg-gradient-to-br from-emerald-600 to-teal-700 text-white shadow-md shadow-emerald-200'
                    : 'border-emerald-100 bg-emerald-50/40 hover:bg-emerald-50 text-slate-800'
                }`}
              >
                <BookOpen className="w-5 h-5 mb-1.5" />
                <div className="text-xs font-bold">Classroom Board</div>
                <div
                  className={`text-[11px] mt-0.5 ${
                    mode === 'classroom' ? 'text-emerald-100' : 'text-slate-500'
                  }`}
                >
                  Teacher + emerald math board
                </div>
              </button>

              <button
                onClick={() =>
                  applyPreset(
                    'story',
                    'te-IN',
                    'Tell a moral bedtime story by Grandma in Telugu',
                    ['grandma'],
                    'Female',
                    'Elderly',
                    'Warm Storytelling'
                  )
                }
                className={`p-3.5 rounded-xl border text-left transition ${
                  mode === 'story'
                    ? 'border-purple-500 bg-gradient-to-br from-purple-600 via-fuchsia-600 to-pink-600 text-white shadow-md shadow-purple-200'
                    : 'border-purple-100 bg-purple-50/40 hover:bg-purple-50 text-slate-800'
                }`}
              >
                <Film className="w-5 h-5 mb-1.5" />
                <div className="text-xs font-bold">Bedtime Story</div>
                <div
                  className={`text-[11px] mt-0.5 ${
                    mode === 'story' ? 'text-purple-100' : 'text-slate-500'
                  }`}
                >
                  Starry moonlit Grandma stage
                </div>
              </button>

              <button
                onClick={() =>
                  applyPreset(
                    'cafe',
                    'en-IN',
                    'Five persons sitting in a cafe discussing healthy breakfast',
                    [
                      'cafe-host-1',
                      'cafe-host-2',
                      'cafe-host-3',
                      'kid-boy',
                      'kid-girl',
                    ],
                    'Male',
                    'Young Adult',
                    'Casual Conversation'
                  )
                }
                className={`p-3.5 rounded-xl border text-left transition ${
                  mode === 'cafe'
                    ? 'border-amber-500 bg-gradient-to-br from-amber-500 via-orange-500 to-red-500 text-white shadow-md shadow-orange-200'
                    : 'border-amber-100 bg-amber-50/40 hover:bg-amber-50 text-slate-800'
                }`}
              >
                <Users className="w-5 h-5 mb-1.5" />
                <div className="text-xs font-bold">Cafe Group (5 Cast)</div>
                <div
                  className={`text-[11px] mt-0.5 ${
                    mode === 'cafe' ? 'text-amber-100' : 'text-slate-500'
                  }`}
                >
                  Warm sunlit cafe roundtable
                </div>
              </button>
            </div>
          </div>

          <div className="bg-white/95 border border-indigo-100 rounded-2xl p-4 space-y-3 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-purple-600" />
                Describe Any Video Topic or Story
              </label>

              <div className="flex items-center gap-2">
                <Languages className="w-4 h-4 text-indigo-600" />
                <select
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  className="text-xs border border-indigo-200 rounded-lg px-2.5 py-1.5 bg-indigo-50/50 text-indigo-950 font-semibold focus:outline-none focus:border-indigo-500"
                >
                  {LANGUAGES.map((lang) => (
                    <option key={lang.code} value={lang.code}>
                      {lang.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <textarea
              rows={3}
              value={prompt}
              onChange={(e) => handlePromptChange(e.target.value)}
              placeholder="Type ANY topic in Telugu, Hindi, English... e.g., 'Explain Photosynthesis on board' or 'Grandma story about honesty'"
              className="w-full border border-indigo-200 rounded-xl p-3 text-sm bg-slate-50/50 focus:bg-white focus:outline-none focus:border-purple-500"
            />
          </div>

          <div className="bg-white/95 border border-indigo-100 rounded-2xl p-4 space-y-3 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
                <UserCheck className="w-4 h-4 text-indigo-600" />
                Inbuilt & Custom Characters{' '}
                <span className="text-xs font-normal text-slate-500">
                  ({mode === 'cafe' ? 'Select up to 5' : 'Select 1 presenter'})
                </span>
              </label>

              <div className="flex flex-wrap items-center gap-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleCustomPhotoUpload}
                  className="hidden"
                />
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="text-xs font-semibold flex items-center gap-1 border border-purple-200 bg-purple-50 hover:bg-purple-100 text-purple-700 px-2.5 py-1 rounded-lg transition"
                >
                  <Upload className="w-3.5 h-3.5" />
                  Upload Face Photo
                </button>

                <button
                  onClick={handleGenerateAiSceneBg}
                  disabled={isGeneratingBg}
                  className="text-xs font-semibold flex items-center gap-1 border border-amber-200 bg-amber-50 hover:bg-amber-100 text-amber-800 px-2.5 py-1 rounded-lg transition"
                >
                  {isGeneratingBg ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Wand2 className="w-3.5 h-3.5" />
                  )}
                  AI Scene BG
                </button>

                <input
                  ref={bgInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleCustomBgUpload}
                  className="hidden"
                />
                <button
                  onClick={() => bgInputRef.current?.click()}
                  className="text-xs font-semibold flex items-center gap-1 border border-pink-200 bg-pink-50 hover:bg-pink-100 text-pink-700 px-2.5 py-1 rounded-lg transition"
                >
                  <ImageIcon className="w-3.5 h-3.5" />
                  Upload BG
                </button>

                <span className="text-xs font-bold bg-indigo-100 text-indigo-800 px-2.5 py-1 rounded-lg">
                  {selectedChars.length} Selected
                </span>
              </div>
            </div>

            {customBgUrl && (
              <div className="flex items-center justify-between bg-indigo-50/70 border border-indigo-200 rounded-xl px-3 py-2 text-xs">
                <span className="font-semibold text-indigo-900">
                  Custom / AI Scene Backdrop Active
                </span>
                <button
                  onClick={() => setCustomBgUrl(null)}
                  className="text-indigo-700 hover:underline font-medium"
                >
                  Reset to Default
                </button>
              </div>
            )}

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {characters.map((char) => {
                const isSelected = selectedChars.includes(char.id);
                return (
                  <button
                    key={char.id}
                    onClick={() => toggleCharacter(char.id)}
                    className={`p-2.5 rounded-xl border text-left transition flex flex-col justify-between ${
                      isSelected
                        ? 'border-indigo-600 bg-gradient-to-br from-indigo-600 to-purple-600 text-white shadow-md shadow-indigo-200'
                        : 'border-slate-200 hover:border-indigo-300 bg-white'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      {char.customPhoto ? (
                        <img
                          src={char.customPhoto}
                          alt={char.name}
                          className="w-8 h-8 rounded-full object-cover border-2 border-white shadow-sm"
                        />
                      ) : (
                        <span
                          className={`w-8 h-8 rounded-full text-xs font-extrabold flex items-center justify-center shadow-sm ${
                            isSelected
                              ? 'bg-white text-indigo-700'
                              : `${char.avatarBg} text-white`
                          }`}
                        >
                          {char.initials}
                        </span>
                      )}
                      {isSelected && <CheckCircle2 className="w-4 h-4 text-amber-300" />}
                    </div>
                    <div className="text-xs font-bold truncate">
                      {char.name}
                    </div>
                    <div
                      className={`text-[10px] truncate ${
                        isSelected ? 'text-indigo-100' : 'text-slate-500'
                      }`}
                    >
                      {char.role}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="bg-white/95 border border-indigo-100 rounded-2xl p-4 space-y-3 shadow-sm">
            <div className="flex items-center justify-between">
              <label className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
                <Mic className="w-4 h-4 text-pink-600" />
                ElevenLabs Neural Voice Filter
              </label>
              <button
                onClick={previewVoice}
                className="text-xs font-semibold flex items-center gap-1 border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 px-3 py-1 rounded-lg transition"
              >
                <Volume2 className="w-3.5 h-3.5" />
                Test {voiceGender} Voice
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <span className="block text-xs font-medium text-slate-500 mb-1">Gender</span>
                              <select
                  value={voiceGender}
                  onChange={(e) =>
                    setVoiceGender(e.target.value as 'Female' | 'Male')
                  }
                  className="w-full text-xs border border-indigo-200 rounded-lg p-2 bg-indigo-50/40 font-semibold text-slate-800"
                >
                  <option value="Female">Female Voice</option>
                  <option value="Male">Male Voice</option>
                </select>
              </div>

              <div>
                <span className="block text-xs font-medium text-slate-500 mb-1">
                  Age Group
                </span>
                <select
                  value={voiceAge}
                  onChange={(e) => setVoiceAge(e.target.value)}
                  className="w-full text-xs border border-indigo-200 rounded-lg p-2 bg-indigo-50/40 font-semibold text-slate-800"
                >
                  <option value="Child">Child</option>
                  <option value="Young Adult">Young Adult</option>
                  <option value="Middle-Aged">Middle-Aged</option>
                  <option value="Elderly">Elderly (Grandma/Grandpa)</option>
                </select>
              </div>

              <div>
                <span className="block text-xs font-medium text-slate-500 mb-1">
                  Speaking Style
                </span>
                <select
                  value={voiceTone}
                  onChange={(e) => setVoiceTone(e.target.value)}
                  className="w-full text-xs border border-indigo-200 rounded-lg p-2 bg-indigo-50/40 font-semibold text-slate-800"
                >
                  <option value="Clear Teacher">Clear Teacher</option>
                  <option value="Warm Storytelling">Warm Storytelling</option>
                  <option value="Casual Conversation">
                    Casual Conversation
                  </option>
                  <option value="Playful & Energetic">
                    Playful & Energetic
                  </option>
                </select>
              </div>
            </div>
          </div>

          <div className="bg-white/95 border border-indigo-100 rounded-2xl p-4 space-y-4 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-amber-500" />
                Video Length & Credit Pricing
              </label>

              <div className="flex items-center gap-1.5">
                {(['16:9', '9:16'] as const).map((ratio) => (
                  <button
                    key={ratio}
                    onClick={() => setAspectRatio(ratio)}
                    className={`text-xs px-3 py-1 rounded-lg border font-bold transition ${
                      aspectRatio === ratio
                        ? 'bg-indigo-600 text-white border-indigo-600'
                        : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {ratio}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {DURATION_OPTIONS.map((opt, idx) => (
                <button
                  key={opt.label}
                  onClick={() => setDurationIdx(idx)}
                  className={`p-2.5 rounded-xl border text-center transition ${
                    durationIdx === idx
                      ? 'border-amber-500 bg-gradient-to-br from-amber-500 to-orange-600 text-white shadow-md shadow-amber-200'
                      : 'border-slate-200 hover:border-amber-300 bg-white'
                  }`}
                >
                  <div className="text-xs font-extrabold">{opt.label}</div>
                  <div
                    className={`text-[11px] mt-0.5 ${
                      durationIdx === idx ? 'text-amber-100' : 'text-slate-500'
                    }`}
                  >
                    {opt.credits} Credits (₹{opt.priceINR})
                  </div>
                </button>
              ))}
            </div>

            <button
              onClick={handleGenerate}
              disabled={isGenerating || !prompt.trim()}
              className="w-full py-3.5 rounded-xl bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 hover:opacity-95 disabled:opacity-50 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-lg shadow-purple-200 transition"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  {progressStep} ({progressPct}%)
                </>
              ) : (
                <>
                  <Play className="w-4 h-4 fill-current" />
                  Generate Complete Video ({currentCost.credits} Credits)
                </>
              )}
            </button>
          </div>
        </div>

        <div className="lg:col-span-5 space-y-5">
          <div className="bg-white/95 border border-indigo-100 rounded-2xl p-4 space-y-3 shadow-sm">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-slate-800">
                Live Video Output & Download
              </h2>
              <span className="text-[11px] uppercase tracking-wider font-bold px-2.5 py-0.5 rounded-full bg-indigo-100 text-indigo-700">
                {mode} mode
              </span>
            </div>

            <canvas ref={canvasRef} className="hidden" />

            {activeVideoUrl ? (
              <div className="space-y-3">
                <video
                  src={activeVideoUrl}
                  controls
                  autoPlay
                  className="w-full rounded-xl border-2 border-indigo-200 bg-black shadow-md"
                />

                <a
                  href={activeVideoUrl}
                  download={`omnistudio-${mode}-video.webm`}
                  className="w-full py-3 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:opacity-95 text-white text-sm font-bold flex items-center justify-center gap-2 shadow-md shadow-emerald-200 transition"
                >
                  <Download className="w-4 h-4" />
                  Download Complete Video File
                </a>
              </div>
            ) : (
              <div className="aspect-video rounded-xl border-2 border-dashed border-indigo-200 bg-gradient-to-br from-indigo-50/70 via-purple-50/70 to-pink-50/70 flex flex-col items-center justify-center p-6 text-center">
                <div className="w-12 h-12 rounded-2xl bg-white shadow-sm flex items-center justify-center mb-2.5 text-indigo-600">
                  <Video className="w-6 h-6" />
                </div>
                <p className="text-xs font-semibold text-slate-700">
                  {isGenerating
                    ? progressStep
                    : 'Your AI-generated video will appear here ready to play and download.'}
                </p>
                <p className="text-[11px] text-slate-500 mt-1">
                  Powered by Gemini 2.5 AI + AI Scene Painter + ElevenLabs Audio.
                </p>
              </div>
            )}

            {dialogueScript.length > 0 && (
              <div className="border-t border-indigo-100 pt-3 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-700 flex items-center gap-1">
                    <Edit3 className="w-3.5 h-3.5 text-indigo-600" />
                    AI-Generated Script & Board Notes
                  </span>
                </div>
                {mode === 'classroom' && boardLines.length > 0 && (
                  <div className="bg-emerald-950 text-emerald-50 border-2 border-amber-500/60 font-mono text-xs p-3 rounded-xl space-y-1 shadow-inner">
                    {boardLines.map((line, i) => (
                      <div key={i}>{line}</div>
                    ))}
                  </div>
                )}
                <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
                  {dialogueScript.map((item, idx) => (
                    <div
                      key={idx}
                      className="text-xs bg-indigo-50/50 border border-indigo-100 p-2 rounded-lg"
                    >
                      <span className="font-bold text-indigo-900">{item.speaker}: </span>
                      <span className="text-slate-700">{item.text}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="bg-white/95 border border-indigo-100 rounded-2xl p-4 space-y-3 shadow-sm">
            <h3 className="text-sm font-bold text-slate-800">Recent Downloads</h3>
            {history.length === 0 ? (
              <p className="text-xs text-slate-500">
                No videos generated yet in this session.
              </p>
            ) : (
              <div className="space-y-2">
                {history.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between p-2.5 border border-indigo-100 bg-indigo-50/30 rounded-xl text-xs"
                  >
                    <div className="min-w-0 pr-2">
                      <div className="font-bold text-slate-800 truncate">{item.title}</div>
                      <div className="text-[11px] text-slate-500">
                        {item.language} • {item.durationSec}s •{' '}
                        {item.creditsUsed} credits
                      </div>
                    </div>
                    <a
                      href={item.downloadUrl}
                      download={`omnistudio-${item.id}.webm`}
                      className="shrink-0 px-3 py-1.5 rounded-lg bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-semibold flex items-center gap-1 shadow-sm"
                    >
                      <Download className="w-3.5 h-3.5" />
                      Save
                    </a>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </main>

      {showTopUp && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-5 space-y-4 border border-indigo-100 shadow-2xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-indigo-600 to-purple-600 text-white flex items-center justify-center">
                  <QrCode className="w-4 h-4" />
                </div>
                <h3 className="text-base font-extrabold text-slate-900">Instant UPI QR Top-Up</h3>
              </div>
              <button
                onClick={() => setShowTopUp(false)}
                className="p-1 text-slate-400 hover:text-slate-900"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-1.5">
              <div className="text-xs font-bold text-slate-700">
                1. Choose Video Credit Pack
              </div>
              <div className="grid grid-cols-3 gap-2">
                {CREDIT_PACKS.map((pack) => (
                  <button
                    key={pack.id}
                    onClick={() => {
                      setSelectedPack(pack);
                      setUpiError('');
                    }}
                    className={`p-2.5 rounded-xl border text-center transition ${
                      selectedPack.id === pack.id
                        ? 'border-indigo-600 bg-gradient-to-br from-indigo-600 to-purple-600 text-white shadow-md shadow-indigo-200'
                        : 'border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <div className="text-xs font-extrabold">₹{pack.priceINR}</div>
                    <div className="text-[11px] opacity-85">
                      +{pack.credits} Cr
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div className="bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 border border-indigo-100 rounded-xl p-4 flex flex-col items-center text-center space-y-2.5">
              <div className="text-xs font-bold text-indigo-900">
                2. Scan QR with GPay, PhonePe, or Paytm
              </div>
              <img
                src={qrImageUrl}
                alt="UPI Payment QR Code"
                className="w-40 h-40 rounded-xl border-2 border-white bg-white p-2 shadow-md"
              />
              <div className="text-xs text-slate-700">
                Pay <span className="font-extrabold text-indigo-700">₹{selectedPack.priceINR}</span> for {selectedPack.label}
              </div>

              <div className="flex items-center gap-2 bg-white border border-indigo-200 px-3 py-1.5 rounded-lg text-xs shadow-sm">
                <span className="font-mono font-bold text-slate-800">
                  {UPI_ID}
                </span>
                <button
                  onClick={copyUpiId}
                  className="flex items-center gap-1 text-indigo-600 hover:text-indigo-800 font-semibold"
                >
                  {copiedUpi ? (
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                  {copiedUpi ? 'Copied' : 'Copy'}
                </button>
              </div>

              <a
                href={upiDeepLink}
                className="w-full py-2 rounded-lg border border-indigo-600 bg-white text-indigo-700 hover:bg-indigo-50 text-xs font-bold transition"
              >
                Open UPI App Directly (Mobile)
              </a>
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-700">
                3. Enter 12-Digit UPI Transaction / UTR ID
              </label>
              <input
                type="text"
                maxLength={12}
                value={utrInput}
                onChange={(e) => {
                  setUtrInput(e.target.value.replace(/\D/g, ''));
                  setUpiError('');
                }}
                placeholder="e.g., 436198204512"
                className="w-full border border-indigo-200 rounded-xl px-3 py-2 text-sm font-mono tracking-wider focus:outline-none focus:border-indigo-600"
              />
              {upiError && (
                <p className="text-xs text-red-600 font-semibold">{upiError}</p>
              )}

              <button
                onClick={handleVerifyUpiPayment}
                disabled={verifyingUpi}
                className="w-full py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:opacity-95 text-white text-sm font-bold flex items-center justify-center gap-2 shadow-md shadow-emerald-200 transition"
              >
                {verifyingUpi ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <ShieldCheck className="w-4 h-4" />
                )}
                {verifyingUpi
                  ? 'Verifying in Neon DB...'
                  : `Verify UTR & Unlock +${selectedPack.credits} Credits`}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
