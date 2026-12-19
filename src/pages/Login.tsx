import { useState } from "react";
import Logo from "../components/Logo";
import { useAuthStore } from "../store/useAuthStore";

type Mode = "signin" | "signup" | "reset";

export default function Login() {
  const { signIn, signUp, resetPassword } = useAuthStore();
  const [mode, setMode] = useState<Mode>("signin");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [password2, setPassword2] = useState("");
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setInfo("");
    setLoading(true);
    try {
      if (mode === "signup") {
        if (!name.trim()) throw new Error("יש להזין שם מלא");
        if (password.length < 4) throw new Error("הסיסמה חייבת להכיל לפחות 4 תווים");
        if (password !== password2) throw new Error("הסיסמאות אינן תואמות");
        await signUp(name, email, password);
      } else if (mode === "signin") {
        await signIn(email, password);
      } else {
        if (password.length < 4) throw new Error("הסיסמה חייבת להכיל לפחות 4 תווים");
        if (password !== password2) throw new Error("הסיסמאות אינן תואמות");
        await resetPassword(email, password);
        setInfo("הסיסמה עודכנה בהצלחה, אפשר להתחבר");
        setMode("signin");
        setPassword("");
        setPassword2("");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "אירעה שגיאה");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex h-full items-center justify-center p-4" style={{ background: "var(--color-bg)" }}>
      <div
        className="w-full max-w-sm animate-pop-in rounded-2xl border p-6 shadow-lg"
        style={{ borderColor: "var(--color-border)", background: "var(--color-card)" }}
      >
        <div className="mb-6 flex justify-center">
          <Logo size={34} />
        </div>

        <h2 className="mb-1 text-center text-lg font-bold">
          {mode === "signin" && "התחברות לחשבון"}
          {mode === "signup" && "יצירת חשבון חדש"}
          {mode === "reset" && "שחזור סיסמה"}
        </h2>
        <p className="mb-5 text-center text-sm" style={{ color: "var(--color-text-secondary)" }}>
          נהל את לוח הזמנים שלך מכל מכשיר
        </p>

        <form onSubmit={handleSubmit} className="space-y-3">
          {mode === "signup" && (
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="שם מלא"
              className="w-full rounded-lg border px-3 py-2.5 text-sm outline-none"
              style={{ borderColor: "var(--color-border)", background: "var(--color-bg)" }}
            />
          )}
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="כתובת אימייל"
            dir="ltr"
            className="w-full rounded-lg border px-3 py-2.5 text-sm outline-none text-right"
            style={{ borderColor: "var(--color-border)", background: "var(--color-bg)" }}
          />
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder={mode === "reset" ? "סיסמה חדשה" : "סיסמה"}
            className="w-full rounded-lg border px-3 py-2.5 text-sm outline-none"
            style={{ borderColor: "var(--color-border)", background: "var(--color-bg)" }}
          />
          {(mode === "signup" || mode === "reset") && (
            <input
              type="password"
              required
              value={password2}
              onChange={(e) => setPassword2(e.target.value)}
              placeholder="אימות סיסמה"
              className="w-full rounded-lg border px-3 py-2.5 text-sm outline-none"
              style={{ borderColor: "var(--color-border)", background: "var(--color-bg)" }}
            />
          )}

          {error && <div className="text-sm font-medium text-red-500">{error}</div>}
          {info && <div className="text-sm font-medium text-green-600">{info}</div>}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg py-2.5 text-sm font-semibold text-white shadow-sm disabled:opacity-60"
            style={{ background: "var(--color-primary)" }}
          >
            {loading ? "רגע..." : mode === "signin" ? "התחברות" : mode === "signup" ? "הרשמה" : "איפוס סיסמה"}
          </button>
        </form>

        <div className="mt-4 flex flex-col items-center gap-1.5 text-sm">
          {mode === "signin" && (
            <>
              <button onClick={() => setMode("reset")} className="font-medium" style={{ color: "var(--color-primary)" }}>
                שכחתי סיסמה
              </button>
              <span style={{ color: "var(--color-text-secondary)" }}>
                אין לך חשבון?{" "}
                <button onClick={() => setMode("signup")} className="font-semibold" style={{ color: "var(--color-primary)" }}>
                  הרשמה
                </button>
              </span>
            </>
          )}
          {mode !== "signin" && (
            <button onClick={() => setMode("signin")} className="font-medium" style={{ color: "var(--color-primary)" }}>
              חזרה להתחברות
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
