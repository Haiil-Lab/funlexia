import { useEffect, useRef, useState } from "react";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import beachBg from "../assets/beach-bg.png";
import woodTitle from "../assets/wood-text-title.png";
import woodSmall from "../assets/wood-text-small.png";
import gameBoard from "../assets/game board.png";
import gameLogo from "../assets/logoo.png";
import { db } from "../firebase";
import {
  ACTIVE_PLAY_STATES,
  DRAFT_STORAGE_KEY,
  IDLE_THRESHOLD_MS,
  LEVELS,
  buildSessionPayload,
  cloneAnalytics,
  createSessionAnalytics,
  getActivityQuestionKey,
  getLevelForActivity,
  getPosttestQuestionKey,
  getPretestQuestionKey,
} from "../sessionAnalytics";

import { HiHome, HiQuestionMarkCircle, HiVolumeUp, HiOutlineStar, HiStar, HiX, HiArrowNarrowRight, HiPlay } from "react-icons/hi";
import MapAnimation from "../components/MapAnimation";

// Import feedback assets
import lexiaCelebrating from "../assets/animation/lexia_celebrating.png";
import lexiaWaving from "../assets/animation/lexia_waving.png";
import lexiaClapping from "../assets/animation/lexia_clapping.png";
import lexiaTreasureVideo from "../assets/animation/lexia_treasure.mp4";
import instructionsVideo from "../assets/FunLexia_Instructions.mp4?url";

// Import audios
import clappingAudio from "../assets/audios/Clapping.mp3";
import correctAudio from "../assets/audios/correct.mp3";
import incorrectAudio from "../assets/audios/incorrect.mp3";

// Import Puzzle pieces (Sequence 1: Island)
import island_r1_c1 from "../assets/puzzles/island_puzzle/island_part_001.jpg";
import island_r1_c2 from "../assets/puzzles/island_puzzle/island_part_002.jpg";
import island_r2_c1 from "../assets/puzzles/island_puzzle/island_part_003.jpg";
import island_r2_c2 from "../assets/puzzles/island_puzzle/island_part_004.jpg";

// Import Puzzle pieces (Sequence 2: Pirate)
import pirate_r1_c1 from "../assets/puzzles/captain_puzzle/captain_part_001.jpg";
import pirate_r1_c2 from "../assets/puzzles/captain_puzzle/captain_part_002.jpg";
import pirate_r2_c1 from "../assets/puzzles/captain_puzzle/captain_part_003.jpg";
import pirate_r2_c2 from "../assets/puzzles/captain_puzzle/captain_part_004.jpg";

// Import Puzzle pieces (Sequence 3: Ship)
import ship_r1_c1 from "../assets/puzzles/ship_puzzle/image_part_001.jpg";
import ship_r1_c2 from "../assets/puzzles/ship_puzzle/image_part_002.jpg";
import ship_r2_c1 from "../assets/puzzles/ship_puzzle/image_part_003.jpg";
import ship_r2_c2 from "../assets/puzzles/ship_puzzle/image_part_004.jpg";

// Import Activity 1 Backgrounds
import seaBackground from "../assets/activity1_bg/sea_bg.jpg";
import fishBackground from "../assets/activity1_bg/fish_bg.jpg";
import birdBackground from "../assets/activity1_bg/bird_bg.png";

import act1TitleAudio from "../assets/audios/أسمعُ و أُرَكِب.mp3";
import word1Audio from "../assets/audios/بحرٌ.mp3";
import word2Audio from "../assets/audios/سمكةٌ.mp3";
import word3Audio from "../assets/audios/طائر.mp3";

import act2TitleAudio from "../assets/audios/أُرَكِبُ وأُتْمِمْ.mp3";
import act2SelectWordAudio from "../assets/audios/اختر الكلمة الصحيحة.mp3";
import act2Word1 from "../assets/audios/جزيرة.mp3";
import act2Word2 from "../assets/audios/قبطان.mp3";
import act2Word3 from "../assets/audios/سفينة.mp3";
import act2Options1 from "../assets/audios/جزيرة زجيرة أو جريزة.mp3";
import act2Options2 from "../assets/audios/قبطان قباطن أو قُبدا.mp3";
import act2Options3 from "../assets/audios/سفينة, سَفِنة أو سافنة.mp3";

// Import Pretest Audios
import q1Audio from "../assets/audios/اختر حرف الباء.mp3";
import q2Audio from "../assets/audios/اختر حرف السين.mp3";
import q3Audio from "../assets/audios/اختر حرف الحاء.mp3";
import q4Audio from "../assets/audios/كم حرف في كلمة قرد.mp3";
import q5Audio from "../assets/audios/كم حرف في كلمة قبعة.mp3";
import q6Audio from "../assets/audios/كم حرف في كلمة مغامر.mp3";

import c4Audio from "../assets/audios/2 3 أو 4.mp3";
import c5Audio from "../assets/audios/5 4 أو 6.mp3";
import c6Audio from "../assets/audios/6 7 أو 5.mp3";

// Import Activity 3 Audios
import act3TitleAudio from "../assets/audios/أسمع وأكمل.mp3";
import act3Sentence1 from "../assets/audios/فِي ٱلْبَحْرِ أَسْمَاكٌ كَثِيرَةٌ.mp3";
import act3Sentence2 from "../assets/audios/إِصْطَادَ ٱلْقُبْطَانُ أُخْطُبُوطاً ضَخْماً.mp3";
import act3Sentence3 from "../assets/audios/جَزِيرَةُ ٱلْقُرْصَانِ مَلِيئَةٌ بِٱلْمُغَامَرَات.mp3";

// Import Posttest Audios
import postQ1Audio from "../assets/audios/أختار الكلمة المكتوبة بشكل صحيح.mp3";
import postQ1Word from "../assets/audios/بحرٌ.mp3";
import postQ2Audio from "../assets/audios/أُرَتِّبُ الحروفَ لتتكوّن كلمةٌ صحيحةٌ.mp3";
import postQ2Word from "../assets/audios/شجرةٌ.mp3";
import postQ3Title from "../assets/audios/أسمعُ لِأُكَوِّنَ كلمةً صحيحة.mp3";
import postQ3Word from "../assets/audios/سفينة.mp3";
import postQ4Audio from "../assets/audios/أختار الكلمة المكتوبة بشكل صحيح.mp3";
import postQ4Word from "../assets/audios/ٱلْقُرْصَانِ.mp3";
import postQ5Title from "../assets/audios/أُكْمِلُ الكلمة التالية بالحركات المناسبة.mp3";
import postQ5Word from "../assets/audios/أُخْطُبُوطٌ.mp3";
import postQ6Title from "../assets/audios/أَسْمَعُ وأُكْمِلُ الجملة.mp3";
import postQ6Sentence from "../assets/audios/فِي ٱلْبَحْرِ أَسْمَاكٌ كثيرة.mp3";



const QUESTIONS = [
  { id: 1, type: "choice", text: "أختار حرف الباء", choices: ["ي", "ن", "ت", "ب"], correct: "ب", grid: 2, audio: q1Audio },
  { id: 2, type: "choice", text: "أختار حرف السين", choices: ["س", "ض", "ص", "د", "ش", "ط"], correct: "س", grid: 3, audio: q2Audio },
  { id: 3, type: "choice", text: "أختار حرف الحاء", choices: ["ح", "خ", "غ", "ع", "ج"], correct: "ح", layout: "x-shape", audio: q3Audio },
  { id: 4, type: "count", text: "كم حرف في كلمة قرد", word: "قرد", choices: ["4", "2", "3"], correct: "3", audio: q4Audio, choicesAudio: c4Audio },
  { id: 5, type: "count", text: "كم حرف في كلمة قبعة", word: "قبعة", choices: ["5", "4", "6"], correct: "4", audio: q5Audio, choicesAudio: c5Audio },
  { id: 6, type: "count", text: "كم حرف في كلمة مغامرة", word: "مغامرة", choices: ["6", "7", "5"], correct: "6", audio: q6Audio, choicesAudio: c6Audio }
];

const POST_QUESTIONS = [
  {
    id: 1,
    type: "choice",
    text: "أختار الكلمة المكتوبة بشكل صحيح.",
    choices: ["بحر", "بحرون", "بحز"],
    correct: "بحر",
    grid: 2,
    audio: postQ1Audio,
    audioWordFile: postQ1Word
  },
  {
    id: 2,
    type: "order",
    text: "أرتِّب الحروف لتتكوّن كلمة صحيحة:",
    choices: ["ج", "ة", "ش", "ر"],
    correct: "شجرة",
    audio: postQ2Audio,
    audioWordFile: postQ2Word
  },
  {
    id: 3,
    type: "audio-choice",
    text: "أسمع لأكوّن كلمة صحيحة:",
    audioWord: "سفينة",
    choices: ["سفينة", "سفهنة", "سفين"],
    correct: "سفينة",
    grid: 2,
    audio: postQ3Title,
    audioWordFile: postQ3Word
  },
  {
    id: 4,
    type: "choice",
    text: "أختار الكلمة المكتوبة بشكل صحيح:",
    choices: ["ٱلْقُرْسانِ", "ٱلْقُرْصَانِ", "ٱلْقُرْصَنِ"],
    correct: "ٱلْقُرْصَانِ",
    grid: 2,
    audio: postQ4Audio,
    audioWordFile: postQ4Word
  },
  {
    id: 5,
    type: "post-vowels",
    text: "أكمل الكلمة التالية بالحركات المناسبة:",
    targetWord: "أُخْطُبُوطٌ",
    correct: "أُخْطُبُوطٌ",
    options: ["ا", "ي", "و", "َ", "ِ", "ُ", "ً", "ٍ", "ٌ", "ْ", "ّ"],
    audio: postQ5Title,
    audioWordFile: postQ5Word
  },
  {
    id: 6,
    type: "audio-sentence",
    text: "أسمع وأكمل الجملة:",
    audioSentence: "فِي ٱلْبَحْرِ أَسْمَاكٌ كَثِيرَةٌ",
    displayedSentence: "فِي ٱلْبَحْرِ أَسْمَاكٌ ...",
    choices: ["كَثِيرَةٌ", "كبيرة", "كثير"],
    correct: "كَثِيرَةٌ",
    grid: 2,
    audio: postQ6Title,
    audioSentenceFile: postQ6Sentence
  }
];

const ACTIVITIES = [
  {
    id: 1,
    island: 0,
    name: "أسمع وأركب",
    type: "assembly",
    sequences: [
      { id: 1, word: "بحر", letters: ["ز", "ح", "ب", "ن", "ر", "ج"], target: "بحر", bg: seaBackground, audio: word1Audio },
      { id: 2, word: "سمكة", letters: ["ن", "م", "ش", "س", "ة", "ك", "د", "ض", "ص"], target: "سمكة", bg: fishBackground, audio: word2Audio },
      { id: 3, word: "عصفور", letters: ["ط", "ر", "س", "ص", "ظ", "ع", "ف", "و", "ز"], target: "عصفور", bg: birdBackground, audio: word3Audio }
    ]
  },
  {
    id: 2,
    island: 1,
    name: "أركب وأتمم",
    type: "puzzle",
    sequences: [
      {
        id: 1,
        pieces: [island_r1_c1, island_r1_c2, island_r2_c1, island_r2_c2],
        options: ["جزيرة", "زجيرة", "جريزة"],
        correct: "جزيرة",
        audioWord: act2Word1,
        audioOptions: act2Options1
      },
      {
        id: 2,
        pieces: [pirate_r1_c1, pirate_r1_c2, pirate_r2_c1, pirate_r2_c2],
        options: ["قبطان", "قباطن", "قبدان"],
        correct: "قبطان",
        audioWord: act2Word2,
        audioOptions: act2Options2
      },
      {
        id: 3,
        pieces: [ship_r1_c1, ship_r1_c2, ship_r2_c1, ship_r2_c2],
        options: ["سفينة", "سفنة", "سافنة"],
        correct: "سفينة",
        audioWord: act2Word3,
        audioOptions: act2Options3
      }
    ]
  },
  {
    id: 3,
    island: 2,
    name: "أسمع وأكمل",
    type: "vowels",
    sequences: [
      {
        id: 1,
        targetSentence: "فِي ٱلْبَحْرِ أَسْمَاكٌ كَثِيرَةٌ",
        options: ["ا", "ي", "و", "َ", "ِ", "ُ", "ً", "ٍ", "ٌ", "ْ", "ّ"],
        audioSentence: act3Sentence1
      },
      {
        id: 2,
        targetSentence: "إِصْطَادَ ٱلْقُبْطَانُ أُخْطُبُوطاً ضَخْمًا",
        options: ["ا", "ي", "و", "َ", "ِ", "ُ", "ً", "ٍ", "ٌ", "ْ", "ّ"],
        ignoreIndices: [33, 42],
        audioSentence: act3Sentence2
      },
      {
        id: 3,
        targetSentence: "جَزِيرَةُ ٱلْقُرْصَانِ مَلِيئَةٌ بِٱلْمُغَامَرَاتِ",
        options: ["ا", "ي", "و", "َ", "ِ", "ُ", "ً", "ٍ", "ٌ", "ْ", "ّ"],
        audioSentence: act3Sentence3
      }
    ]
  }
];

export default function Home() {
  const [gameState, setGameState] = useState("menu"); // menu, pretest, feedback, activityIntro, activityProgress, islandTransition, islandMoving
  const [showInstructions, setShowInstructions] = useState(false);
  const clappingRef = useRef(null);
  const [playerName, setPlayerName] = useState("");
  const [nameError, setNameError] = useState("");
  const [score, setScore] = useState(0);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [currentActivityIndex, setCurrentActivityIndex] = useState(0);
  const [currentSequenceIndex, setCurrentSequenceIndex] = useState(0);
  const [assembledWord, setAssembledWord] = useState("");
  const [puzzlePieces, setPuzzlePieces] = useState([]); // Pieces in random order
  const [placedPieces, setPlacedPieces] = useState([null, null, null, null]); // Pieces in specific slots
  const [puzzleComplete, setPuzzleComplete] = useState(false);
  const [isLexiaCelebrating, setIsLexiaCelebrating] = useState(false);
  const [vowelsProgressLength, setVowelsProgressLength] = useState(0);
  const [postTestIndex, setPostTestIndex] = useState(0);
  const [postTestScore, setPostTestScore] = useState(0);
  const [postOrderedLetters, setPostOrderedLetters] = useState([]);
  const analyticsSessionRef = useRef(null);
  const activeQuestionRef = useRef(null);
  const sessionSavedRef = useRef(false);
  const sessionSavingRef = useRef(false);
  const lastInteractionRef = useRef(Date.now());
  const idleStartedAtRef = useRef(null);

  const currentQuestion = QUESTIONS[currentQuestionIndex];
  const currentActivity = ACTIVITIES[currentActivityIndex];
  const currentSequence = currentActivity?.sequences[currentSequenceIndex];

  const persistDraft = () => {
    const session = analyticsSessionRef.current;
    if (!session || sessionSavedRef.current) return;
    localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(cloneAnalytics(session)));
  };

  const resolveIdleStart = (now = Date.now()) => {
    if (idleStartedAtRef.current !== null) {
      return idleStartedAtRef.current;
    }

    const inferredIdleStart = lastInteractionRef.current + IDLE_THRESHOLD_MS;
    return now >= inferredIdleStart ? inferredIdleStart : null;
  };

  const finalizeIdleTime = (now = Date.now()) => {
    const session = analyticsSessionRef.current;
    if (!session) return;

    const idleStart = resolveIdleStart(now);
    if (idleStart === null) {
      lastInteractionRef.current = now;
      return;
    }

    session.idleTimeMs += Math.max(0, now - idleStart);
    idleStartedAtRef.current = null;
    lastInteractionRef.current = now;
    persistDraft();
  };

  const markPlayerActivity = ({ countInteraction = false, now = Date.now() } = {}) => {
    const session = analyticsSessionRef.current;

    if (!session) {
      lastInteractionRef.current = now;
      return now;
    }

    let shouldPersist = false;

    const idleStart = resolveIdleStart(now);
    if (idleStart !== null) {
      session.idleTimeMs += Math.max(0, now - idleStart);
      idleStartedAtRef.current = null;
      shouldPersist = true;
    }

    lastInteractionRef.current = now;

    if (countInteraction) {
      session.interactionsCount += 1;
      shouldPersist = true;
    }

    if (shouldPersist) {
      persistDraft();
    }

    return now;
  };

  const markAnswerInteraction = () => markPlayerActivity({ countInteraction: true });

  const startQuestionTracking = (questionKey, level) => {
    if (!analyticsSessionRef.current) return;

    const currentTracked = activeQuestionRef.current;
    if (currentTracked?.questionKey === questionKey) return;

    activeQuestionRef.current = {
      questionKey,
      level,
      startedAtMs: Date.now(),
    };

    lastInteractionRef.current = Date.now();
    idleStartedAtRef.current = null;

    analyticsSessionRef.current.levelReached = level;
    analyticsSessionRef.current.lastQuestionKey = questionKey;
    persistDraft();
  };

  const recordAttempt = ({
    questionKey,
    level,
    isCorrect,
    completeQuestion = false,
    scoreDelta = 0,
  }) => {
    const session = analyticsSessionRef.current;
    if (!session) return;

    const now = markAnswerInteraction();

    if (!activeQuestionRef.current || activeQuestionRef.current.questionKey !== questionKey) {
      activeQuestionRef.current = {
        questionKey,
        level,
        startedAtMs: now,
      };
    }

    session.levelReached = level;
    session.lastQuestionKey = questionKey;
    session.totalAttempts += 1;

    if (isCorrect) {
      session.correctAnswers += 1;
    } else {
      session.incorrectAnswers += 1;
      session.retriesPerQuestion[questionKey] =
        (session.retriesPerQuestion[questionKey] ?? 0) + 1;
    }

    if (scoreDelta) {
      session.scorePerLevel[level] += scoreDelta;
    }

    if (completeQuestion) {
      const responseTimeMs = Math.max(0, now - activeQuestionRef.current.startedAtMs);
      if (!session.questionResponseTimes[questionKey]) {
        session.questionResponseTimes[questionKey] = responseTimeMs;
        session.questionsCompleted += 1;
      }
      activeQuestionRef.current = null;
    }

    persistDraft();
  };

  const startAnalyticsSession = (enteredName) => {
    const session = createSessionAnalytics(enteredName);
    analyticsSessionRef.current = session;
    activeQuestionRef.current = null;
    sessionSavedRef.current = false;
    sessionSavingRef.current = false;
    lastInteractionRef.current = Date.now();
    idleStartedAtRef.current = null;
    console.log("[FunLexia][Analytics] Session started", {
      playerId: session.playerId,
      startedAt: session.startedAt,
    });
    persistDraft();
  };

  const saveSessionToFirestore = async (session) => {
    const payload = buildSessionPayload(session);
    console.log("[FunLexia][Analytics] Saving session to Firestore", {
      collection: "gameSessions",
      playerId: payload.playerId,
      completionStatus: payload.completionStatus,
      levelReached: payload.levelReached,
      totalScore: payload.totalScore,
      totalAttempts: payload.totalAttempts,
      correctAnswers: payload.correctAnswers,
      incorrectAnswers: payload.incorrectAnswers,
      startedAt: payload.startedAt,
      endedAt: payload.endedAt,
      projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
      payload,
    });
    const docRef = await addDoc(collection(db, "gameSessions"), {
      ...payload,
      savedAt: serverTimestamp(),
    });
    console.log("[FunLexia][Analytics] Firestore save success", {
      docId: docRef.id,
      collection: "gameSessions",
    });
    return docRef;
  };

  const finalizeAndSaveSession = async (completionStatus, levelOverride) => {
    const session = analyticsSessionRef.current;
    if (!session || sessionSavedRef.current || sessionSavingRef.current) {
      console.log("[FunLexia][Analytics] Save skipped", {
        hasSession: Boolean(session),
        sessionSaved: sessionSavedRef.current,
        sessionSaving: sessionSavingRef.current,
        completionStatus,
      });
      return;
    }

    const now = Date.now();
    finalizeIdleTime(now);

    session.completionStatus = completionStatus;
    session.levelReached = levelOverride || session.levelReached;
    session.endedAtMs = now;
    session.endedAt = new Date(now).toISOString();
    sessionSavingRef.current = true;
    console.log("[FunLexia][Analytics] Finalizing session", {
      playerId: session.playerId,
      completionStatus: session.completionStatus,
      levelReached: session.levelReached,
      endedAt: session.endedAt,
    });

    try {
      await saveSessionToFirestore(session);
      sessionSavedRef.current = true;
      sessionSavingRef.current = false;
      analyticsSessionRef.current = null;
      activeQuestionRef.current = null;
      localStorage.removeItem(DRAFT_STORAGE_KEY);
    } catch (error) {
      console.error("Failed to save session analytics", error);
      console.error("[FunLexia][Analytics] Firestore save failure details", {
        message: error?.message,
        code: error?.code,
        name: error?.name,
      });
      sessionSavingRef.current = false;
      persistDraft();
    }
  };

  // Pre-load voices for reliability
  useState(() => {
    if (typeof window !== 'undefined') {
      window.speechSynthesis.getVoices();
    }
  }, []);

  const playText = (text) => {
    if (!window.speechSynthesis) return;

    // Stop any current speech
    window.speechSynthesis.cancel();

    // Create new utterance
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "ar-SA";
    utterance.pitch = 1;
    utterance.rate = 0.8; // Slightly slower for better Arabic pronunciation

    // Try to find a high quality Arabic voice
    const voices = window.speechSynthesis.getVoices();
    const arabicVoice = voices.find(v => v.lang.startsWith('ar')) || voices[0];
    if (arabicVoice) utterance.voice = arabicVoice;

    window.speechSynthesis.speak(utterance);
  };

  const playSound = (sound, startTime = 0) => {
    const audio = new Audio(sound);
    audio.currentTime = startTime;
    audio.play().catch(e => console.log("Audio play failed:", e));
  };

  const playQuestionAudios = () => {
    if (!currentQuestion) return;
    if (currentQuestion.audio) {
      const qAudio = new Audio(currentQuestion.audio);
      qAudio.play().catch(e => console.log("Audio play failed:", e));
      if (currentQuestion.choicesAudio) {
        qAudio.onended = () => {
          const cAudio = new Audio(currentQuestion.choicesAudio);
          cAudio.play().catch(e => console.log("Choices audio failed", e));
        };
      }
    }
  };

  const playActivity1Audios = (playTitle = true) => {
    if (currentActivityIndex !== 0 || !currentSequence) return;
    if (playTitle) {
      const tAudio = new Audio(act1TitleAudio);
      tAudio.play().catch(e => console.log("Audio play failed:", e));
      if (currentSequence.audio) {
        tAudio.onended = () => {
          const wAudio = new Audio(currentSequence.audio);
          wAudio.play().catch(e => console.log("Word audio failed", e));
        };
      }
    } else {
      if (currentSequence.audio) {
        const wAudio = new Audio(currentSequence.audio);
        wAudio.play().catch(e => console.log("Word audio failed", e));
      }
    }
  };

  const playActivity2Audios = (phase = 'intro', playInstruction = true) => {
    if (currentActivityIndex !== 1 || !currentSequence) return;
    
    if (phase === 'intro') {
      // Puzzle appearing phase
      if (playInstruction) {
        const tAudio = new Audio(act2TitleAudio);
        tAudio.play().catch(e => console.log("Audio play failed:", e));
        if (currentSequence.audioWord) {
          tAudio.onended = () => {
            const wAudio = new Audio(currentSequence.audioWord);
            wAudio.play().catch(e => console.log("Word audio failed", e));
          };
        }
      } else {
        // Only correct word
        if (currentSequence.audioWord) {
          const wAudio = new Audio(currentSequence.audioWord);
          wAudio.play().catch(e => console.log("Word audio failed", e));
        }
      }
    } else {
      // Post-puzzle phase
      if (playInstruction) {
        const sAudio = new Audio(act2SelectWordAudio);
        sAudio.play().catch(e => console.log("Select word audio failed", e));
        if (currentSequence.audioOptions) {
          sAudio.onended = () => {
            const oAudio = new Audio(currentSequence.audioOptions);
            oAudio.play().catch(e => console.log("Options audio failed", e));
          };
        }
      } else {
        // Only options
        if (currentSequence.audioOptions) {
          const oAudio = new Audio(currentSequence.audioOptions);
          oAudio.play().catch(e => console.log("Options audio failed", e));
        }
      }
    }
  };

  const playActivity3Audios = (playTitle = true) => {
    if (currentActivityIndex !== 2 || !currentSequence) return;
    if (playTitle) {
      const tAudio = new Audio(act3TitleAudio);
      tAudio.play().catch(e => console.log("Audio play failed:", e));
      if (currentSequence.audioSentence) {
        tAudio.onended = () => {
          const sAudio = new Audio(currentSequence.audioSentence);
          sAudio.play().catch(e => console.log("Sentence audio failed", e));
        };
      }
    } else {
      if (currentSequence.audioSentence) {
        const sAudio = new Audio(currentSequence.audioSentence);
        sAudio.play().catch(e => console.log("Sentence audio failed", e));
      }
    }
  };

  const playPosttestAudios = () => {
    const q = POST_QUESTIONS[postTestIndex];
    if (!q) return;
    if (q.audio) {
      const qAudio = new Audio(q.audio);
      qAudio.play().catch(e => console.log("Audio play failed:", e));
      if (q.audioWordFile || q.audioSentenceFile) {
        qAudio.onended = () => {
          const extraAudio = new Audio(q.audioWordFile || q.audioSentenceFile);
          extraAudio.play().catch(e => console.log("Extra audio failed", e));
        };
      }
    } else if (q.audioWordFile || q.audioSentenceFile) {
      const extraAudio = new Audio(q.audioWordFile || q.audioSentenceFile);
      extraAudio.play().catch(e => console.log("Extra audio failed", e));
    }
  };

  const stopClapping = () => {
    if (clappingRef.current) {
      clappingRef.current.pause();
      clappingRef.current.currentTime = 0;
      clappingRef.current = null;
    }
  };

  const playClapping = () => {
    stopClapping();
    const audio = new Audio(clappingAudio);
    audio.currentTime = 1;
    audio.play().catch(e => console.log("Clapping audio failed:", e));
    clappingRef.current = audio;
    
    // Auto-stop after 3 seconds
    setTimeout(() => {
      if (clappingRef.current === audio) {
        stopClapping();
      }
    }, 5000);
  };

  const checkAnswer = (answer) => {
    const questionKey = getPretestQuestionKey(currentQuestionIndex);
    if (answer === currentQuestion.correct) {
      recordAttempt({
        questionKey,
        level: LEVELS.PRETEST,
        isCorrect: true,
        completeQuestion: true,
        scoreDelta: 1,
      });
      setScore(prev => prev + 1);
      setGameState("feedback");
      playSound(correctAudio);
      playText("أحسنت! إجابة صحيحة");
    } else {
      recordAttempt({
        questionKey,
        level: LEVELS.PRETEST,
        isCorrect: false,
      });
      playSound(incorrectAudio);
      playText("حاول مرة أخرى");
    }
  };

  const checkPostAnswer = (answer, options = {}) => {
    const q = POST_QUESTIONS[postTestIndex];
    const questionKey = getPosttestQuestionKey(postTestIndex);
    const shouldTrackAnalytics = options.trackAnalytics !== false;
    if (answer === q.correct) {
      if (shouldTrackAnalytics) {
        recordAttempt({
          questionKey,
          level: LEVELS.POSTTEST,
          isCorrect: true,
          completeQuestion: true,
          scoreDelta: 1,
        });
      }
      setPostTestScore(prev => prev + 1);
      setScore(prev => prev + 1);
      setIsLexiaCelebrating(true);
      setTimeout(() => setIsLexiaCelebrating(false), 2000);
      
      if (postTestIndex >= POST_QUESTIONS.length - 1) {
        setGameState("postgame");
        playSound(correctAudio);
        playText("أحسنت! لقد أكملت اللعبة بنجاح");
      } else {
        setGameState("feedback");
        playSound(correctAudio);
        playText("أحسنت! إجابة صحيحة");
      }
    } else {
      if (shouldTrackAnalytics) {
        recordAttempt({
          questionKey,
          level: LEVELS.POSTTEST,
          isCorrect: false,
        });
      }
      playSound(incorrectAudio);
      playText("حاول مرة أخرى");
      // For ordering questions, clear chosen letters so the user can retry.
      if (q.type === "order") setPostOrderedLetters([]);
    }
  };

  const togglePostOrderLetter = (letter, idx) => {
    // For the ordering question: add letters in sequence until all slots are filled,
    // then automatically submit the assembled word.
    if (postOrderedLetters.includes(idx)) return;
    markAnswerInteraction();
    setPostOrderedLetters(prev => {
      const next = [...prev, idx];
      const q = POST_QUESTIONS[postTestIndex];
      if (q.type === "order" && next.length === q.choices.length) {
        const assembledNow = next.map(i => q.choices[i]).join('');
        checkPostAnswer(assembledNow);
      }
      return next;
    });
  };

  const submitPostOrder = () => {
    const q = POST_QUESTIONS[postTestIndex];
    const assembled = postOrderedLetters.map(i => q.choices[i]).join('');
    checkPostAnswer(assembled);
  };

  const handleLetterSelect = (letter) => {
    const questionKey = getActivityQuestionKey(currentActivityIndex, currentSequenceIndex);
    const level = getLevelForActivity(currentActivityIndex);
    const newWord = assembledWord + letter;

    if (currentSequence.target.startsWith(newWord)) {
      recordAttempt({
        questionKey,
        level,
        isCorrect: true,
        completeQuestion: newWord === currentSequence.target,
        scoreDelta: newWord === currentSequence.target ? 2 : 0,
      });
      setAssembledWord(newWord);

      if (newWord === currentSequence.target) {
        setScore(prev => prev + 2); // 2 stars for every correct activity question
        playSound(correctAudio);
        if (currentSequenceIndex < (currentActivity?.sequences?.length || 0) - 1) {
          setGameState("feedback");
          playText("أحسنت! إجابة صحيحة");
        } else {
          setGameState("islandTransition");
          playText("أحسنت! لقد أكملت المهمة بنجاح");
        }
      } else {
        // Correct partially, keep progress
        playSound(correctAudio);
        playText(letter);
        setIsLexiaCelebrating(true);
        setTimeout(() => setIsLexiaCelebrating(false), 2000);
      }
    } else {
      recordAttempt({
        questionKey,
        level,
        isCorrect: false,
      });
      // Wrong letter: DON'T update assembledWord, just feedback
      playSound(incorrectAudio);
      playText("حاول مرة أخرى");
    }
  };

  const handlePostVowelSelect = (vowel) => {
    const q = POST_QUESTIONS[postTestIndex];
    const questionKey = getPosttestQuestionKey(postTestIndex);
    let vowelCount = 0;
    let expectedVowel = null;
    let totalVowels = 0;
    for (let i = 0; i < q.targetWord.length; i++) {
      let char = q.targetWord[i];
      if (q.options.includes(char)) {
        if (vowelCount === vowelsProgressLength) expectedVowel = char;
        vowelCount++;
        totalVowels++;
      }
    }

    if (vowel === expectedVowel) {
      recordAttempt({
        questionKey,
        level: LEVELS.POSTTEST,
        isCorrect: true,
        completeQuestion: vowelsProgressLength + 1 === totalVowels,
        scoreDelta: vowelsProgressLength + 1 === totalVowels ? 1 : 0,
      });
      playSound(correctAudio);
      const nextProgress = vowelsProgressLength + 1;
      setVowelsProgressLength(nextProgress);
      
      if (nextProgress === totalVowels) {
        checkPostAnswer(q.targetWord, { trackAnalytics: false });
      }
    } else {
      recordAttempt({
        questionKey,
        level: LEVELS.POSTTEST,
        isCorrect: false,
      });
      playSound(incorrectAudio);
      playText("حاول مرة أخرى");
    }
  };

  const handleVowelSelect = (vowel) => {
    const questionKey = getActivityQuestionKey(currentActivityIndex, currentSequenceIndex);
    const level = getLevelForActivity(currentActivityIndex);
    let vowelCount = 0;
    let expectedVowel = null;
    let totalVowels = 0;
    for (let i = 0; i < currentSequence.targetSentence.length; i++) {
      let char = currentSequence.targetSentence[i];
      let isIgnored = currentSequence.ignoreIndices && currentSequence.ignoreIndices.includes(i);
      if (currentSequence.options.includes(char) && !isIgnored) {
        if (vowelCount === vowelsProgressLength) expectedVowel = char;
        vowelCount++;
        totalVowels++;
      }
    }

    if (vowel === expectedVowel) {
      recordAttempt({
        questionKey,
        level,
        isCorrect: true,
        completeQuestion: vowelsProgressLength + 1 === totalVowels,
        scoreDelta: vowelsProgressLength + 1 === totalVowels ? 2 : 0,
      });
      playSound(correctAudio);
      const nextProgress = vowelsProgressLength + 1;
      setVowelsProgressLength(nextProgress);
      
      if (nextProgress === totalVowels) {
        // Only award stars when the full sentence is complete
        setScore(prev => prev + 2);
        if (currentSequenceIndex < (currentActivity?.sequences?.length || 0) - 1) {
          setGameState("feedback");
          playText("أحسنت! إجابة صحيحة");
        } else {
          setGameState("islandTransition");
          playText("أحسنت! لقد أكملت المهمة بنجاح");
        }
      }
    } else {
      recordAttempt({
        questionKey,
        level,
        isCorrect: false,
      });
      playSound(incorrectAudio);
      playText("حاول مرة أخرى");
    }
  };

  const handlePieceDragStart = (e, pieceUrl, sourceIndex) => {
    e.dataTransfer.setData("pieceUrl", pieceUrl);
    e.dataTransfer.setData("sourceIndex", sourceIndex);
  };

  const handlePieceDrop = (e, targetIndex) => {
    e.preventDefault();
    const questionKey = getActivityQuestionKey(currentActivityIndex, currentSequenceIndex);
    const level = getLevelForActivity(currentActivityIndex);
    const pieceUrl = e.dataTransfer.getData("pieceUrl");
    const sourceIndex = parseInt(e.dataTransfer.getData("sourceIndex"));

    // Validate if this is the CORRECT piece for this specific slot
    // Pieces are [r1c1, r1c2, r2c1, r2c2] so piece at index i in currentSequence.pieces 
    // must matching targetIndex i
    if (pieceUrl === currentSequence.pieces[targetIndex]) {
      recordAttempt({
        questionKey,
        level,
        isCorrect: true,
      });
      const newPlaced = [...placedPieces];
      newPlaced[targetIndex] = pieceUrl;
      setPlacedPieces(newPlaced);

      // Remove from tray
      const newTray = puzzlePieces.filter((_, idx) => idx !== sourceIndex);
      setPuzzlePieces(newTray);

      playSound(correctAudio);
      playText("رائع");
      setIsLexiaCelebrating(true);
      setTimeout(() => setIsLexiaCelebrating(false), 2000);

      if (newPlaced.every(p => p !== null)) {
        setPuzzleComplete(true);
        playActivity2Audios('complete', true);
      }
    } else {
      recordAttempt({
        questionKey,
        level,
        isCorrect: false,
      });
      // Wrong slot
      playSound(incorrectAudio);
      playText("حاول مرة أخرى");
    }
  };

  const onDragOver = (e) => {
    e.preventDefault();
  };

  const handleWordSelect = (word) => {
    const questionKey = getActivityQuestionKey(currentActivityIndex, currentSequenceIndex);
    const level = getLevelForActivity(currentActivityIndex);
    if (word === currentSequence.correct) {
      recordAttempt({
        questionKey,
        level,
        isCorrect: true,
        completeQuestion: true,
        scoreDelta: 2,
      });
      setScore(prev => prev + 2);
      playSound(correctAudio);
      if (currentSequenceIndex < (currentActivity?.sequences?.length || 0) - 1) {
        setGameState("feedback");
        playText("أحسنت! إجابة صحيحة");
      } else {
        setGameState("islandTransition");
        playText("أحسنت! لقد أكملت المهمة بنجاح");
      }
    } else {
      recordAttempt({
        questionKey,
        level,
        isCorrect: false,
      });
      playSound(incorrectAudio);
      playText("حاول مرة أخرى");
    }
  };

  const renderMaskedPostWord = (targetWord, options, revealedCount) => {
    const elements = [];
    let currentText = "";
    let vowelCount = 0;
    const longVowels = ["ا", "ي", "و"];

    for (let i = 0; i < targetWord.length; i++) {
      const char = targetWord[i];

      if (options.includes(char)) {
        if (vowelCount < revealedCount) {
          currentText += char;
        } else {
          if (longVowels.includes(char)) {
            if (currentText) {
              elements.push(<span key={`text-${i}`}>{currentText}</span>);
              currentText = "";
            }
            elements.push(
              <span key={`char-${i}`} style={{ opacity: 0.3 }}>
                {char}
              </span>,
            );
          }
        }

        vowelCount++;
      } else {
        currentText += char;
      }
    }

    if (currentText) {
      elements.push(<span key="text-end">{currentText}</span>);
    }

    return elements;
  };

  const nextStep = () => {
    stopClapping();
    if (gameState === "feedback") {
      // ───── 1. POSTTEST FLOW ─────
      if (currentActivityIndex === -1) {
        if (postTestIndex < POST_QUESTIONS.length - 1) {
          setPostTestIndex(prev => prev + 1);
          setPostOrderedLetters([]);
          setVowelsProgressLength(0);
          setGameState("posttest");
        } else {
          setGameState("postgame");
          playText("أحسنت! لقد أكملت اللعبة بنجاح");
        }
        return;
      }

      // ───── 2. PRETEST FLOW ─────
      if (currentQuestionIndex < QUESTIONS.length) {
        if (currentQuestionIndex < QUESTIONS.length - 1) {
          setCurrentQuestionIndex(prev => prev + 1);
          setGameState("pretest");
        } else {
          setGameState("activityIntro");
          setScore(0);
          setCurrentQuestionIndex(QUESTIONS.length);
        }
        return;
      }
  
      // ───── 3. ACTIVITY SEQUENCES ─────
      if (currentActivity && currentSequenceIndex < currentActivity.sequences.length - 1) {
        const nextSeqIdx = currentSequenceIndex + 1;
        setCurrentSequenceIndex(nextSeqIdx);
        setAssembledWord("");
        setPuzzleComplete(false);
        setPlacedPieces([null, null, null, null]);
        setVowelsProgressLength(0);
        if (currentActivity.type === "puzzle") {
          setPuzzlePieces([...currentActivity.sequences[nextSeqIdx].pieces].sort(() => Math.random() - 0.5));
        }
        setGameState("activityProgress");
        return;
      }
  
      // ───── 4. END OF ACTIVITY ─────
      if (currentActivityIndex === ACTIVITIES.length - 1) {
        // ✅ LAST ACTIVITY → POSTTEST
        setPostTestIndex(0);
        setPostTestScore(0);
        setScore(0);
        setPostOrderedLetters([]);
        setVowelsProgressLength(0);
        setCurrentActivityIndex(-1); // Flag as Post-Test
        setGameState("posttest");
        playText("أحسنت! الآن لنبدأ المرحلة الأخيرة");
      } else {
        // → NEXT ISLAND
        setGameState("islandMoving");
        playText("أحسنت! لقد أكملت المهمة بنجاح");
      }
      return;
    }
  
    // ───── ISLAND MOVING ─────
    if (gameState === "islandMoving") {
      if (currentActivityIndex < ACTIVITIES.length - 1) {
        const nextIdx = currentActivityIndex + 1;
  
        setCurrentActivityIndex(nextIdx);
        setCurrentSequenceIndex(0);
        setScore(0);
        setAssembledWord("");
        setPuzzleComplete(false);
        setPlacedPieces([null, null, null, null]);
        setVowelsProgressLength(0);
  
        if (ACTIVITIES[nextIdx].type === "puzzle") {
          setPuzzlePieces([...ACTIVITIES[nextIdx].sequences[0].pieces].sort(() => Math.random() - 0.5));
        }
  
        setGameState("activityProgress");
      } else {
        // Boat has arrived at Treasure Island (final destination)
        setPostTestIndex(0);
        setPostTestScore(0);
        setScore(0);
        setPostOrderedLetters([]);
        setVowelsProgressLength(0);
        setCurrentActivityIndex(-1); // Ensure index is -1 for Posttest
        setGameState("posttest");
        playText("أحسنت! الآن لنبدأ الاختبار النهائي");
      }
    }
  };

  useEffect(() => {
    const recoverPendingSession = async () => {
      const rawDraft = localStorage.getItem(DRAFT_STORAGE_KEY);
      if (!rawDraft) {
        console.log("[FunLexia][Analytics] No pending draft session found");
        return;
      }

      try {
        const draft = JSON.parse(rawDraft);
        if (draft?.completionStatus !== "in_progress") {
          console.log("[FunLexia][Analytics] Ignoring non-active draft session", {
            completionStatus: draft?.completionStatus,
          });
          localStorage.removeItem(DRAFT_STORAGE_KEY);
          return;
        }

        console.log("[FunLexia][Analytics] Recovering pending draft session", {
          playerId: draft.playerId,
          startedAt: draft.startedAt,
        });
        const recoveredSession = {
          ...draft,
          completionStatus: "abandoned",
          sessionRecovered: true,
          endedAtMs: Date.now(),
          endedAt: new Date().toISOString(),
        };

        await saveSessionToFirestore(recoveredSession);
        localStorage.removeItem(DRAFT_STORAGE_KEY);
      } catch (error) {
        console.error("Failed to recover pending session", error);
      }
    };

    recoverPendingSession();
  }, []);

  useEffect(() => {
    const handlePageHide = () => {
      if (analyticsSessionRef.current && !sessionSavedRef.current) {
        persistDraft();
      }
    };

    window.addEventListener("pagehide", handlePageHide);
    window.addEventListener("beforeunload", handlePageHide);

    return () => {
      window.removeEventListener("pagehide", handlePageHide);
      window.removeEventListener("beforeunload", handlePageHide);
    };
  }, []);

  useEffect(() => {
    if (!analyticsSessionRef.current) return;

    if (!ACTIVE_PLAY_STATES.has(gameState) || showInstructions) {
      finalizeIdleTime();
      return;
    }

    const timer = setInterval(() => {
      if (
        idleStartedAtRef.current === null &&
        Date.now() - lastInteractionRef.current >= IDLE_THRESHOLD_MS
      ) {
        idleStartedAtRef.current = lastInteractionRef.current + IDLE_THRESHOLD_MS;
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [gameState, showInstructions]);

  useEffect(() => {
    if (!analyticsSessionRef.current) return;

    if (gameState === "pretest" && currentQuestion) {
      startQuestionTracking(getPretestQuestionKey(currentQuestionIndex), LEVELS.PRETEST);
      return;
    }

    if (gameState === "activityProgress" && currentActivity && currentSequence) {
      startQuestionTracking(
        getActivityQuestionKey(currentActivityIndex, currentSequenceIndex),
        getLevelForActivity(currentActivityIndex),
      );
      return;
    }

    if (gameState === "posttest") {
      startQuestionTracking(getPosttestQuestionKey(postTestIndex), LEVELS.POSTTEST);
    }
  }, [
    currentActivity,
    currentActivityIndex,
    currentQuestion,
    currentQuestionIndex,
    currentSequence,
    currentSequenceIndex,
    gameState,
    postTestIndex,
  ]);

  useEffect(() => {
    if (gameState === "postgame" && analyticsSessionRef.current && !sessionSavedRef.current) {
      finalizeAndSaveSession("completed", LEVELS.POSTTEST);
    }
  }, [gameState]);

  useEffect(() => {
    if (gameState === "pretest") {
      playQuestionAudios();
    }
  }, [gameState, currentQuestionIndex]);

  useEffect(() => {
    if (gameState === "activityProgress") {
      if (currentActivityIndex === 0) {
        playActivity1Audios(true);
      } else if (currentActivityIndex === 1 && !puzzleComplete) {
        playActivity2Audios('intro', true);
      } else if (currentActivityIndex === 2) {
        playActivity3Audios(true);
      }
    }
  }, [gameState, currentSequenceIndex, currentActivityIndex]);

  useEffect(() => {
    if (gameState === "posttest") {
      playPosttestAudios();
    }
  }, [gameState, postTestIndex]);

  useEffect(() => {
    if (gameState === "feedback" || gameState === "islandTransition" || gameState === "postgame") {
      playClapping();
    }

    if (gameState === "islandTransition") {
      // Auto-transition to the map moving screen after 3 seconds of celebration
      const timer = setTimeout(() => {
        setGameState("islandMoving");
      }, 3000);
      return () => clearTimeout(timer);
    }
    
    // Auto-transition for the final post-test question
    if (gameState === "feedback" && currentActivityIndex === -1 && postTestIndex >= POST_QUESTIONS.length - 1) {
      const timer = setTimeout(() => {
        setGameState("postgame");
        playText("أحسنت! لقد أكملت اللعبة بنجاح");
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [gameState, currentActivityIndex, postTestIndex]);

  useEffect(() => {
    if (gameState === "islandMoving") {
      // Automatic transition after animation
      const timer = setTimeout(() => {
        // nextStep(); // Or wait for user to click? User said "the map animation appears again ... then second activity"
        // Let's make it automatic after 4 seconds (boat movement + celebration)
      }, 4500);
      return () => clearTimeout(timer);
    }
  }, [gameState]);

  const startNextActivity = () => {
    if (currentActivity?.type === "puzzle" && currentSequence?.pieces) {
      setPuzzlePieces([...currentSequence.pieces].sort(() => Math.random() - 0.5));
      setPlacedPieces([null, null, null, null]);
      setPuzzleComplete(false);
    }
    setGameState("activityProgress");
  };

  const handleStartGame = () => {
    const trimmedName = playerName.trim();
    if (!trimmedName) {
      return;
    }

    setNameError("");
    startAnalyticsSession(trimmedName);
    setCurrentQuestionIndex(0);
    setCurrentActivityIndex(0);
    setCurrentSequenceIndex(0);
    setPostTestIndex(0);
    setPostTestScore(0);
    setPostOrderedLetters([]);
    setScore(0);
    setAssembledWord("");
    setPuzzleComplete(false);
    setPlacedPieces([null, null, null, null]);
    setVowelsProgressLength(0);
    stopClapping();
    window.speechSynthesis.cancel();
    setGameState("pretest");
  };

  const resetGame = async () => {
    if (analyticsSessionRef.current && !sessionSavedRef.current) {
      await finalizeAndSaveSession("abandoned");
    }

    setGameState("menu");
    setCurrentQuestionIndex(0);
    setCurrentActivityIndex(0);
    setCurrentSequenceIndex(0);
    setScore(0);
    setAssembledWord("");
    setPuzzleComplete(false);
    setPlacedPieces([null, null, null, null]);
    setVowelsProgressLength(0);
    setPostTestIndex(0);
    setPostTestScore(0);
    setPostOrderedLetters([]);
    setNameError("");
    stopClapping();
    window.speechSynthesis.cancel();
  };

  // DEV ONLY – skip straight to post-test
  const skipToPostTest = () => {
    setPostTestIndex(0);
    setPostTestScore(0);
    setScore(0);
    setPostOrderedLetters([]);
    setCurrentActivityIndex(-1);
    setCurrentQuestionIndex(QUESTIONS.length);
    setGameState("posttest");
  };

  // Skip to next Milestone (Dev only)
  const skipMilestone = () => {
    if (gameState === "pretest" || (gameState === "menu" && currentActivityIndex === 0)) {
       setCurrentQuestionIndex(QUESTIONS.length);
       setCurrentActivityIndex(0);
       setGameState("activityIntro");
       return;
    }
    
    if (currentActivityIndex >= 0 && currentActivityIndex < ACTIVITIES.length - 1) {
       const nextIdx = currentActivityIndex + 1;
       setCurrentActivityIndex(nextIdx);
       setCurrentSequenceIndex(0);
       setVowelsProgressLength(0);
       setAssembledWord("");
       setPuzzleComplete(false);
       setPlacedPieces([null, null, null, null]);
       setGameState("activityIntro");
       return;
    }
    
    if (currentActivityIndex === ACTIVITIES.length - 1) {
       setCurrentActivityIndex(3); // Flag for Final Stage Intro
       setGameState("activityIntro");
       return;
    }
    
    if (gameState === "posttest") {
       setGameState("postgame");
       return;
    }
  };

  return (
    <div className="page" style={{ fontFamily: "'Simplified Arabic', 'Cairo', sans-serif" }}>
      <div
        className="game-container"
        style={{
          backgroundImage: `url(${beachBg})`,
        }}
      >
        {/* Everything inside this div is the game world */}
        <div className="game-content">

          {/* ── DEV SKIP BUTTON (remove before production) ── */}
          <button
            onClick={skipMilestone}
            style={{
              position: 'fixed', bottom: '20px', left: '20px', zIndex: 9999,
              background: '#ff5722', color: '#fff', border: 'none', borderRadius: '8px',
              padding: '8px 14px', fontSize: '13px', fontWeight: 'bold', cursor: 'pointer',
              boxShadow: '0 4px 12px rgba(0,0,0,0.4)', opacity: 0.85
            }}
          >
            ⚡ DEV: Skip to next stage
          </button>

          <div className="wood-title">
            <img src={woodTitle} alt="Wood Title" />
            <div className="wood-title-content">
            <h1>
          {gameState === "posttest" || gameState === "postgame" || (gameState === "feedback" && currentActivityIndex === -1)
            ? "المرحلة الأخيرة"
            : (gameState === "activityIntro" || gameState === "activityProgress")
              ? <span className="activity-title-text">{currentActivity?.name}</span>
              : (gameState === "feedback" && currentQuestionIndex >= QUESTIONS.length)
                ? <span className="activity-title-text">{currentActivity?.name}</span>
                : "جزيرة الكنز"}
        </h1>

              {(gameState === "activityIntro" || gameState === "activityProgress") && (
                <button
                  className="title-audio-btn-outer"
                  onClick={() => {
                    if (gameState === "activityProgress") {
                      if (currentActivityIndex === 0) {
                        playActivity1Audios(false);
                      } else if (currentActivityIndex === 1) {
                        playActivity2Audios(puzzleComplete ? 'complete' : 'intro', false);
                      } else if (currentActivityIndex === 2) {
                        playActivity3Audios(false);
                      } else {
                        playText(currentActivity?.name);
                      }
                    } else {
                      playText(currentActivity?.name);
                    }
                  }}
                >
                  <HiVolumeUp className="title-audio-icon" />
                </button>
              )}
            </div>

            {/* Small wood menu next to title */}
            <div className="wood-menu-small">
              <img src={woodSmall} alt="menu wood" />
              <div className="menu-icons">
                <HiHome className="menu-icon" onClick={() => void resetGame()} style={{ cursor: 'pointer' }} />
                <HiQuestionMarkCircle 
                  className="menu-icon" 
                  onClick={() => setShowInstructions(true)} 
                  style={{ cursor: 'pointer' }} 
                />
              </div>
            </div>
          </div>

          {/* Top Right Logo */}
          <img src={gameLogo} alt="Game Logo" className="game-logo" />

          {/* Dynamic Top-Right Lexia Reaction */}
          {gameState === "activityProgress" && (
            <div className={`top-right-lexia ${isLexiaCelebrating ? 'celebrating' : 'waving'}`}>
              <img 
                src={isLexiaCelebrating ? lexiaCelebrating : lexiaWaving} 
                alt="Lexia Reaction" 
              />
            </div>
          )}

          {/* Activity/Pretest Area */}
          <div className="game-board-container">
            <img src={gameBoard} alt="Game Board" className="game-board" />

            <div className="board-overlay">
              {gameState === "menu" && <div className="menu-view" />}

              {gameState === "pretest" && currentQuestion && (
                <div className="question-container">
                  <div className={`top-rectangle ${currentQuestion?.type === 'choice' ? 'h-v-small' : 'h-large'}`}>
                    <div className="question-content-centered">
                      <div className="question-header" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px' }}>
                        <h2>{currentQuestion?.text}</h2>
                        {(currentQuestion?.audio) && (
                          <button className="title-audio-btn-outer" onClick={playQuestionAudios} style={{ background: 'transparent', border: 'none', cursor: 'pointer', padding: 0 }}>
                            <HiVolumeUp className="title-audio-icon" size={32} />
                          </button>
                        )}
                      </div>
                      {currentQuestion?.type === "count" && (
                        <div className="word-box" style={{ marginTop: '15px' }}>
                          <span className="word-text">{currentQuestion?.word}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className={`bottom-rectangle ${currentQuestion?.type === 'choice' ? 'h-v-large' : 'h-small'}`}>
                    {currentQuestion?.type === "choice" ? (
                      <div className={`choices-grid ${currentQuestion?.layout === 'x-shape' ? 'x-layout' : `grid-${currentQuestion?.grid}`}`}>
                        {currentQuestion?.layout === 'x-shape' ? (
                          [0, 1, 2, 3, 4, 5, 6, 7, 8].map((idx) => {
                            const itemMap = { 0: 0, 2: 1, 4: 2, 6: 3, 8: 4 };
                            if (itemMap[idx] !== undefined) {
                              const letter = currentQuestion?.choices?.[itemMap[idx]];
                              return (
                                <button key={letter} className="choice-circle" onClick={() => checkAnswer(letter)}>
                                  {letter}
                                </button>
                              );
                            }
                            return <div key={`empty-${idx}`} />;
                          })
                        ) : (
                          currentQuestion.choices.map((letter) => (
                            <button key={letter} className="choice-circle" onClick={() => checkAnswer(letter)}>
                              {letter}
                            </button>
                          ))
                        )}
                      </div>
                    ) : (
                      <div className="choices-row">
                        {currentQuestion.choices.map((num) => (
                          <button key={num} className="choice-circle number" onClick={() => checkAnswer(num)}>
                            {num}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {gameState === "activityIntro" && (
                <div className="activity-intro-placeholder">
                </div>
              )}

              {gameState === "activityProgress" && (
                <div className={`activity-container ${currentActivity?.type}`}>
                  <div className={`activity-header ${puzzleComplete ? 'pushed-down' : ''}`}>
                    {/* Activity Title moved to top wooden bar */}
                  </div>

                  {currentActivity?.type === "vowels" ? (
                    <div className="vowels-content" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '20px', width: '100%', transform: 'translateY(-40px)' }}>
                      <div className="top-rectangle w-assembly-top h-med" style={{ minHeight: '110px', flexShrink: 0, position: 'relative' }}>
                        <h2 style={{ direction: 'rtl', fontSize: 'clamp(18px, 3.2vw, 26px)', textAlign: 'center', lineHeight: '1.7', color: '#0d47a1', margin: 0, padding: '12px' }}>
                          {(() => {
                            let elements = [];
                            let currentWord = "";
                            let vowelCount = 0;
                            const longVowels = ["ا", "ي", "و"];
                            for (let i = 0; i < currentSequence.targetSentence.length; i++) {
                              let char = currentSequence.targetSentence[i];
                              let isIgnored = currentSequence.ignoreIndices && currentSequence.ignoreIndices.includes(i);
                              if (currentSequence.options.includes(char) && !isIgnored) {
                                if (vowelCount < vowelsProgressLength) {
                                  currentWord += char;
                                } else {
                                  if (longVowels.includes(char)) {
                                    if (currentWord) {
                                      elements.push(<span key={`text-${i}`}>{currentWord}</span>);
                                      currentWord = "";
                                    }
                                    elements.push(<span key={`char-${i}`} style={{ opacity: 0.3 }}>{char}</span>);
                                  }
                                }
                                vowelCount++;
                              } else {
                                currentWord += char;
                              }
                            }
                            if (currentWord) {
                              elements.push(<span key="text-end">{currentWord}</span>);
                            }
                            return elements;
                          })()}
                        </h2>
                        <button className="title-audio-btn-outer" style={{ position: 'absolute', right: '10px', bottom: '10px' }} onClick={() => playActivity3Audios(false)}>
                          <HiVolumeUp className="title-audio-icon" size={24} />
                        </button>
                      </div>
                      <div className="bottom-rectangle w-assembly-bottom" style={{ height: 'auto', padding: '10px', width: '44%', maxWidth: '450px' }}>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', justifyContent: 'center', direction: 'rtl' }}>
                          {currentSequence.options.map((opt, i) => (
                            <button key={i} className="vowel-fixed-circle" onClick={() => handleVowelSelect(opt)} style={{ fontSize: ["ا", "ي", "و"].includes(opt) ? '24px' : '34px' }}>
                              {opt}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  ) : currentActivity?.type === "assembly" ? (
                    <div className="assembly-content">
                      <div 
                        className="top-rectangle h-maximal w-assembly-top"
                        style={{
                          backgroundImage: currentSequence?.bg ? `url(${currentSequence.bg})` : 'none',
                          backgroundSize: 'cover',
                          backgroundPosition: 'center'
                        }}
                      >
                        <div className={`letters-selection ${currentSequence?.id === 2 ? 'letters-selection-fish-spacing' : ''}`}>
                          {currentSequence.letters.map((letter, i) => (
                            <button key={i} className="choice-circle letter" onClick={() => handleLetterSelect(letter)}>
                              {letter}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="bottom-rectangle w-assembly-bottom" style={{ height: '14%', marginBottom: '10px' }}>
                        <div className="target-word-display">
                          {currentSequence.target.split('').map((char, i) => (
                            <div key={i} className={`letter-slot ${assembledWord[i] ? 'filled' : ''}`}>
                              {assembledWord[i] || ""}
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="puzzle-content">
                      <div className="puzzle-main-view">
                        <div className={`puzzle-grid ${puzzleComplete ? 'pushed-down' : ''}`}>
                          {placedPieces.map((p, i) => (
                            <div
                              key={i}
                              className={`puzzle-slot ${p ? 'filled' : ''}`}
                              onDragOver={onDragOver}
                              onDrop={(e) => handlePieceDrop(e, i)}
                            >
                              {p ? (
                                <img src={p} alt="piece" draggable={false} />
                              ) : (
                                <img 
                                  src={currentSequence?.pieces?.[i]} 
                                  alt="guide" 
                                  className="puzzle-ghost" 
                                  draggable={false} 
                                />
                              )}
                            </div>
                          ))}
                        </div>

                        {!puzzleComplete && (
                          <div className="puzzle-pieces-tray">
                            {puzzlePieces.map((p, i) => (
                              <div
                                key={i}
                                className="puzzle-piece-btn"
                                draggable
                                onDragStart={(e) => handlePieceDragStart(e, p, i)}
                              >
                                <img src={p} alt="available piece" draggable={false} />
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                      {puzzleComplete && (
                        <div className="options-selection bottom-rectangle h-selection-area w-assembly-bottom">
                          <div className="options-inner">
                            <p>أختار الكلمة الصحيحة</p>
                            <div className="options-grid">
                              {currentSequence.options.map((option, i) => (
                                <button key={i} className="choice-circle wide" onClick={() => handleWordSelect(option)}>
                                  {option}
                                </button>
                              ))}
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}

              {gameState === "feedback" && (
                <div className="feedback-container">
                  <img src={lexiaClapping} alt="Bravo!" className="lexia-feedback" style={{ width: '280px' }} />
                  <h2 className="feedback-text">أحسنت! إجابة صحيحة</h2>
                </div>
              )}

              {gameState === "islandTransition" && (
                <div className="feedback-container celebration">
                  <img src={lexiaClapping} alt="Bravo!" className="lexia-feedback large" style={{ width: '220px' }} />
                  <h2 className="feedback-text highlight">أحسنت! لقد أكملت المهمة بنجاح</h2>
                </div>
              )}

              {/* ───────────── POST-TEST ───────────── */}
              {gameState === "posttest" && (() => {
                const pq = POST_QUESTIONS[postTestIndex];
                const isPostQ1Row = pq?.id === 1 && pq?.type === 'choice';
                const isPostQ2Order = pq?.id === 2 && pq?.type === 'order';
                const isPostQ3AudioChoice = pq?.id === 3 && pq?.type === 'audio-choice';
                const isPostQ4Choice = pq?.id === 4 && pq?.type === 'choice';
                const isPostQ5Vowels = pq?.id === 5 && pq?.type === 'post-vowels';
                const isPostQ6AudioSentence = pq?.id === 6 && pq?.type === 'audio-sentence';
                return (
                  <div className={`question-container posttest ${isPostQ1Row ? 'posttest-q1' : ''} ${isPostQ2Order ? 'posttest-q2' : ''} ${isPostQ3AudioChoice ? 'posttest-q3' : ''} ${isPostQ4Choice ? 'posttest-q4' : ''} ${isPostQ5Vowels ? 'posttest-q5' : ''} ${isPostQ6AudioSentence ? 'posttest-q6' : ''}`}>
                    
                    <div
                      className={`top-rectangle ${
                        pq.type === 'order'
                          ? isPostQ2Order
                            ? 'h-large'
                            : 'h-med'
                          : isPostQ3AudioChoice
                            ? 'h-med'
                            : isPostQ6AudioSentence
                              ? 'h-med'
                            : isPostQ5Vowels
                              ? 'h-med'
                            : 'h-v-small'
                      }`}
                      style={{ direction: 'rtl' }}
                    >
                      <div className="question-content-centered">
                        <div className="question-header" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px' }}>
                          <h2
                            style={
                              pq.type === "order"
                                ? { margin: 0, marginBottom: '6px', fontSize: 'clamp(13px, 2.4vw, 20px)', lineHeight: 1.35, color: '#3e2723' }
                                : isPostQ3AudioChoice || isPostQ5Vowels || isPostQ6AudioSentence
                                  ? { margin: 0, marginBottom: '6px', fontSize: 'clamp(13px, 2.4vw, 20px)', lineHeight: 1.35, color: '#3e2723' }
                                  : { margin: 0, marginBottom: '8px', fontSize: 'clamp(17px, 2.8vw, 25px)', color: '#3e2723' }
                            }
                          >
                            {pq.text}
                          </h2>
                          {(pq.audio || pq.audioWordFile || pq.audioSentenceFile) && (
                            <button className="title-audio-btn-outer" style={{ position: 'relative', right: 'auto', top: 'auto', margin: '0' }}
                              onClick={() => playPosttestAudios()}>
                              <HiVolumeUp className="title-audio-icon" size={28} />
                            </button>
                          )}
                        </div>

                        {pq.type === 'audio-sentence' && (
                          <p style={{ fontSize: 'clamp(18px, 3vw, 26px)', fontWeight: 'bold', color: '#0d47a1', margin: '8px 0' }}>{pq.displayedSentence}</p>
                        )}

                        {pq.type === 'post-vowels' && (
                          <h2 style={{ direction: 'rtl', fontSize: 'clamp(28px, 5vw, 46px)', textAlign: 'center', lineHeight: '1.7', color: '#0d47a1', margin: '8px 0', padding: '0 12px' }}>
                            {renderMaskedPostWord(pq.targetWord, pq.options, vowelsProgressLength)}
                          </h2>
                        )}

                        {pq.type === 'order' && (
                          <div className="post-order-wrap">
                            <div className="post-order-letters" style={{ direction: 'rtl' }}>
                              {pq.choices.map((letter, i) => {
                                const used = postOrderedLetters.includes(i);
                                return (
                                  <button
                                    key={i}
                                    className={`post-order-letter ${used ? 'used' : ''}`}
                                    type="button"
                                    onClick={() => togglePostOrderLetter(letter, i)}
                                    disabled={used}
                                  >
                                    {letter}
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    {pq.type === 'order' ? (
                      <div className="bottom-rectangle h-small">
                        <div className="post-order-assembled">
                          {pq.choices.map((_, slotIdx) => (
                            <div
                              key={slotIdx}
                              className={`post-order-slot ${postOrderedLetters[slotIdx] !== undefined ? 'filled' : ''}`}
                            >
                              {postOrderedLetters[slotIdx] !== undefined
                                ? pq.choices[postOrderedLetters[slotIdx]]
                                : ""}
                            </div>
                          ))}
                        </div>
                      </div>
                    ) : (
                      <div
                        className={`bottom-rectangle ${
                          pq.type === 'audio-sentence'
                            ? 'h-small'
                            : isPostQ1Row
                              ? 'h-small'
                              : isPostQ3AudioChoice
                                ? 'h-small'
                                : isPostQ4Choice
                                  ? 'h-small'
                                  : isPostQ5Vowels
                                    ? 'h-med'
                                : 'h-v-large'
                        }`}
                      >
                        {isPostQ3AudioChoice ? (
                          <div className="posttest-q3-choices-row" style={{ direction: 'rtl' }}>
                            {pq.choices.map((choice, i) => (
                              <button key={i} className="choice-circle wide posttest-q3-choice" onClick={() => checkPostAnswer(choice)}>
                                {choice}
                              </button>
                            ))}
                          </div>
                        ) : isPostQ4Choice ? (
                          <div className="posttest-q4-choices-row" style={{ direction: 'rtl' }}>
                            {pq.choices.map((choice, i) => (
                              <button key={i} className="choice-circle wide posttest-q4-choice" onClick={() => checkPostAnswer(choice)}>
                                {choice}
                              </button>
                            ))}
                          </div>
                        ) : pq.type === 'post-vowels' ? (
                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', justifyContent: 'center', direction: 'rtl', padding: '10px' }}>
                            {pq.options.map((opt, i) => (
                              <button key={i} className="vowel-fixed-circle" onClick={() => handlePostVowelSelect(opt)} style={{ fontSize: ["ا", "ي", "و"].includes(opt) ? '24px' : '34px' }}>
                                {opt}
                              </button>
                            ))}
                          </div>
                        ) : isPostQ6AudioSentence ? (
                          <div className="posttest-q6-choices-row" style={{ direction: 'rtl' }}>
                            {pq.choices.map((choice, i) => (
                              <button key={i} className="choice-circle wide posttest-q6-choice" onClick={() => checkPostAnswer(choice)}>
                                {choice}
                              </button>
                            ))}
                          </div>
                        ) : (
                          <div className={isPostQ1Row ? 'posttest-choices-row' : `choices-grid grid-${pq.grid || 2}`}>
                            {pq.choices.map((choice, i) => (
                              <button key={i} className="choice-circle wide" onClick={() => checkPostAnswer(choice)}>
                                {choice}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })()}

              {/* ───────────── FINAL RESULTS ───────────── */}
              {gameState === "postgame" && (
                <div className="feedback-container celebration final-celebration" style={{ flexDirection: 'column', gap: '7px', padding: '12px' }}>

                  <div className="celebration-video-wrapper">
                    <video 
                      src={lexiaTreasureVideo} 
                      autoPlay 
                      loop 
                      muted 
                      playsInline
                      className="lexia-treasure-vid"
                    />
                  </div>

                  <h2 className="feedback-text highlight" style={{ fontSize: 'clamp(17px, 2.8vw, 23px)', margin: '3px 0' }}>🎉 أحسنت! وجدنا الكنز</h2>
                  <p style={{ fontSize: 'clamp(16px, 2.5vw, 20px)', color: '#fff', textShadow: '0 2px 8px rgba(0,0,0,0.8)', fontWeight: 'bold', margin: '3px 0' }}>
                    نتيجتك: {postTestScore} / {POST_QUESTIONS.length}
                  </p>
                  
                  <button className="start-button large" onClick={() => void resetGame()} style={{ marginTop: '3px', padding: '6px 18px', fontSize: '15px', display: 'flex', alignItems: 'center', gap: '7px' }}>
                    العب مرة أخرى <HiArrowNarrowRight size={20} />
                  </button>
                </div>
              )}

            </div>
          </div>          {/* Bottom Controls */}
          <div className="bottom-controls">
            {(gameState === "menu" || gameState === "activityIntro" || gameState === "islandMoving") && (
              <div style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '10px', transform: 'translateY(-30px)' }}>
                <div style={{ width: '100%', padding: '0 20px' }}>
                  <MapAnimation
                    staticIslandIndex={gameState === "activityIntro" ? (currentActivityIndex === 3 ? 3 : currentActivity?.island) : null}
                    moveSequence={gameState === "islandMoving" ? { from: currentActivityIndex, to: currentActivityIndex + 1 } : null}
                  />
                </div>

                {/* Activity title and button appearing below the map in Intro state */}
                {gameState === "activityIntro" && (
                  <div className="activity-intro-controls">
                    <button className="start-button" onClick={currentActivityIndex === 3 ? skipToPostTest : startNextActivity} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      {currentActivityIndex === 0 ? "المرحلة الأولى" : 
                       currentActivityIndex === 1 ? "المرحلة الثانية" :
                       currentActivityIndex === 2 ? "المرحلة الثالثة" : "المرحلة الأخيرة"}
                      <HiPlay size={24} />
                    </button>
                  </div>
                )}

                {gameState === "islandMoving" && (
                  <div className="activity-intro-controls">
                    <button className="start-button" onClick={nextStep} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      {currentActivityIndex === 0 ? "المرحلة الثانية" : 
                       currentActivityIndex === 1 ? "المرحلة الثالثة" : "المرحلة الأخيرة"}
                      <HiPlay size={24} />
                    </button>
                  </div>
                )}


                {gameState === "menu" && (
                  <div className="menu-start-panel">
                    <div className="start-btn-container menu-start-controls">
                      <input
                        id="player-name"
                        type="text"
                        className="player-name-input inline"
                        value={playerName}
                        onChange={(event) => {
                          setPlayerName(event.target.value);
                          if (nameError) setNameError("");
                        }}
                        placeholder="أكتب اسمي"
                        maxLength={40}
                        dir="rtl"
                        aria-label="أكتب اسمي"
                      />
                      <button
                        className="start-button"
                        onClick={handleStartGame}
                      >
                        أبدأ اللعبة
                      </button>
                      <button className="audio-button" onClick={() => playText("أبدأ اللعبة")} aria-label="Play sound" style={{ width: '45px', height: '45px' }}>
                        <HiVolumeUp size={24} />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {gameState === "feedback" && !(currentActivityIndex === -1 && postTestIndex >= POST_QUESTIONS.length - 1) && (
              <div className="start-btn-container feedback-btn-wrapper">
                <button className="start-button next-btn" onClick={nextStep}>
                  {currentActivityIndex === 0 && currentQuestionIndex >= QUESTIONS.length - 1 && gameState === "feedback"
                      ? "التالي"
                      : "السؤال التالي"}
                  <HiArrowNarrowRight size={24} />
                </button>
              </div>
            )}

            {/* Score Bar */}
            <div className="score-bar">
              {[...Array(6)].map((_, i) => (
                i < score ? (
                  <HiStar key={i} className="star-icon active" style={{ color: '#FFD700' }} />
                ) : (
                  <HiOutlineStar key={i} className="star-icon inactive" />
                )
              ))}
            </div>
          </div>
        </div>

        {/* ───────────── INSTRUCTIONS PAGE (Moved Outside Board) ───────────── */}
        {showInstructions && (
          <div className="instructions-overlay">
            <div className="instructions-modal">
              <button className="close-instructions-btn" onClick={() => setShowInstructions(false)}>
                <HiX />
              </button>
              <div className="instructions-header">
                <h2>تعليمات اللعبة</h2>
              </div>
              <div className="instructions-body scroll-content">
                <div className="instructions-text">
                  <p className="main-intro">مرحباً بك في جزيرة الكنز! أستكشف الجزر المليئة بالمغامرات وأتبع التعليمات التالية:</p>
                  
                  <div className="activity-rules">
                    <div className="rule-item pretest-rule">
                      <strong>📝 الاختبار التمهيدي:</strong>
                      <p>أجيب على الأسئلة البسيطة لتقييم مستواي قبل البدء في المغامرة الكبرى.</p>
                    </div>
                    <div className="rule-item">
                      <strong>🏝️ المرحلة الأولى (أسمع وأركب):</strong>
                      <p>أستمع إلى الكلمة جيداً، ثم أسحب الحروف لترتيبها وتكوين الكلمة الصحيحة.</p>
                    </div>
                    <div className="rule-item">
                      <strong>🧩 المرحلة الثانية (أركب وأتمم):</strong>
                      <p>أحل لغز الصورة أولاً، ثم أختار الكلمة الصحيحة التي تعبر عن الصورة من بين الخيارات.</p>
                    </div>
                    <div className="rule-item">
                      <strong>✍️ المرحلة الثالثة (كلمات و حركات):</strong>
                      <p>أكمل الجملة بوضع الحركات (َ ِ ُ ً ٍ ٌ ْ ّ ا ي و) في أماكنها الصحيحة لتكتمل الكلمة.</p>
                    </div>
                    <div className="rule-item">
                      <strong>🏆 المرحلة الأخيرة (الاختبار النهائي):</strong>
                      <p>أجيب على الأسئلة النهائية لأجد الكنز المفقود وأختم المغامرة!</p>
                    </div>
                  </div>

                  <div className="instructions-video-container">
                    <video 
                      controls 
                      autoPlay 
                      playsInline
                      className="instructions-video-player"
                      poster={gameLogo}
                    >
                      <source src={instructionsVideo} type="video/mp4" />
                      تحميل الفيديو...
                    </video>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
