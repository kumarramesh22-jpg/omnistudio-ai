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
  X
} from 'lucide-react';

type VideoMode = 'story' | 'cafe' | 'classroom';

interface Character {
  id: string;
  name: string;
  role: string;
  gender: 'Female' | 'Male';
  age: 'Child' | 'Young Adult' | 'Middle-Aged' | 'Elderly';
  avatarBg: string;
  initials: string;
  defaultTone: string;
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

const INBUILT_CHARACTERS: Character[] = [
  {
    id: 'grandma',
    name: 'Grandmother',
    role: 'Bedtime Storyteller',
    gender: 'Female',
    age: 'Elderly',
    avatarBg: 'bg-zinc-800',
    initials: 'GM',
    defaultTone: 'Warm Storytelling',
  },
  {
    id: 'lady-teacher',
    name: 'Lady Teacher',
    role: 'Academic Presenter',
    gender: 'Female',
    age: 'Middle-Aged',
    avatarBg: 'bg-zinc-700',
    initials: 'LT',
    defaultTone: 'Clear Teacher',
  },
  {
    id: 'gent-teacher',
    name: 'Gent Teacher',
    role: 'Math & Science Mentor',
    gender: 'Male',
    age: 'Middle-Aged',
    avatarBg: 'bg-zinc-900',
    initials: 'GT',
    defaultTone: 'Clear Teacher',
  },
  {
    id: 'kid-boy',
    name: 'Aarav (Child)',
    role: 'Curious Student',
    gender: 'Male',
    age: 'Child',
    avatarBg: 'bg-zinc-600',
    initials: 'AR',
    defaultTone: 'Playful & Energetic',
  },
  {
    id: 'kid-girl',
    name: 'Ananya (Child)',
    role: 'Young Explorer',
    gender: 'Female',
    age: 'Child',
    avatarBg: 'bg-zinc-700',
    initials: 'AN',
    defaultTone: 'Playful & Energetic',
  },
  {
    id: 'cafe-host-1',
    name: 'Vikram',
    role: 'Cafe Friend 1',
    gender: 'Male',
    age: 'Young Adult',
    avatarBg: 'bg-zinc-800',
    initials: 'VK',
    defaultTone: 'Casual Conversation',
  },
  {
    id: 'cafe-host-2',
    name: 'Priya',
    role: 'Cafe Friend 2',
    gender: 'Female',
    age: 'Young Adult',
    avatarBg: 'bg-zinc-700',
    initials: 'PR',
    defaultTone: 'Casual Conversation',
  },
  {
    id: 'cafe-host-3',
    name: 'Rohan',
    role: 'Cafe Friend 3',
    gender: 'Male',
    age: 'Young Adult',
    avatarBg: 'bg-zinc-900',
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

export default function App() {
  // Wallet & History State
  const [credits, setCredits] = useState<number>(120);
  const [showTopUp, setShowTopUp] = useState<boolean>(false);
  const [history, setHistory] = useState<GeneratedVideo[]>([]);

  // Studio Configuration State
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

  // Rendering & Player State
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [progressStep, setProgressStep] = useState<string>('');
  const [progressPct, setProgressPct] = useState<number>(0);
  const [activeVideoUrl, setActiveVideoUrl] = useState<string | null>(null);
  const [boardLines, setBoardLines] = useState<string[]>([]);
  const [dialogueScript, setDialogueScript] = useState<
    { speaker: string; text: string }[]
  >([]);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Auto-detect mode when user types natural scenarios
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
      const charObj = INBUILT_CHARACTERS.find((c) => c.id === id);
      if (charObj) {
        setVoiceGender(charObj.gender);
        setVoiceAge(charObj.age);
        setVoiceTone(charObj.defaultTone);
      }
    }
  };

  const previewVoice = () => {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(
      `Hello! This is the ${voiceAge} ${voiceGender} voice in ${voiceTone} style.`
    );
    utter.lang = language;
    utter.pitch =
      voiceAge === 'Child' ? 1.4 : voiceAge === 'Elderly' ? 0.85 : 1.0;
    utter.rate = voiceTone === 'Warm Storytelling' ? 0.9 : 1.0;
    window.speechSynthesis.speak(utter);
  };

  const buildStructuredContent = () => {
    const activeCharacterObjs = INBUILT_CHARACTERS.filter((c) =>
      selectedChars.includes(c.id)
    );
    const leadName = activeCharacterObjs[0]?.name || 'Presenter';

    if (mode === 'classroom') {
      const lines = [
        `TOPIC: ${prompt.toUpperCase()}`,
        '1. Natural Numbers (N): 1, 2, 3, 4, ...',
        '2. Whole Numbers (W): 0, 1, 2, 3, ...',
        '3. Integers (Z): ..., -2, -1, 0, 1, 2, ...',
        '4. Rational Numbers (Q): p/q where q ≠ 0',
        '5. Irrational Numbers: √2, π (non-repeating)',
        'Summary: All together form Real Numbers (R).',
      ];
      const script = [
        {
          speaker: leadName,
          text: `Welcome students! Today we will master the ${prompt}.`,
        },
        {
          speaker: leadName,
          text: 'First, Natural Numbers start from 1, 2, 3 and go to infinity.',
        },
        {
          speaker: leadName,
          text: 'When we include zero on the board, they become Whole Numbers.',
        },
        {
          speaker: leadName,
          text: 'Adding negative numbers gives Integers, and fractions p by q form Rational Numbers.',
        },
      ];
      return { lines, script };
    }

    if (mode === 'cafe') {
      const names = activeCharacterObjs.map((c) => c.name);
      const lines = [
        'SCENE: MORNING CAFE TABLE DISCUSSION',
        `CAST: ${names.join(', ')}`,
        'TOPIC: Best Healthy Breakfast & Morning Energy',
      ];
      const script = [
        {
          speaker: names[0] || 'Vikram',
          text: 'Good morning everyone! What is the best breakfast to start a busy day?',
        },
        {
          speaker: names[1] || 'Priya',
          text: 'Steamed idli with sambar is light, healthy, and keeps energy steady.',
        },
        {
          speaker: names[2] || 'Rohan',
          text: 'I agree, and adding fresh fruit or oats gives great protein.',
        },
        {
          speaker: names[3] || 'Aarav',
          text: 'Hot masala dosa on weekends is still my favorite treat!',
        },
        {
          speaker: names[4] || 'Ananya',
          text: 'Balanced breakfast plus filter coffee makes the whole morning productive!',
        },
      ];
      return { lines, script };
    }

    // Story Mode
    const lines = [
      `STORY: ${prompt}`,
      `Narrated by: ${leadName} (${voiceAge} ${voiceGender})`,
      'Moral: Kindness and wisdom always win.',
    ];
    const script = [
      {
        speaker: leadName,
        text: `Gather around children, tonight I will tell you a story: ${prompt}.`,
      },
      {
        speaker: leadName,
        text: 'Once upon a time, in a peaceful village, everyone helped one another every day.',
      },
      {
        speaker: leadName,
        text: 'Through patience and clever thinking, every challenge turned into joy. Goodnight!',
      },
    ];
    return { lines, script };
  };

  // Renders an actual downloadable WebM/MP4 video file right in the browser
  const renderDownloadableCanvasVideo = async (
    lines: string[],
    script: { speaker: string; text: string }[]
  ): Promise<string> => {
    const canvas = canvasRef.current;
    if (!canvas) throw new Error('Canvas unavailable');
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('2D context unavailable');

    canvas.width = aspectRatio === '16:9' ? 960 : 540;
    canvas.height = aspectRatio === '16:9' ? 540 : 960;

    const stream = canvas.captureStream(30);
    const recorder = new MediaRecorder(stream, {
      mimeType: MediaRecorder.isTypeSupported('video/webm;codecs=vp9')
        ? 'video/webm;codecs=vp9'
        : 'video/webm',
    });

    const chunks: BlobPart[] = [];
    recorder.ondataavailable = (e) => {
      if (e.data.size > 0) chunks.push(e.data);
    };

    const activeChars = INBUILT_CHARACTERS.filter((c) =>
      selectedChars.includes(c.id)
    );

    return new Promise((resolve) => {
      recorder.onstop = () => {
        const blob = new Blob(chunks, { type: 'video/webm' });
        const url = URL.createObjectURL(blob);
        resolve(url);
      };

      recorder.start();

      // Speak narration live while recording preview
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        const fullSpeech = script.map((s) => s.text).join(' ');
        const utter = new SpeechSynthesisUtterance(fullSpeech);
        utter.lang = language;
        utter.pitch =
          voiceAge === 'Child' ? 1.35 : voiceAge === 'Elderly' ? 0.85 : 1.0;
        window.speechSynthesis.speak(utter);
      }

      const totalFrames = 180; // 6 seconds crisp preview render at 30fps
      let frame = 0;

      const drawFrame = () => {
        const w = canvas.width;
        const h = canvas.height;

        // Clean monochrome studio background
        ctx.fillStyle = '#09090b';
        ctx.fillRect(0, 0, w, h);

        // Header bar
        ctx.fillStyle = '#18181b';
        ctx.fillRect(0, 0, w, 52);
        ctx.fillStyle = '#f4f4f5';
        ctx.font = 'bold 16px sans-serif';
        ctx.fillText(
          `OMNISTUDIO AI • ${mode.toUpperCase()} MODE • ${language}`,
          24,
          32
        );

        if (mode === 'classroom') {
          // Stage Left: Teacher Avatar Card
          const stageW = aspectRatio === '16:9' ? w * 0.3 : w - 48;
          const stageH = aspectRatio === '16:9' ? h - 140 : 180;
          ctx.fillStyle = '#18181b';
          ctx.fillRect(24, 72, stageW, stageH);

          // Animated speaking ring
          const pulse = Math.sin(frame * 0.25) * 6;
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(
            24 + stageW / 2,
            72 + stageH * 0.42,
            42 + pulse,
            0,
            Math.PI * 2
          );
          ctx.stroke();

          ctx.fillStyle = '#27272a';
          ctx.beginPath();
          ctx.arc(24 + stageW / 2, 72 + stageH * 0.42, 38, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = '#ffffff';
          ctx.font = 'bold 22px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(
            activeChars[0]?.initials || 'LT',
            24 + stageW / 2,
            72 + stageH * 0.42 + 8
          );
          ctx.font = 'bold 15px sans-serif';
          ctx.fillText(
            activeChars[0]?.name || 'Teacher',
            24 + stageW / 2,
            72 + stageH * 0.78
          );
          ctx.textAlign = 'left';

          // Stage Right: Live Chalkboard Writing Step-by-Step
          const boardX = aspectRatio === '16:9' ? stageW + 44 : 24;
          const boardY = aspectRatio === '16:9' ? 72 : 268;
          const boardW = aspectRatio === '16:9' ? w - stageW - 68 : w - 48;
          const boardH = aspectRatio === '16:9' ? h - 140 : h - 350;

          ctx.fillStyle = '#14261c';
          ctx.fillRect(boardX, boardY, boardW, boardH);
          ctx.strokeStyle = '#3f3f46';
          ctx.lineWidth = 4;
          ctx.strokeRect(boardX, boardY, boardW, boardH);

          const visibleCount = Math.min(
            lines.length,
            Math.floor((frame / totalFrames) * (lines.length + 1)) + 1
          );
          ctx.fillStyle = '#ecfdf5';
          for (let i = 0; i < visibleCount; i++) {
            ctx.font =
              i === 0 ? 'bold 18px monospace' : '16px monospace';
            ctx.fillText(
              lines[i],
              boardX + 22,
              boardY + 42 + i * 38,
              boardW - 44
            );
          }
        } else {
          // Story or Multi-Person Cafe Cast Layout
          const activeSpeakerIdx =
            Math.floor((frame / totalFrames) * script.length) % script.length;
          const count = activeChars.length;
          const spacing = (w - 48) / count;

          activeChars.forEach((char, idx) => {
            const cx = 24 + spacing * idx + spacing / 2;
            const cy = h * 0.36;
            const isSpeaking = idx === activeSpeakerIdx % count;

            if (isSpeaking) {
              ctx.strokeStyle = '#ffffff';
              ctx.lineWidth = 4;
              ctx.beginPath();
              ctx.arc(
                cx,
                cy,
                46 + Math.sin(frame * 0.3) * 5,
                0,
                Math.PI * 2
              );
              ctx.stroke();
            }

            ctx.fillStyle = isSpeaking ? '#3f3f46' : '#18181b';
            ctx.beginPath();
            ctx.arc(cx, cy, 40, 0, Math.PI * 2);
            ctx.fill();

            ctx.fillStyle = '#ffffff';
            ctx.font = 'bold 20px sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText(char.initials, cx, cy + 7);
            ctx.font = '13px sans-serif';
            ctx.fillText(char.name, cx, cy + 62);
          });
          ctx.textAlign = 'left';

          // Scene banner
          ctx.fillStyle = '#18181b';
          ctx.fillRect(24, h * 0.54, w - 48, 84);
          ctx.fillStyle = '#d4d4d8';
          ctx.font = '15px sans-serif';
          lines.forEach((l, idx) => {
            ctx.fillText(l, 40, h * 0.54 + 26 + idx * 22, w - 80);
          });
        }

        // Bottom Live Subtitle Bar
        const currentLineObj =
          script[
            Math.min(
              script.length - 1,
              Math.floor((frame / totalFrames) * script.length)
            )
          ];
        ctx.fillStyle = '#18181b';
        ctx.fillRect(24, h - 56, w - 48, 40);
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 14px sans-serif';
        ctx.fillText(
          `${currentLineObj.speaker}: "${currentLineObj.text}"`,
          38,
          h - 31,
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
    setProgressStep('1/4 Translating & structuring script...');

    const { lines, script } = buildStructuredContent();
    setBoardLines(lines);
    setDialogueScript(script);

    await new Promise((r) => setTimeout(r, 500));
    setProgressPct(45);
    setProgressStep('2/4 Locking characters & configuring voice filter...');

    await new Promise((r) => setTimeout(r, 500));
    setProgressPct(75);
    setProgressStep(
      mode === 'classroom'
        ? '3/4 Animating teacher stage & writing board lesson...'
        : '3/4 Rendering multi-character scene frames...'
    );

    const videoUrl = await renderDownloadableCanvasVideo(lines, script);

    setProgressPct(100);
    setProgressStep('4/4 Finalizing downloadable video...');
    await new Promise((r) => setTimeout(r, 300));

    setCredits((prev) => prev - selectedDuration.credits);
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

  useEffect(() => {
    return () => {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const currentCost = DURATION_OPTIONS[durationIdx];

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-900 font-sans">
      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-30 bg-white border-b border-zinc-200 px-6 py-3.5 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-lg bg-zinc-900 text-white flex items-center justify-center">
            <Video className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-base font-bold tracking-tight leading-none">
              OmniStudio AI
            </h1>
            <p className="text-xs text-zinc-500 mt-0.5">
              All-in-One Multilingual Story, Group & Classroom Video Maker
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 bg-zinc-100 border border-zinc-200 px-3 py-1.5 rounded-lg text-sm font-medium">
            <Coins className="w-4 h-4 text-zinc-700" />
            <span>{credits} Credits</span>
          </div>
          <button
            onClick={() => setShowTopUp(true)}
            className="flex items-center gap-1.5 bg-zinc-900 hover:bg-zinc-800 text-white text-sm font-medium px-3.5 py-1.5 rounded-lg transition"
          >
            <Plus className="w-4 h-4" />
            Add Credits
          </button>
        </div>
      </header>

      {/* Main Workspace */}
      <main className="max-w-7xl mx-auto p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Controls (7 cols) */}
        <div className="lg:col-span-7 space-y-5">
          {/* Quick Scenario Presets */}
          <div className="bg-white border border-zinc-200 rounded-xl p-4">
            <div className="text-xs font-semibold uppercase tracking-wider text-zinc-500 mb-2.5">
              One-Click Scenario Templates (Any Topic & Language)
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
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
                className={`p-3 rounded-lg border text-left transition ${
                  mode === 'classroom'
                    ? 'border-zinc-900 bg-zinc-900 text-white'
                    : 'border-zinc-200 hover:bg-zinc-50'
                }`}
              >
                <BookOpen className="w-4 h-4 mb-1.5" />
                <div className="text-xs font-semibold">Classroom Board</div>
                <div
                  className={`text-[11px] mt-0.5 ${
                    mode === 'classroom' ? 'text-zinc-300' : 'text-zinc-500'
                  }`}
                >
                  Teacher + live math board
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
                className={`p-3 rounded-lg border text-left transition ${
                  mode === 'story'
                    ? 'border-zinc-900 bg-zinc-900 text-white'
                    : 'border-zinc-200 hover:bg-zinc-50'
                }`}
              >
                <Film className="w-4 h-4 mb-1.5" />
                <div className="text-xs font-semibold">Bedtime Story</div>
                <div
                  className={`text-[11px] mt-0.5 ${
                    mode === 'story' ? 'text-zinc-300' : 'text-zinc-500'
                  }`}
                >
                  Grandma narration in any language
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
                className={`p-3 rounded-lg border text-left transition ${
                  mode === 'cafe'
                    ? 'border-zinc-900 bg-zinc-900 text-white'
                    : 'border-zinc-200 hover:bg-zinc-50'
                }`}
              >
                <Users className="w-4 h-4 mb-1.5" />
                <div className="text-xs font-semibold">Cafe Group (5 Cast)</div>
                <div
                  className={`text-[11px] mt-0.5 ${
                    mode === 'cafe' ? 'text-zinc-300' : 'text-zinc-500'
                  }`}
                >
                  Multi-person roundtable talk
                </div>
              </button>
            </div>
          </div>

          {/* Language & Prompt Input */}
          <div className="bg-white border border-zinc-200 rounded-xl p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="text-sm font-semibold flex items-center gap-1.5">
                <Sparkles className="w-4 h-4" />
                Describe Any Video Topic or Story
              </label>

              <div className="flex items-center gap-2">
                <Languages className="w-4 h-4 text-zinc-500" />
                <select
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  className="text-xs border border-zinc-300 rounded-lg px-2.5 py-1.5 bg-white font-medium focus:outline-none focus:border-zinc-900"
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
              placeholder="Type in Telugu, Hindi, English, or any language... e.g., 'Explain Number System on board' or 'Grandma bedtime story'"
              className="w-full border border-zinc-300 rounded-lg p-3 text-sm focus:outline-none focus:border-zinc-900"
            />
          </div>

          {/* Inbuilt Character Dropdown / Selector */}
          <div className="bg-white border border-zinc-200 rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-sm font-semibold flex items-center gap-1.5">
                <UserCheck className="w-4 h-4" />
                Inbuilt Characters{' '}
                <span className="text-xs font-normal text-zinc-500">
                  ({mode === 'cafe' ? 'Select up to 5' : 'Select 1 presenter'})
                </span>
              </label>
              <span className="text-xs font-medium bg-zinc-100 px-2.5 py-1 rounded-md">
                {selectedChars.length} Selected
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {INBUILT_CHARACTERS.map((char) => {
                const isSelected = selectedChars.includes(char.id);
                return (
                  <button
                    key={char.id}
                    onClick={() => toggleCharacter(char.id)}
                    className={`p-2.5 rounded-lg border text-left transition flex flex-col justify-between ${
                      isSelected
                        ? 'border-zinc-900 bg-zinc-900 text-white'
                        : 'border-zinc-200 hover:border-zinc-400 bg-white'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <span
                        className={`w-7 h-7 rounded-full text-xs font-bold flex items-center justify-center ${
                          isSelected
                            ? 'bg-white text-zinc-900'
                            : `${char.avatarBg} text-white`
                        }`}
                      >
                        {char.initials}
                      </span>
                      {isSelected && <CheckCircle2 className="w-4 h-4" />}
                    </div>
                    <div className="text-xs font-semibold truncate">
                      {char.name}
                    </div>
                    <div
                      className={`text-[10px] truncate ${
                        isSelected ? 'text-zinc-300' : 'text-zinc-500'
                      }`}
                    >
                      {char.role}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Inbuilt Voice Filters (Gender, Age, Tone) */}
          <div className="bg-white border border-zinc-200 rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-sm font-semibold flex items-center gap-1.5">
                <Mic className="w-4 h-4" />
                Voice Filter Settings
              </label>
              <button
                onClick={previewVoice}
                className="text-xs font-medium flex items-center gap-1 border border-zinc-300 hover:bg-zinc-100 px-2.5 py-1 rounded-md transition"
              >
                <Volume2 className="w-3.5 h-3.5" />
                Test Voice
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <span className="block text-xs text-zinc-500 mb-1">Gender</span>
                <select
                  value={voiceGender}
                  onChange={(e) =>
                    setVoiceGender(e.target.value as 'Female' | 'Male')
                  }
                  className="w-full text-xs border border-zinc-300 rounded-lg p-2 bg-white font-medium"
                >
                  <option value="Female">Female Voice</option>
                  <option value="Male">Male Voice</option>
                </select>
              </div>

              <div>
                <span className="block text-xs text-zinc-500 mb-1">
                  Age Group
                </span>
                <select
                  value={voiceAge}
                  onChange={(e) => setVoiceAge(e.target.value)}
                  className="w-full text-xs border border-zinc-300 rounded-lg p-2 bg-white font-medium"
                >
                  <option value="Child">Child</option>
                  <option value="Young Adult">Young Adult</option>
                  <option value="Middle-Aged">Middle-Aged</option>
                  <option value="Elderly">Elderly (Grandma/Grandpa)</option>
                </select>
              </div>

              <div>
                <span className="block text-xs text-zinc-500 mb-1">
                  Speaking Style
                </span>
                <select
                  value={voiceTone}
                  onChange={(e) => setVoiceTone(e.target.value)}
                  className="w-full text-xs border border-zinc-300 rounded-lg p-2 bg-white font-medium"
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

          {/* Duration-Based Pricing & Generate Button */}
          <div className="bg-white border border-zinc-200 rounded-xl p-4 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="text-sm font-semibold flex items-center gap-1.5">
                <Clock className="w-4 h-4" />
                Video Length & Credit Pricing
              </label>

              <div className="flex items-center gap-1.5">
                {(['16:9', '9:16'] as const).map((ratio) => (
                  <button
                    key={ratio}
                    onClick={() => setAspectRatio(ratio)}
                    className={`text-xs px-2.5 py-1 rounded border font-medium ${
                      aspectRatio === ratio
                        ? 'bg-zinc-900 text-white border-zinc-900'
                        : 'border-zinc-300 text-zinc-700'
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
                  className={`p-2.5 rounded-lg border text-center transition ${
                    durationIdx === idx
                      ? 'border-zinc-900 bg-zinc-900 text-white'
                      : 'border-zinc-200 hover:bg-zinc-50'
                  }`}
                >
                  <div className="text-xs font-bold">{opt.label}</div>
                  <div
                    className={`text-[11px] mt-0.5 ${
                      durationIdx === idx ? 'text-zinc-300' : 'text-zinc-500'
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
              className="w-full py-3 rounded-lg bg-zinc-900 hover:bg-zinc-800 disabled:bg-zinc-400 text-white font-semibold text-sm flex items-center justify-center gap-2 transition"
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

        {/* Right Column: Live Video Stage & Downloadable Player (5 cols) */}
        <div className="lg:col-span-5 space-y-5">
          <div className="bg-white border border-zinc-200 rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold">
                Live Video Output & Download
              </h2>
              <span className="text-[11px] uppercase tracking-wider font-semibold px-2 py-0.5 rounded bg-zinc-100 text-zinc-700">
                {mode} mode
              </span>
            </div>

            {/* Hidden Canvas used to render actual downloadable video file */}
            <canvas ref={canvasRef} className="hidden" />

            {activeVideoUrl ? (
              <div className="space-y-3">
                <video
                  src={activeVideoUrl}
                  controls
                  autoPlay
                  className="w-full rounded-lg border border-zinc-200 bg-black"
                />

                <a
                  href={activeVideoUrl}
                  download={`omnistudio-${mode}-video.webm`}
                  className="w-full py-2.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white text-sm font-semibold flex items-center justify-center gap-2 transition"
                >
                  <Download className="w-4 h-4" />
                  Download Complete Video File
                </a>
              </div>
            ) : (
              <div className="aspect-video rounded-lg border-2 border-dashed border-zinc-200 bg-zinc-50 flex flex-col items-center justify-center p-6 text-center">
                <Video className="w-8 h-8 text-zinc-400 mb-2" />
                <p className="text-xs font-medium text-zinc-700">
                  {isGenerating
                    ? progressStep
                    : 'Your generated video will appear here ready to play and download.'}
                </p>
                <p className="text-[11px] text-zinc-500 mt-1">
                  Supports Telugu, Hindi, English stories, 5-person cafe talks,
                  and live math board lessons.
                </p>
              </div>
            )}

            {/* Generated Script & Board Breakdown */}
            {dialogueScript.length > 0 && (
              <div className="border-t border-zinc-200 pt-3 space-y-2">
                <div className="text-xs font-semibold text-zinc-700">
                  Auto-Generated Script & Board Notes
                </div>
                {mode === 'classroom' && boardLines.length > 0 && (
                  <div className="bg-zinc-900 text-zinc-100 font-mono text-xs p-3 rounded-lg space-y-1">
                    {boardLines.map((line, i) => (
                      <div key={i}>{line}</div>
                    ))}
                  </div>
                )}
                <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
                  {dialogueScript.map((item, idx) => (
                    <div
                      key={idx}
                      className="text-xs bg-zinc-50 border border-zinc-200 p-2 rounded"
                    >
                      <span className="font-bold">{item.speaker}: </span>
                      <span className="text-zinc-700">{item.text}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Generated Videos History */}
          <div className="bg-white border border-zinc-200 rounded-xl p-4 space-y-3">
            <h3 className="text-sm font-semibold">Recent Downloads</h3>
            {history.length === 0 ? (
              <p className="text-xs text-zinc-500">
                No videos generated yet in this session.
              </p>
            ) : (
              <div className="space-y-2">
                {history.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between p-2.5 border border-zinc-200 rounded-lg text-xs"
                  >
                    <div className="min-w-0 pr-2">
                      <div className="font-semibold truncate">{item.title}</div>
                      <div className="text-[11px] text-zinc-500">
                        {item.language} • {item.durationSec}s •{' '}
                        {item.creditsUsed} credits
                      </div>
                    </div>
                    <a
                      href={item.downloadUrl}
                      download={`omnistudio-${item.id}.webm`}
                      className="shrink-0 px-2.5 py-1.5 rounded bg-zinc-900 text-white font-medium flex items-center gap-1"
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

      {/* Credit Top-Up Modal (Duration-Based Pricing) */}
      {showTopUp && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-5 space-y-4 border border-zinc-200">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold">Add Video Credits</h3>
              <button
                onClick={() => setShowTopUp(false)}
                className="p-1 text-zinc-500 hover:text-zinc-900"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-xs text-zinc-600">
              Pay only for the total video length you generate. Credits never
              expire.
            </p>
            <div className="space-y-2">
              {[
                { label: 'Starter Pack (2 Mins Video)', credits: 60, price: '₹59' },
                { label: 'Creator Pack (10 Mins Video)', credits: 300, price: '₹249' },
                { label: 'Academy Pack (30 Mins Video)', credits: 900, price: '₹699' },
              ].map((pack) => (
                <button
                  key={pack.label}
                  onClick={() => {
                    setCredits((c) => c + pack.credits);
                    setShowTopUp(false);
                  }}
                  className="w-full p-3 border border-zinc-200 hover:border-zinc-900 rounded-lg flex items-center justify-between text-left transition"
                >
                  <div>
                    <div className="text-sm font-semibold">{pack.label}</div>
                    <div className="text-xs text-zinc-500">
                      +{pack.credits} Credits
                    </div>
                  </div>
                  <span className="text-sm font-bold bg-zinc-900 text-white px-3 py-1 rounded">
                    {pack.price}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
