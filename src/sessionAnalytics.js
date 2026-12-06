export const LEVELS = {
  PRETEST: "Pretest",
  ACTIVITY_1: "Activity 1",
  ACTIVITY_2: "Activity 2",
  ACTIVITY_3: "Activity 3",
  POSTTEST: "Posttest",
};

export const LEVEL_ORDER = [
  LEVELS.PRETEST,
  LEVELS.ACTIVITY_1,
  LEVELS.ACTIVITY_2,
  LEVELS.ACTIVITY_3,
  LEVELS.POSTTEST,
];

export const ACTIVE_PLAY_STATES = new Set(["pretest", "activityProgress", "posttest"]);

export const DRAFT_STORAGE_KEY = "funlexia_pending_session";
export const IDLE_THRESHOLD_MS = 5000;

export function createEmptyLevelScores() {
  return LEVEL_ORDER.reduce((scores, level) => {
    scores[level] = 0;
    return scores;
  }, {});
}

export function createSessionAnalytics(playerName) {
  const startedAtMs = Date.now();

  return {
    playerId: playerName.trim(),
    playerName: playerName.trim(),
    startedAtMs,
    startedAt: new Date(startedAtMs).toISOString(),
    endedAtMs: null,
    endedAt: null,
    totalScore: 0,
    totalTimeSpentMs: 0,
    interactionsCount: 0,
    correctAnswers: 0,
    incorrectAnswers: 0,
    totalAttempts: 0,
    accuracyRate: 0,
    averageResponseTimeMs: 0,
    scorePerLevel: createEmptyLevelScores(),
    retriesPerQuestion: {},
    questionResponseTimes: {},
    idleTimeMs: 0,
    completionStatus: "in_progress",
    levelReached: LEVELS.PRETEST,
    lastQuestionKey: null,
    questionsCompleted: 0,
    sessionRecovered: false,
  };
}

export function getPretestQuestionKey(index) {
  return `pretest_q${index + 1}`;
}

export function getActivityQuestionKey(activityIndex, sequenceIndex) {
  return `activity${activityIndex + 1}_q${sequenceIndex + 1}`;
}

export function getPosttestQuestionKey(index) {
  return `posttest_q${index + 1}`;
}

export function getLevelForActivity(activityIndex) {
  if (activityIndex === 0) return LEVELS.ACTIVITY_1;
  if (activityIndex === 1) return LEVELS.ACTIVITY_2;
  if (activityIndex === 2) return LEVELS.ACTIVITY_3;
  return LEVELS.POSTTEST;
}

export function cloneAnalytics(session) {
  return JSON.parse(JSON.stringify(session));
}

function toSeconds(milliseconds) {
  return Number((milliseconds / 1000).toFixed(2));
}

function toMinutes(milliseconds) {
  return Number((milliseconds / 60000).toFixed(2));
}

export function buildSessionPayload(session) {
  const totalTimeSpentMs = Math.max(0, (session.endedAtMs ?? Date.now()) - session.startedAtMs);
  const accuracyRate = session.totalAttempts > 0 ? session.correctAnswers / session.totalAttempts : 0;
  const averageResponseTimeMs =
    session.questionsCompleted > 0
      ? Math.round(
          Object.values(session.questionResponseTimes).reduce(
            (sum, value) => sum + value,
            0,
          ) / session.questionsCompleted,
        )
      : 0;
  const { startedAtMs, endedAtMs, idleTimeMs, questionResponseTimes, ...rest } = session;
  const questionResponseTimesSeconds = Object.fromEntries(
    Object.entries(questionResponseTimes).map(([key, value]) => [key, toSeconds(value)]),
  );

  return {
    ...rest,
    totalScore: Object.values(session.scorePerLevel).reduce((sum, value) => sum + value, 0),
    accuracyRate,
    totalTimeSpentSeconds: toSeconds(totalTimeSpentMs),
    totalTimeSpentMinutes: toMinutes(totalTimeSpentMs),
    averageResponseTimeSeconds: toSeconds(averageResponseTimeMs),
    averageResponseTimeMinutes: toMinutes(averageResponseTimeMs),
    idleTimeSeconds: toSeconds(idleTimeMs),
    idleTimeMinutes: toMinutes(idleTimeMs),
    questionResponseTimesSeconds,
  };
}
