import { useState } from "react";
import { useAuthStore } from "../store/useAuthStore";
import { applyThemeClass, useUIStore } from "../store/useUIStore";
import { db } from "../lib/db";
import type { ThemeMode, ViewMode } from "../types";

const THEME_OPTIONS: { key: ThemeMode; label: string }[] = [
  { key: "light", label: "בהיר" },
  { key: "dark", label: "כהה" },
  { key: "system", label: "אוטומטי (לפי המכשיר)" },
];

const VIEW_OPTIONS: { key: ViewMode; label: string }[] = [
  { key: "day", label: "יומית" },
  { key: "week", label: "שבועית" },
  { key: "month", label: "חודשית" },
  { key: "year", label: "שנתית" },
];

export default function Settings() {
  const { user, signOut, updateProfile, changePassword } = useAuthStore();
  const { theme, setTheme, online } = useUIStore();
  const [name, setName] = useState(user?.name ?? "");
  const [email, setEmail] = useState(user?.email ?? "");
  const [newPassword, setNewPassword] = useState("");
  const [defaultView, setDefaultView] = useState<ViewMode>(
    user ? db.getSettings(user.id).defaultView : "week",
  );
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");

  if (!user) return null;

  function handleTheme(t: ThemeMode) {
    setTheme(t);
    applyThemeClass(t);
    db.saveSettings(user!.id, { ...db.getSettings(user!.id), theme: t });
  }

  function handleDefaultView(v: ViewMode) {
    setDefaultView(v);
    db.saveSettings(user!.id, { ...db.getSettings(user!.id), defaultView: v });
  }

  async function handleSaveProfile() {
    setErr("");
    setMsg("");
    try {
      await updateProfile({ name, email });
      setMsg("הפרטים עודכנו בהצלחה");
    } catch (e) {
      setErr(e instanceof Error ? e.message : "שגיאה בעדכון הפרטים");
    }
  }

  async function handleChangePassword() {
    setErr("");
    setMsg("");
    if (newPassword.length < 4) {
      setErr("הסיסמה חייבת להכיל לפחות 4 תווים");
      return;
    }
    await changePassword(newPassword);
    setNewPassword("");
    setMsg("הסיסמה שונתה בהצלחה");
  }

  return (
    <div className="h-full overflow-y-auto p-4 sm:p-6">
      <div className="mx-auto max-w-lg space-y-6">
        <h1 className="text-xl font-bold">הגדרות</h1>

        <section
          className="space-y-3 rounded-2xl border p-4"
          style={{ borderColor: "var(--color-border)", background: "var(--color-card)" }}
        >
          <h2 className="font-semibold">פרטי חשבון</h2>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="שם מלא"
            className="w-full rounded-lg border px-3 py-2 text-sm outline-none"
            style={{ borderColor: "var(--color-border)", background: "var(--color-bg)" }}
          />
          <input
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="אימייל"
            dir="ltr"
            className="w-full rounded-lg border px-3 py-2 text-sm text-right outline-none"
            style={{ borderColor: "var(--color-border)", background: "var(--color-bg)" }}
          />
          <button
            onClick={handleSaveProfile}
            className="rounded-lg px-4 py-2 text-sm font-semibold text-white"
            style={{ background: "var(--color-primary)" }}
          >
            שמירת פרטים
          </button>
        </section>

        <section
          className="space-y-3 rounded-2xl border p-4"
          style={{ borderColor: "var(--color-border)", background: "var(--color-card)" }}
        >
          <h2 className="font-semibold">שינוי סיסמה</h2>
          <input
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder="סיסמה חדשה"
            className="w-full rounded-lg border px-3 py-2 text-sm outline-none"
            style={{ borderColor: "var(--color-border)", background: "var(--color-bg)" }}
          />
          <button
            onClick={handleChangePassword}
            className="rounded-lg border px-4 py-2 text-sm font-semibold"
            style={{ borderColor: "var(--color-border)" }}
          >
            עדכון סיסמה
          </button>
        </section>

        {(msg || err) && (
          <div className={`text-sm font-medium ${err ? "text-red-500" : "text-green-600"}`}>{err || msg}</div>
        )}

        <section
          className="space-y-3 rounded-2xl border p-4"
          style={{ borderColor: "var(--color-border)", background: "var(--color-card)" }}
        >
          <h2 className="font-semibold">תצוגה</h2>
          <div>
            <div className="mb-1.5 text-sm" style={{ color: "var(--color-text-secondary)" }}>
              מצב תצוגה
            </div>
            <div className="flex flex-wrap gap-2">
              {THEME_OPTIONS.map((opt) => (
                <button
                  key={opt.key}
                  onClick={() => handleTheme(opt.key)}
                  className="rounded-lg border px-3 py-1.5 text-sm font-medium"
                  style={{
                    borderColor: theme === opt.key ? "var(--color-primary)" : "var(--color-border)",
                    background: theme === opt.key ? "var(--color-primary)" : "transparent",
                    color: theme === opt.key ? "#fff" : "var(--color-text)",
                  }}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
          <div>
            <div className="mb-1.5 text-sm" style={{ color: "var(--color-text-secondary)" }}>
              תצוגת ברירת מחדל בכניסה
            </div>
            <div className="flex flex-wrap gap-2">
              {VIEW_OPTIONS.map((opt) => (
                <button
                  key={opt.key}
                  onClick={() => handleDefaultView(opt.key)}
                  className="rounded-lg border px-3 py-1.5 text-sm font-medium"
                  style={{
                    borderColor: defaultView === opt.key ? "var(--color-primary)" : "var(--color-border)",
                    background: defaultView === opt.key ? "var(--color-primary)" : "transparent",
                    color: defaultView === opt.key ? "#fff" : "var(--color-text)",
                  }}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </section>

        <section
          className="flex items-center justify-between rounded-2xl border p-4"
          style={{ borderColor: "var(--color-border)", background: "var(--color-card)" }}
        >
          <div>
            <div className="font-semibold">מצב סנכרון</div>
            <div className="text-sm" style={{ color: "var(--color-text-secondary)" }}>
              הנתונים נשמרים במכשיר זה
            </div>
          </div>
          <span
            className="flex items-center gap-1.5 text-sm font-medium"
            style={{ color: online ? "#16A34A" : "#F59E0B" }}
          >
            <span className="h-2 w-2 rounded-full" style={{ background: online ? "#16A34A" : "#F59E0B" }} />
            {online ? "מחובר" : "לא מקוון"}
          </span>
        </section>

        <button
          onClick={signOut}
          className="w-full rounded-xl border py-2.5 text-sm font-semibold text-red-500 hover:bg-red-500/5"
          style={{ borderColor: "var(--color-border)" }}
        >
          התנתקות מהחשבון
        </button>
      </div>
    </div>
  );
}
