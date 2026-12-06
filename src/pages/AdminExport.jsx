import { useEffect, useState } from "react";
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
} from "firebase/auth";
import { collection, getDocs, orderBy, query } from "firebase/firestore";
import { auth, db } from "../firebase";

const ADMIN_EMAILS = (import.meta.env.VITE_ADMIN_EMAILS ?? "")
  .split(",")
  .map((value) => value.trim().toLowerCase())
  .filter(Boolean);

function downloadCsvFile(filename, content) {
  const blob = new Blob([content], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.setAttribute("download", filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function escapeCsvValue(value) {
  if (value === null || value === undefined) return "";

  const stringValue =
    typeof value === "object" ? JSON.stringify(value) : String(value);

  if (/[",\n]/.test(stringValue)) {
    return `"${stringValue.replace(/"/g, '""')}"`;
  }

  return stringValue;
}

function convertRowsToCsv(rows) {
  if (rows.length === 0) {
    return "Player name,Session started at,Session ended at\n";
  }

  const headers = Object.keys(rows[0]);
  const csvLines = [
    headers.map(escapeCsvValue).join(","),
    ...rows.map((row) => headers.map((header) => escapeCsvValue(row[header])).join(",")),
  ];

  return csvLines.join("\n");
}

function percentFromRatio(ratio) {
  const numericRatio = Number(ratio ?? 0);
  return `${(numericRatio * 100).toFixed(2)}%`;
}

function toSeconds(valueInMs) {
  return Number((Number(valueInMs ?? 0) / 1000).toFixed(2));
}

function toMinutes(valueInMs) {
  return Number((Number(valueInMs ?? 0) / 60000).toFixed(2));
}

function readSeconds(session, secondsKey, legacyMsKey) {
  if (session[secondsKey] !== undefined) return session[secondsKey];
  if (session[legacyMsKey] !== undefined) return toSeconds(session[legacyMsKey]);
  return 0;
}

function readMinutes(session, minutesKey, legacyMsKey) {
  if (session[minutesKey] !== undefined) return session[minutesKey];
  if (session[legacyMsKey] !== undefined) return toMinutes(session[legacyMsKey]);
  return 0;
}

function formatKeyValueSummary(record) {
  return Object.entries(record ?? {})
    .map(([key, value]) => `${key}: ${value}`)
    .join(" | ");
}

function mapSessionToReadableRow(session) {
  const scorePerLevel = session.scorePerLevel ?? {};
  const retriesPerQuestion = session.retriesPerQuestion ?? {};
  const questionResponseTimes =
    session.questionResponseTimesSeconds ??
    Object.fromEntries(
      Object.entries(session.questionResponseTimes ?? {}).map(([key, value]) => [
        key,
        toSeconds(value),
      ]),
    );

  return {
    "Player name": session.playerName ?? session.playerId ?? "",
    "Session started at": session.startedAt ?? "",
    "Session ended at": session.endedAt ?? "",
    "Completion status": session.completionStatus ?? "",
    "Level reached": session.levelReached ?? "",
    "Total score": session.totalScore ?? 0,
    "Total time in seconds": readSeconds(session, "totalTimeSpentSeconds", "totalTimeSpentMs"),
    "Total time in minutes": readMinutes(session, "totalTimeSpentMinutes", "totalTimeSpentMs"),
    "Number of interactions": session.interactionsCount ?? 0,
    "Number of correct answers": session.correctAnswers ?? 0,
    "Number of incorrect answers": session.incorrectAnswers ?? 0,
    "Total attempts": session.totalAttempts ?? 0,
    "Accuracy rate": percentFromRatio(session.accuracyRate),
    "Average response time in seconds": readSeconds(
      session,
      "averageResponseTimeSeconds",
      "averageResponseTimeMs",
    ),
    "Average response time in minutes": readMinutes(
      session,
      "averageResponseTimeMinutes",
      "averageResponseTimeMs",
    ),
    "Idle time in seconds": readSeconds(session, "idleTimeSeconds", "idleTimeMs"),
    "Idle time in minutes": readMinutes(session, "idleTimeMinutes", "idleTimeMs"),
    "Score in Pretest": scorePerLevel.Pretest ?? 0,
    "Score in Activity 1": scorePerLevel["Activity 1"] ?? 0,
    "Score in Activity 2": scorePerLevel["Activity 2"] ?? 0,
    "Score in Activity 3": scorePerLevel["Activity 3"] ?? 0,
    "Score in Posttest": scorePerLevel.Posttest ?? 0,
    "Response time by question in seconds": formatKeyValueSummary(questionResponseTimes),
    "Retries by question": formatKeyValueSummary(retriesPerQuestion),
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
    "Retries in Posttest question 6": retriesPerQuestion.posttest_q6 ?? 0,
  };
}

export default function AdminExport() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [user, setUser] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const isAdminEmail = (value) =>
    ADMIN_EMAILS.includes((value ?? "").trim().toLowerCase());

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      setError("");

      if (!nextUser) {
        setIsAdmin(false);
        return;
      }

      setIsAdmin(isAdminEmail(nextUser.email));
    });

    return () => unsubscribe();
  }, []);

  const handleLogin = async (event) => {
    event.preventDefault();
    setError("");
    setStatus("");
    setIsLoading(true);

    try {
      const credential = await signInWithEmailAndPassword(auth, email, password);
      const adminAllowed = isAdminEmail(credential.user.email);
      setIsAdmin(adminAllowed);

      if (!adminAllowed) {
        setError("This account can sign in, but it is not the configured admin email.");
      } else {
        setStatus("Admin access confirmed. You can export the CSV file now.");
      }
    } catch (loginError) {
      setError(loginError.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = async () => {
    await signOut(auth);
    setStatus("");
    setError("");
    setEmail("");
    setPassword("");
  };

  const handleExport = async () => {
    setError("");
    setStatus("Preparing the CSV export...");
    setIsLoading(true);

    try {
      const sessionsQuery = query(
        collection(db, "gameSessions"),
        orderBy("startedAt", "desc"),
      );
      const snapshot = await getDocs(sessionsQuery);
      const rows = snapshot.docs.map((doc) => mapSessionToReadableRow(doc.data()));
      const csvContent = convertRowsToCsv(rows);
      const exportDate = new Date().toISOString().slice(0, 10);
      const filename = `funlexia-player-analytics-${exportDate}.csv`;
      downloadCsvFile(filename, csvContent);
      setStatus(`CSV ready. Exported ${rows.length} session rows.`);
    } catch (exportError) {
      setError(exportError.message);
      setStatus("");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "linear-gradient(160deg, #f7f2dd 0%, #dceff8 100%)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "24px",
        fontFamily: "'Simplified Arabic Web', 'Simplified Arabic', sans-serif",
      }}
    >
      <div
        style={{
          width: "min(100%, 460px)",
          background: "rgba(255, 255, 255, 0.95)",
          borderRadius: "24px",
          padding: "28px",
          boxShadow: "0 18px 40px rgba(49, 78, 96, 0.18)",
          border: "1px solid rgba(76, 175, 80, 0.15)",
        }}
      >
        <h1 style={{ margin: 0, color: "#25435a", fontSize: "2rem" }}>Admin Export</h1>
        <p style={{ color: "#486579", marginTop: "8px", lineHeight: 1.6 }}>
          Sign in with an administrator account to download the player analytics CSV file.
        </p>

        {!user && (
          <form onSubmit={handleLogin} style={{ display: "grid", gap: "14px", marginTop: "20px" }}>
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="Admin email"
              style={{
                padding: "12px 14px",
                borderRadius: "14px",
                border: "1px solid #bfd4df",
                fontSize: "1rem",
              }}
            />
            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Password"
              style={{
                padding: "12px 14px",
                borderRadius: "14px",
                border: "1px solid #bfd4df",
                fontSize: "1rem",
              }}
            />
            <button
              type="submit"
              disabled={isLoading}
              style={{
                padding: "12px 16px",
                borderRadius: "999px",
                border: "none",
                background: "#2f8f5b",
                color: "#fff",
                fontSize: "1rem",
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              {isLoading ? "Signing in..." : "Sign in as admin"}
            </button>
          </form>
        )}

        {user && (
          <div style={{ display: "grid", gap: "14px", marginTop: "20px" }}>
            <div
              style={{
                padding: "12px 14px",
                borderRadius: "14px",
                background: isAdmin ? "#e8f6ee" : "#fff3e3",
                color: isAdmin ? "#1e6c45" : "#8a5b11",
              }}
            >
              Signed in as <strong>{user.email}</strong>
            </div>

            <button
              type="button"
              onClick={handleExport}
              disabled={!isAdmin || isLoading}
              style={{
                padding: "12px 16px",
                borderRadius: "999px",
                border: "none",
                background: isAdmin ? "#25435a" : "#a8b7c2",
                color: "#fff",
                fontSize: "1rem",
                fontWeight: 700,
                cursor: isAdmin ? "pointer" : "not-allowed",
              }}
            >
              {isLoading ? "Preparing export..." : "Download CSV export"}
            </button>

            <button
              type="button"
              onClick={handleLogout}
              style={{
                padding: "11px 16px",
                borderRadius: "999px",
                border: "1px solid #bfd4df",
                background: "#fff",
                color: "#25435a",
                fontSize: "1rem",
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              Sign out
            </button>
          </div>
        )}

        {status && <p style={{ marginTop: "18px", color: "#1e6c45" }}>{status}</p>}
        {error && <p style={{ marginTop: "18px", color: "#c0392b" }}>{error}</p>}
      </div>
    </div>
  );
}
