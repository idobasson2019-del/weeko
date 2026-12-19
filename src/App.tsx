import { useEffect, useState } from "react";
import { useAuthStore } from "./store/useAuthStore";
import { useEventsStore } from "./store/useEventsStore";
import { applyThemeClass, useUIStore } from "./store/useUIStore";
import { db } from "./lib/db";
import Login from "./pages/Login";
import SettingsPage from "./pages/Settings";
import Sidebar from "./components/Sidebar";
import TopBar from "./components/TopBar";
import MobileNav from "./components/MobileNav";
import EventModal from "./components/EventModal";
import WeekView from "./views/WeekView";
import DayView from "./views/DayView";
import MonthView from "./views/MonthView";
import YearView from "./views/YearView";
import type { WeekoEvent } from "./types";

export default function App() {
  const { user, ready, init } = useAuthStore();
  const { events, load } = useEventsStore();
  const { view, selectedDate, sidebarOpen, theme, setView, setSelectedDate, goToday, toggleSidebar, setTheme, setOnline, online } =
    useUIStore();

  const [page, setPage] = useState<"calendar" | "settings">("calendar");
  const [modal, setModal] = useState<
    | null
    | { mode: "new"; date: Date; startMin: number }
    | { mode: "edit"; event: WeekoEvent }
  >(null);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);

  useEffect(() => {
    init();
  }, [init]);

  useEffect(() => {
    if (!user) return;
    load(user.id);
    const settings = db.getSettings(user.id);
    setTheme(settings.theme);
    applyThemeClass(settings.theme);
    setView(settings.defaultView);
  }, [user, load, setTheme, setView]);

  useEffect(() => {
    if (theme === "system") {
      const mq = window.matchMedia("(prefers-color-scheme: dark)");
      const handler = () => applyThemeClass("system");
      mq.addEventListener("change", handler);
      return () => mq.removeEventListener("change", handler);
    }
  }, [theme]);

  useEffect(() => {
    function onResize() {
      setIsMobile(window.innerWidth < 768);
    }
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  useEffect(() => {
    function goOnline() {
      setOnline(true);
    }
    function goOffline() {
      setOnline(false);
    }
    window.addEventListener("online", goOnline);
    window.addEventListener("offline", goOffline);
    return () => {
      window.removeEventListener("online", goOnline);
      window.removeEventListener("offline", goOffline);
    };
  }, [setOnline]);

  if (!ready) return null;
  if (!user) return <Login />;

  function openNew(date: Date, startMin: number) {
    setModal({ mode: "new", date, startMin });
  }

  function openEdit(event: WeekoEvent) {
    setModal({ mode: "edit", event });
  }

  function minutesToTime(min: number): string {
    const m = Math.max(0, Math.min(1439, Math.round(min)));
    return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
  }

  return (
    <div className="flex h-screen w-screen overflow-hidden" style={{ background: "var(--color-bg)" }}>
      {!isMobile && (
        <Sidebar
          open={sidebarOpen}
          view={view}
          selectedDate={selectedDate}
          events={events}
          user={user}
          page={page}
          onChangeView={setView}
          onSelectDay={setSelectedDate}
          onToday={goToday}
          onNewEvent={() => openNew(selectedDate, 9 * 60)}
          onOpenSettings={() => setPage("settings")}
          onOpenCalendar={() => setPage("calendar")}
        />
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar
          view={view}
          selectedDate={selectedDate}
          online={online}
          onChangeDate={setSelectedDate}
          onToday={goToday}
          onToggleSidebar={toggleSidebar}
          sidebarOpen={sidebarOpen}
          isMobile={isMobile}
        />

        <main className={`min-h-0 flex-1 ${isMobile ? "pb-16" : ""}`}>
          {page === "settings" ? (
            <SettingsPage />
          ) : view === "day" ? (
            <DayView selectedDate={selectedDate} events={events} onOpenNew={openNew} onOpenEdit={openEdit} />
          ) : view === "week" ? (
            <WeekView selectedDate={selectedDate} events={events} onOpenNew={openNew} onOpenEdit={openEdit} />
          ) : view === "month" ? (
            <MonthView
              selectedDate={selectedDate}
              events={events}
              onSelectDay={(d) => {
                setSelectedDate(d);
                setView("day");
              }}
              onAddOnDay={(d) => openNew(d, 9 * 60)}
              onOpenEdit={openEdit}
            />
          ) : (
            <YearView
              year={selectedDate.getFullYear()}
              events={events}
              onSelectMonth={(m) => {
                setSelectedDate(new Date(selectedDate.getFullYear(), m, 1));
                setView("month");
              }}
              onSelectDay={(d) => {
                setSelectedDate(d);
                setView("day");
              }}
            />
          )}
        </main>
      </div>

      {isMobile && (
        <MobileNav
          view={view}
          page={page}
          onChangeView={setView}
          onToday={goToday}
          onOpenSettings={() => setPage("settings")}
          onOpenCalendar={() => setPage("calendar")}
          onNewEvent={() => openNew(selectedDate, 9 * 60)}
        />
      )}

      {modal && (
        <EventModal
          userId={user.id}
          event={modal.mode === "edit" ? modal.event : undefined}
          initialDate={modal.mode === "new" ? modal.date : undefined}
          initialStartTime={modal.mode === "new" ? minutesToTime(modal.startMin) : undefined}
          onClose={() => setModal(null)}
        />
      )}
    </div>
  );
}
