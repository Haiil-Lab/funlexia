import admin from "firebase-admin";
import { HttpsError, onCall } from "firebase-functions/v2/https";

admin.initializeApp();

const db = admin.firestore();

function escapeCsvValue(value) {
  if (value === null || value === undefined) return "";

  const stringValue =
    typeof value === "object" ? JSON.stringify(value) : String(value);

  if (/[",\n]/.test(stringValue)) {
    return `"${stringValue.replace(/"/g, '""')}"`;
  }

  return stringValue;
}

function percentFromRatio(ratio) {
  const numericRatio = Number(ratio ?? 0);
  return `${(numericRatio * 100).toFixed(2)}%`;
}

function mapSessionToReadableRow(session) {
  const scorePerLevel = session.scorePerLevel ?? {};
  const retriesPerQuestion = session.retriesPerQuestion ?? {};

  return {
    "Player name": session.playerName ?? session.playerId ?? "",
    "Session started at": session.startedAt ?? "",
    "Session ended at": session.endedAt ?? "",
    "Completion status": session.completionStatus ?? "",
    "Level reached": session.levelReached ?? "",
    "Total score": session.totalScore ?? 0,
    "Total time in seconds": session.totalTimeSpentSeconds ?? 0,
    "Total time in minutes": session.totalTimeSpentMinutes ?? 0,
    "Number of interactions": session.interactionsCount ?? 0,
    "Number of correct answers": session.correctAnswers ?? 0,
    "Number of incorrect answers": session.incorrectAnswers ?? 0,
    "Total attempts": session.totalAttempts ?? 0,
    "Accuracy rate": percentFromRatio(session.accuracyRate),
    "Average response time in seconds": session.averageResponseTimeSeconds ?? 0,
    "Average response time in minutes": session.averageResponseTimeMinutes ?? 0,
    "Idle time in seconds": session.idleTimeSeconds ?? 0,
    "Idle time in minutes": session.idleTimeMinutes ?? 0,
    "Score in Pretest": scorePerLevel.Pretest ?? 0,
    "Score in Activity 1": scorePerLevel["Activity 1"] ?? 0,
    "Score in Activity 2": scorePerLevel["Activity 2"] ?? 0,
    "Score in Activity 3": scorePerLevel["Activity 3"] ?? 0,
    "Score in Posttest": scorePerLevel.Posttest ?? 0,
    "Retries in Pretest question 1": retriesPerQuestion.pretest_q1 ?? 0,
    "Retries in Pretest question 2": retriesPerQuestion.pretest_q2 ?? 0,
    "Retries in Pretest question 3": retriesPerQuestion.pretest_q3 ?? 0,
    "Retries in Pretest question 4": retriesPerQuestion.pretest_q4 ?? 0,
    "Retries in Pretest question 5": retriesPerQuestion.pretest_q5 ?? 0,
    "Retries in Pretest question 6": retriesPerQuestion.pretest_q6 ?? 0,
    "Retries in Activity 1 question 1": retriesPerQuestion.activity1_q1 ?? 0,
    "Retries in Activity 1 question 2": retriesPerQuestion.activity1_q2 ?? 0,
    "Retries in Activity 1 question 3": retriesPerQuestion.activity1_q3 ?? 0,
    "Retries in Activity 2 question 1": retriesPerQuestion.activity2_q1 ?? 0,
    "Retries in Activity 2 question 2": retriesPerQuestion.activity2_q2 ?? 0,
    "Retries in Activity 2 question 3": retriesPerQuestion.activity2_q3 ?? 0,
    "Retries in Activity 3 question 1": retriesPerQuestion.activity3_q1 ?? 0,
    "Retries in Activity 3 question 2": retriesPerQuestion.activity3_q2 ?? 0,
    "Retries in Activity 3 question 3": retriesPerQuestion.activity3_q3 ?? 0,
    "Retries in Posttest question 1": retriesPerQuestion.posttest_q1 ?? 0,
    "Retries in Posttest question 2": retriesPerQuestion.posttest_q2 ?? 0,
    "Retries in Posttest question 3": retriesPerQuestion.posttest_q3 ?? 0,
    "Retries in Posttest question 4": retriesPerQuestion.posttest_q4 ?? 0,
    "Retries in Posttest question 5": retriesPerQuestion.posttest_q5 ?? 0,
    "Retries in Posttest question 6": retriesPerQuestion.posttest_q6 ?? 0
  };
}

function convertRowsToCsv(rows) {
  if (rows.length === 0) {
    return "Player name,Session started at,Session ended at\n";
  }

  const headers = Object.keys(rows[0]);
  const lines = [
    headers.map(escapeCsvValue).join(","),
    ...rows.map((row) => headers.map((header) => escapeCsvValue(row[header])).join(",")),
  ];

  return lines.join("\n");
}

export const exportGameSessionsCsv = onCall(async (request) => {
  if (!request.auth?.token?.admin) {
    throw new HttpsError(
      "permission-denied",
      "Only administrators can export player analytics.",
    );
  }

  const snapshot = await db.collection("gameSessions").orderBy("startedAt", "desc").get();
  const rows = snapshot.docs.map((doc) => mapSessionToReadableRow(doc.data()));
  const csvContent = convertRowsToCsv(rows);
  const exportDate = new Date().toISOString().slice(0, 10);

  return {
    filename: `funlexia-player-analytics-${exportDate}.csv`,
    csvContent,
    rowCount: rows.length,
  };
});
