
import React, { useEffect, useMemo, useState } from "react";
import {
  LayoutDashboard, CalendarDays, BookOpen, ClipboardList, UserRound,
  Plus, Search, Bell, Menu, X, Clock3, MapPin, CheckCircle2,
  Trash2, Pencil, ChevronRight, LogOut, GraduationCap,
  CalendarCheck, Sparkles
} from "lucide-react";
import { isSupabaseConfigured, supabase } from "./lib/supabase";

const today = new Date();
const isoToday = today.toISOString().slice(0, 10);

const initialSubjects = [
  { id: "s1", name: "Web Development", code: "IT 302", instructor: "Ms. Garcia", room: "Lab 2", color: "blue" },
  { id: "s2", name: "Database Management", code: "IT 304", instructor: "Mr. Reyes", room: "Room 405", color: "violet" },
  { id: "s3", name: "Human Computer Interaction", code: "IT 306", instructor: "Ms. Santos", room: "Room 302", color: "amber" },
  { id: "s4", name: "Networking 2", code: "IT 308", instructor: "Mr. Cruz", room: "Lab 1", color: "green" }
];

const initialClasses = [
  { id: "c1", subject_id: "s1", subject: "Web Development", code: "IT 302", day: "Monday", start_time: "08:00", end_time: "10:00", room: "Lab 2", color: "blue" },
  { id: "c2", subject_id: "s2", subject: "Database Management", code: "IT 304", day: "Monday", start_time: "10:30", end_time: "12:00", room: "Room 405", color: "violet" },
  { id: "c3", subject_id: "s3", subject: "Human Computer Interaction", code: "IT 306", day: "Monday", start_time: "13:00", end_time: "15:00", room: "Room 302", color: "amber" },
  { id: "c4", subject_id: "s4", subject: "Networking 2", code: "IT 308", day: "Tuesday", start_time: "09:00", end_time: "11:00", room: "Lab 1", color: "green" },
  { id: "c5", subject_id: "s1", subject: "Web Development", code: "IT 302", day: "Wednesday", start_time: "08:00", end_time: "10:00", room: "Lab 2", color: "blue" },
  { id: "c6", subject_id: "s2", subject: "Database Management", code: "IT 304", day: "Thursday", start_time: "10:30", end_time: "12:00", room: "Room 405", color: "violet" },
  { id: "c7", subject_id: "s3", subject: "Human Computer Interaction", code: "IT 306", day: "Friday", start_time: "13:00", end_time: "15:00", room: "Room 302", color: "amber" }
];

const initialTasks = [
  { id: "t1", title: "Create responsive landing page", subject: "Web Development", due_date: isoToday, priority: "High", status: "In Progress", notes: "Finish the mobile navigation and hero section." },
  { id: "t2", title: "Database normalization exercise", subject: "Database Management", due_date: addDays(isoToday, 1), priority: "Medium", status: "Pending", notes: "Complete the worksheet." },
  { id: "t3", title: "HCI wireframe submission", subject: "Human Computer Interaction", due_date: addDays(isoToday, 3), priority: "High", status: "Pending", notes: "Upload the final wireframes." },
  { id: "t4", title: "Read Chapter 4", subject: "Networking 2", due_date: addDays(isoToday, 5), priority: "Low", status: "Completed", notes: "" }
];

function addDays(date, n) {
  const d = new Date(date + "T12:00:00");
  d.setDate(d.getDate() + n);
  return d.toISOString().slice(0, 10);
}

function uid() {
  return Math.random().toString(36).slice(2, 10);
}

function prettyDate(d) {
  return new Date(d + "T12:00:00").toLocaleDateString(undefined, {
    weekday: "long",
    month: "long",
    day: "numeric"
  });
}

function timeLabel(t) {
  const [h, m] = t.split(":").map(Number);
  return new Date(2000, 0, 1, h, m).toLocaleTimeString([], {
    hour: "numeric",
    minute: "2-digit"
  });
}

function dayName(d = new Date()) {
  return d.toLocaleDateString("en-US", { weekday: "long" });
}

export default function App() {
  const [page, setPage] = useState("Dashboard");
  const [mobileOpen, setMobileOpen] = useState(false);

  const [subjects, setSubjects] = useState(
    isSupabaseConfigured ? [] : initialSubjects
  );

  const [classes, setClasses] = useState(
    isSupabaseConfigured ? [] : initialClasses
  );

  const [tasks, setTasks] = useState(
    isSupabaseConfigured ? [] : initialTasks
  );

  // No hardcoded Alex Student account.
  const [profile, setProfile] = useState({
    name: "Student",
    email: "",
    course: "BS Information Technology",
    year: "3rd Year"
  });

  const [search, setSearch] = useState("");
  const [modal, setModal] = useState(null);
  const [editing, setEditing] = useState(null);
  const [notice, setNotice] = useState("");

  const [session, setSession] = useState(null);
  const [authLoading, setAuthLoading] = useState(
    Boolean(isSupabaseConfigured)
  );

  const [authMode, setAuthMode] = useState("signin");
  const [authEmail, setAuthEmail] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [authName, setAuthName] = useState("");
  const [authError, setAuthError] = useState("");

  // Supabase authentication initialization.
  useEffect(() => {
    if (!supabase) {
      setAuthLoading(false);
      return;
    }

    let active = true;

    async function initializeAuth() {
      const { data, error } = await supabase.auth.getSession();

      if (!active) return;

      if (error) {
        setAuthError(error.message);
      }

      setSession(data?.session || null);
      setAuthLoading(false);
    }

    initializeAuth();

    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, newSession) => {
        setSession(newSession);
        setAuthLoading(false);
      }
    );

    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  // Update the profile using the authenticated Supabase account.
  useEffect(() => {
    if (!session?.user) {
      setProfile({
        name: "Student",
        email: "",
        course: "BS Information Technology",
        year: "3rd Year"
      });
      return;
    }

    const user = session.user;

    setProfile(previous => ({
      ...previous,
      name:
        user.user_metadata?.full_name ||
        user.email?.split("@")[0] ||
        "Student",
      email: user.email || ""
    }));

    setAuthName(user.user_metadata?.full_name || "");
  }, [session?.user?.id]);

  // Load data belonging to the currently authenticated user.
  useEffect(() => {
    if (!supabase || !session?.user?.id) return;

    loadCloudData(session.user.id);
  }, [session?.user?.id]);

  async function loadCloudData(userId) {
    const [s, c, t] = await Promise.all([
      supabase.from("subjects")
        .select("*")
        .eq("user_id", userId),

      supabase.from("class_schedules")
        .select("*, subjects(name,code,color)")
        .eq("user_id", userId),

      supabase.from("assignments")
        .select("*")
        .eq("user_id", userId)
    ]);

    if (s.error) {
      flash(s.error.message);
    } else {
      setSubjects(s.data ?? []);
    }

    if (c.error) {
      flash(c.error.message);
    } else {
      setClasses(
        (c.data ?? []).map(x => ({
          ...x,
          subject: x.subjects?.name || "Subject",
          code: x.subjects?.code || "",
          color: x.subjects?.color || "blue"
        }))
      );
    }

    if (t.error) {
      flash(t.error.message);
    } else {
      setTasks(t.data ?? []);
    }
  }

  function flash(msg) {
    setNotice(msg);
    setTimeout(() => setNotice(""), 2600);
  }

  // Save records to Supabase.
  async function saveRecord(table, record, setter) {
    if (supabase && session?.user) {
      const payload = {
        ...record,
        user_id: session.user.id
      };

      if (table === "class_schedules") {
        delete payload.subject;
        delete payload.code;
        delete payload.color;
      }

      const result =
        record.id && !String(record.id).startsWith("local")
          ? await supabase.from(table)
              .upsert(payload)
              .select()
              .single()
          : await supabase.from(table)
              .insert(payload)
              .select()
              .single();

      if (result.error) {
        flash(result.error.message);
        return false;
      }

      setter(old =>
        record.id
          ? old.map(x => x.id === record.id
              ? { ...x, ...result.data }
              : x)
          : [result.data, ...old]
      );

      flash("Saved successfully");
      return true;
    }

    const saved = {
      ...record,
      id: record.id || "local-" + uid()
    };

    setter(old =>
      record.id
        ? old.map(x => x.id === record.id ? saved : x)
        : [saved, ...old]
    );

    flash("Saved successfully");
    return true;
  }

  async function removeRecord(table, id, setter) {
    if (supabase && session?.user && !String(id).startsWith("local")) {
      const { error } = await supabase
        .from(table)
        .delete()
        .eq("id", id);

      if (error) {
        flash(error.message);
        return;
      }
    }

    setter(old => old.filter(x => x.id !== id));
    flash("Item deleted");
  }

  // Login and registration.
  async function signIn(e) {
    e.preventDefault();
    setAuthError("");

    if (!supabase || !isSupabaseConfigured) {
      setAuthError(
        "Supabase is not configured. Check your environment variables."
      );
      return;
    }

    try {
      const result =
        authMode === "signup"
          ? await supabase.auth.signUp({
              email: authEmail.trim(),
              password: authPassword,
              options: {
                data: {
                  full_name: authName.trim()
                }
              }
            })
          : await supabase.auth.signInWithPassword({
              email: authEmail.trim(),
              password: authPassword
            });

      if (result.error) {
        setAuthError(result.error.message);
        return;
      }

      if (authMode === "signup" && !result.data.session) {
        setAuthError(
          "Account created. Please check your email to confirm your account before signing in."
        );
      }
    } catch (error) {
      setAuthError(error.message || "Authentication failed.");
    }
  }

  // Proper logout.
  async function signOut() {
    if (!supabase || !isSupabaseConfigured) {
      flash("Supabase authentication is not configured.");
      return;
    }

    try {
      const { error } = await supabase.auth.signOut();

      if (error) {
        flash(error.message);
        return;
      }

      // Clear all account-specific information.
      setSession(null);

      setSubjects([]);
      setClasses([]);
      setTasks([]);

      setProfile({
        name: "Student",
        email: "",
        course: "BS Information Technology",
        year: "3rd Year"
      });

      setPage("Dashboard");
      setModal(null);
      setEditing(null);
      setSearch("");

      setAuthEmail("");
      setAuthPassword("");
      setAuthName("");
      setAuthError("");
      setAuthMode("signin");

      flash("Successfully signed out");
    } catch (error) {
      flash(error.message || "Unable to sign out.");
    }
  }

  async function toggleTask(task) {
    const next = {
      ...task,
      status: task.status === "Completed"
        ? "Pending"
        : "Completed"
    };

    if (supabase && session?.user &&
        !String(task.id).startsWith("local")) {

      const { error } = await supabase
        .from("assignments")
        .update({ status: next.status })
        .eq("id", task.id);

      if (error) {
        flash(error.message);
        return;
      }
    }

    setTasks(old =>
      old.map(t => t.id === task.id ? next : t)
    );

    flash(
      next.status === "Completed"
        ? "Assignment completed"
        : "Moved back to pending"
    );
  }

  const todaysClasses = useMemo(
    () => classes
      .filter(c => c.day === dayName())
      .sort((a, b) => a.start_time.localeCompare(b.start_time)),
    [classes]
  );

  const pending = tasks.filter(
    t => t.status !== "Completed"
  );

  const dueSoon = [...pending]
    .sort((a, b) => a.due_date.localeCompare(b.due_date))
    .slice(0, 4);

  const completed = tasks.filter(
    t => t.status === "Completed"
  ).length;

  const nav = [
    { name: "Dashboard", icon: LayoutDashboard },
    { name: "My Schedule", icon: CalendarDays },
    { name: "My Subjects", icon: BookOpen },
    { name: "Assignments", icon: ClipboardList },
    { name: "Profile", icon: UserRound }
  ];

  function openModal(type, item = null) {
    setEditing(item);
    setModal(type);
  }

  function closeModal() {
    setModal(null);
    setEditing(null);
  }

  // Do not show the dashboard before authentication is checked.
  if (isSupabaseConfigured && authLoading) {
    return (
      <div className="auth-screen">
        <div className="auth-card">
          <div className="brand-mark">
            <GraduationCap />
          </div>
          <h2>CampusFlow</h2>
          <p className="muted">Checking your account...</p>
        </div>
      </div>
    );
  }

  // Show login when no authenticated account exists.
  if (isSupabaseConfigured && !session) {
    return (
      <div className="auth-screen">
        <div className="auth-card">
          <div className="brand-mark">
            <GraduationCap />
          </div>

          <h1>
            Welcome to your<br />
            <span>Student Schedule Tracker</span>
          </h1>

          <p className="muted">
            Sign in to keep your academic life organized.
          </p>

          <form onSubmit={signIn}>
            {authMode === "signup" && (
              <>
                <label>Full name</label>
                <input
                  value={authName}
                  onChange={e => setAuthName(e.target.value)}
                  required
                  placeholder="Your name"
                />
              </>
            )}

            <label>Email address</label>
            <input
              type="email"
              value={authEmail}
              onChange={e => setAuthEmail(e.target.value)}
              required
              placeholder="student@email.com"
            />

            <label>Password</label>
            <input
              type="password"
              value={authPassword}
              onChange={e => setAuthPassword(e.target.value)}
              required
              minLength="6"
              placeholder="At least 6 characters"
            />

            {authError && (
              <p className="error">{authError}</p>
            )}

            <button className="primary full" type="submit">
              {authMode === "signup"
                ? "Create account"
                : "Sign in"}
            </button>
          </form>

          <button
            className="text-button"
            onClick={() => {
              setAuthMode(
                authMode === "signup" ? "signin" : "signup"
              );
              setAuthError("");
            }}
          >
            {authMode === "signup"
              ? "Already have an account? Sign in"
              : "New here? Create an account"}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileOpen ? "open" : ""}`}>
        <div className="brand">
          <div className="brand-mark">
            <GraduationCap size={22} />
          </div>

          <div>
            <b>CampusFlow</b>
            <small>Student planner</small>
          </div>

          <button
            className="close-menu"
            onClick={() => setMobileOpen(false)}
          >
            <X />
          </button>
        </div>

        <div className="nav-label">MENU</div>

        <nav>
          {nav.map(({ name, icon: Icon }) => (
            <button
              key={name}
              className={`nav-item ${page === name ? "active" : ""}`}
              onClick={() => {
                setPage(name);
                setMobileOpen(false);
              }}
            >
              <Icon size={18} />
              <span>{name}</span>

              {name === "Assignments" && pending.length > 0 && (
                <em>{pending.length}</em>
              )}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="tip">
            <Sparkles size={17} />
            <b>Study tip</b>
            <p>
              Break big assignments into smaller tasks.
              Small progress adds up!
            </p>
          </div>

          <div className="user-mini">
            <div className="avatar">
              {(profile.name || "S").slice(0, 1).toUpperCase()}
            </div>

            <div>
              <b>{profile.name}</b>
              <small>{profile.course}</small>
            </div>

            <button
              title="Sign out"
              onClick={signOut}
              disabled={!isSupabaseConfigured}
            >
              <LogOut size={16} />
            </button>
          </div>
        </div>
      </aside>

      {mobileOpen && (
        <div
          className="scrim"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <main className="main">
        <header className="topbar">
          <button
            className="hamburger"
            onClick={() => setMobileOpen(true)}
          >
            <Menu />
          </button>

          <div className="crumb">
            Workspace <span>/</span> <b>{page}</b>
          </div>

          <div className="top-actions">
            <div className="today-pill">
              <CalendarDays size={15} />
              {today.toLocaleDateString(undefined, {
                month: "short",
                day: "numeric"
              })}
            </div>

            <button
              className="icon-btn"
              title="Notifications"
              onClick={() => flash("You're all caught up!")}
            >
              <Bell size={18} />
            </button>

            <div className="avatar small">
              {(profile.name || "S").slice(0, 1).toUpperCase()}
            </div>
          </div>
        </header>

        <div className="content">
          {page === "Dashboard" && (
            <Dashboard
              profile={profile}
              todaysClasses={todaysClasses}
              dueSoon={dueSoon}
              tasks={tasks}
              completed={completed}
              onPage={setPage}
              onAdd={() => openModal("task")}
              onToggle={toggleTask}
            />
          )}

          {page === "My Schedule" && (
            <Schedule
              classes={classes}
              subjects={subjects}
              onAdd={() => openModal("class")}
              onEdit={x => openModal("class", x)}
              onDelete={id =>
                removeRecord("class_schedules", id, setClasses)
              }
            />
          )}

          {page === "My Subjects" && (
            <Subjects
              subjects={subjects}
              onAdd={() => openModal("subject")}
              onEdit={x => openModal("subject", x)}
              onDelete={id =>
                removeRecord("subjects", id, setSubjects)
              }
              search={search}
              setSearch={setSearch}
            />
          )}

          {page === "Assignments" && (
            <Assignments
              tasks={tasks}
              onAdd={() => openModal("task")}
              onEdit={x => openModal("task", x)}
              onDelete={id =>
                removeRecord("assignments", id, setTasks)
              }
              onToggle={toggleTask}
              search={search}
              setSearch={setSearch}
            />
          )}

          {page === "Profile" && (
            <Profile
              profile={profile}
              setProfile={setProfile}
              flash={flash}
            />
          )}
        </div>
      </main>

      {modal && (
        <Editor
          type={modal}
          editing={editing}
          subjects={subjects}
          onClose={closeModal}
          onSave={async data => {
            let saved = false;

            if (modal === "subject") {
              saved = await saveRecord(
                "subjects",
                data,
                setSubjects
              );
            }

            if (modal === "class") {
              const sub = subjects.find(
                s => s.id === data.subject_id
              );

              saved = await saveRecord(
                "class_schedules",
                {
                  ...data,
                  subject: sub?.name || "Subject",
                  code: sub?.code || "",
                  color: sub?.color || "blue"
                },
                setClasses
              );
            }

            if (modal === "task") {
              saved = await saveRecord(
                "assignments",
                data,
                setTasks
              );
            }

            if (saved) closeModal();
          }}
        />
      )}

      {notice && (
        <div className="toast">
          <CheckCircle2 size={17} />
          {notice}
        </div>
      )}
    </div>
  );
}

function PageHeading({ eyebrow, title, description, action }) {
  return (
    <div className="page-heading">
      <div>
        <div className="eyebrow">{eyebrow}</div>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      {action}
    </div>
  );
}

function Dashboard({
  profile, todaysClasses, dueSoon, tasks,
  completed, onPage, onAdd, onToggle
}) {
  const progress = tasks.length
    ? Math.round(completed / tasks.length * 100)
    : 0;

  return (
    <>
      <PageHeading
        eyebrow="YOUR OVERVIEW"
        title={`Good day, ${profile.name.split(" ")[0]}! 👋`}
        description="Here's what's happening with your studies today."
        action={
          <button className="primary" onClick={onAdd}>
            <Plus size={17} /> Add assignment
          </button>
        }
      />

      <div className="welcome-banner">
        <div>
          <span className="banner-tag">KEEP YOUR GOALS IN SIGHT</span>
          <h2>One organized day<br />at a time.</h2>
          <p>
            Plan your classes, stay on top of tasks,
            and make room for progress.
          </p>
          <button
            className="banner-button"
            onClick={() => onPage("My Schedule")}
          >
            View my schedule <ChevronRight size={16} />
          </button>
        </div>

        <div className="banner-art">
          <div className="art-circle">
            <CalendarCheck size={64} />
          </div>
          <div className="art-note">
            <CheckCircle2 size={15} /> Stay on track
          </div>
        </div>
      </div>

      <div className="stats-grid">
        <Stat
          icon={CalendarDays}
          label="Classes today"
          value={todaysClasses.length}
          note="Scheduled sessions"
          tone="blue"
        />
        <Stat
          icon={ClipboardList}
          label="Active tasks"
          value={tasks.filter(t => t.status !== "Completed").length}
          note="Need your attention"
          tone="purple"
        />
        <Stat
          icon={CheckCircle2}
          label="Completed tasks"
          value={completed}
          note="Great work so far"
          tone="green"
        />
        <Stat
          icon={Clock3}
          label="Task progress"
          value={`${progress}%`}
          note="Overall completion"
          tone="orange"
        />
      </div>

      <div className="dashboard-grid">
        <section className="panel">
          <div className="panel-head">
            <div>
              <h3>Today's classes</h3>
              <p>{prettyDate(isoToday)}</p>
            </div>
            <button
              className="link-button"
              onClick={() => onPage("My Schedule")}
            >
              Full schedule <ChevronRight size={15} />
            </button>
          </div>

          {todaysClasses.length ? (
            <div className="class-list">
              {todaysClasses.map(c => (
                <div className="class-row" key={c.id}>
                  <div className={`time-rail ${c.color || "blue"}`} />
                  <div className="class-time">
                    {timeLabel(c.start_time)}
                    <small>{timeLabel(c.end_time)}</small>
                  </div>
                  <div className={`subject-icon ${c.color || "blue"}`}>
                    <BookOpen size={18} />
                  </div>
                  <div className="class-info">
                    <b>{c.subject}</b>
                    <small>{c.code} · {c.room}</small>
                  </div>
                  <span className="class-day">Today</span>
                </div>
              ))}
            </div>
          ) : (
            <Empty text="No classes scheduled for today. Enjoy your free time!" />
          )}
        </section>

        <section className="panel">
          <div className="panel-head">
            <div>
              <h3>Upcoming deadlines</h3>
              <p>Keep an eye on what's next</p>
            </div>
            <button
              className="link-button"
              onClick={() => onPage("Assignments")}
            >
              View all <ChevronRight size={15} />
            </button>
          </div>

          {dueSoon.length ? (
            <div className="deadline-list">
              {dueSoon.map(t => (
                <div className="deadline-row" key={t.id}>
                  <button
                    className={`check ${t.status === "Completed" ? "checked" : ""}`}
                    onClick={() => onToggle(t)}
                  >
                    {t.status === "Completed" && (
                      <CheckCircle2 size={16} />
                    )}
                  </button>

                  <div className="deadline-info">
                    <b>{t.title}</b>
                    <small>{t.subject}</small>
                  </div>

                  <div className="deadline-date">
                    <b>
                      {t.due_date === isoToday
                        ? "Today"
                        : new Date(t.due_date + "T12:00:00")
                            .toLocaleDateString(undefined, {
                              month: "short",
                              day: "numeric"
                            })}
                    </b>
                    <small className={`priority ${t.priority.toLowerCase()}`}>
                      {t.priority}
                    </small>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <Empty text="You're all caught up!" />
          )}
        </section>
      </div>
    </>
  );
}

function Stat({ icon: Icon, label, value, note, tone }) {
  return (
    <div className="stat-card">
      <div className={`stat-icon ${tone}`}>
        <Icon size={19} />
      </div>
      <div>
        <span>{label}</span>
        <strong>{value}</strong>
        <small>{note}</small>
      </div>
    </div>
  );
}

function Schedule({ classes, subjects, onAdd, onEdit, onDelete }) {
  const [day, setDay] = useState("Monday");
  const days = [
    "Monday", "Tuesday", "Wednesday", "Thursday",
    "Friday", "Saturday", "Sunday"
  ];

  const list = classes
    .filter(c => c.day === day)
    .sort((a, b) => a.start_time.localeCompare(b.start_time));

  return (
    <>
      <PageHeading
        eyebrow="PLAN YOUR WEEK"
        title="My Schedule"
        description="Keep your class timetable clear and up to date."
        action={
          <button className="primary" onClick={onAdd}>
            <Plus size={17} /> Add class
          </button>
        }
      />

      <div className="panel schedule-panel">
        <div className="day-tabs">
          {days.map(d => (
            <button
              key={d}
              className={day === d ? "selected" : ""}
              onClick={() => setDay(d)}
            >
              {d.slice(0, 3)}
            </button>
          ))}
        </div>

        <div className="schedule-date">
          <div>
            <h3>{day}</h3>
            <p>Your classes and study sessions</p>
          </div>
          <span>{list.length} {list.length === 1 ? "class" : "classes"}</span>
        </div>

        {list.length ? list.map(c => (
          <div className="schedule-card" key={c.id}>
            <div className={`schedule-time ${c.color || "blue"}`}>
              <b>{timeLabel(c.start_time)}</b>
              <span>to {timeLabel(c.end_time)}</span>
            </div>

            <div className={`schedule-dot ${c.color || "blue"}`} />

            <div className="schedule-details">
              <b>{c.subject}</b>
              <span>
                {c.code} <i>·</i> <MapPin size={13} /> {c.room}
              </span>
            </div>

            <div className="item-actions">
              <button onClick={() => onEdit(c)} title="Edit">
                <Pencil size={15} />
              </button>
              <button onClick={() => onDelete(c.id)} title="Delete">
                <Trash2 size={15} />
              </button>
            </div>
          </div>
        )) : (
          <Empty text={`No classes on ${day}. Add a class to build your timetable.`} />
        )}
      </div>
    </>
  );
}

function Subjects({ subjects, onAdd, onEdit, onDelete, search, setSearch }) {
  const filtered = subjects.filter(s =>
    (s.name + " " + s.code + " " + s.instructor)
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <>
      <PageHeading
        eyebrow="YOUR COURSES"
        title="My Subjects"
        description="Manage the courses you are taking this semester."
        action={
          <button className="primary" onClick={onAdd}>
            <Plus size={17} /> Add subject
          </button>
        }
      />

      <div className="toolbar">
        <div className="searchbox">
          <Search size={17} />
          <input
            placeholder="Search subjects..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        <span>{filtered.length} subjects</span>
      </div>

      <div className="subject-grid">
        {filtered.map(s => (
          <div className="subject-card" key={s.id}>
            <div className={`subject-top ${s.color || "blue"}`}>
              <div className="subject-icon">
                <BookOpen size={20} />
              </div>
              <span>{s.code}</span>

              <div className="subject-menu">
                <button onClick={() => onEdit(s)}>
                  <Pencil size={15} />
                </button>
                <button onClick={() => onDelete(s.id)}>
                  <Trash2 size={15} />
                </button>
              </div>
            </div>

            <div className="subject-body">
              <h3>{s.name}</h3>
              <p>
                <UserRound size={14} /> {s.instructor || "Instructor not set"}
              </p>
              <p>
                <MapPin size={14} /> {s.room || "Room not set"}
              </p>
            </div>
          </div>
        ))}
      </div>

      {!filtered.length && (
        <Empty text="No subjects found. Add your first subject to get started." />
      )}
    </>
  );
}

function Assignments({
  tasks, onAdd, onEdit, onDelete,
  onToggle, search, setSearch
}) {
  const [filter, setFilter] = useState("All");

  const filtered = tasks.filter(t =>
    (t.title + " " + t.subject)
      .toLowerCase()
      .includes(search.toLowerCase()) &&
    (filter === "All" || t.status === filter)
  );

  return (
    <>
      <PageHeading
        eyebrow="STAY ON TRACK"
        title="Assignments"
        description="Keep track of coursework, priorities, and due dates."
        action={
          <button className="primary" onClick={onAdd}>
            <Plus size={17} /> Add assignment
          </button>
        }
      />

      <div className="toolbar">
        <div className="searchbox">
          <Search size={17} />
          <input
            placeholder="Search assignments..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>

        <div className="filter-tabs">
          {["All", "Pending", "In Progress", "Completed"].map(x => (
            <button
              key={x}
              className={filter === x ? "selected" : ""}
              onClick={() => setFilter(x)}
            >
              {x}
            </button>
          ))}
        </div>
      </div>

      <div className="panel task-panel">
        {filtered.length ? filtered.map(t => (
          <div className="task-row" key={t.id}>
            <button
              className={`check ${t.status === "Completed" ? "checked" : ""}`}
              onClick={() => onToggle(t)}
            >
              {t.status === "Completed" && <CheckCircle2 size={16} />}
            </button>

            <div className="task-main">
              <b className={t.status === "Completed" ? "done" : ""}>
                {t.title}
              </b>
              <small>{t.subject} {t.notes ? `· ${t.notes}` : ""}</small>
            </div>

            <span className={`status ${t.status.toLowerCase().replace(" ", "-")}`}>
              {t.status}
            </span>

            <div className="task-due">
              <b>
                {new Date(t.due_date + "T12:00:00")
                  .toLocaleDateString(undefined, {
                    month: "short",
                    day: "numeric"
                  })}
              </b>
              <small>Due date</small>
            </div>

            <span className={`priority ${t.priority.toLowerCase()}`}>
              {t.priority}
            </span>

            <div className="item-actions">
              <button onClick={() => onEdit(t)}>
                <Pencil size={15} />
              </button>
              <button onClick={() => onDelete(t.id)}>
                <Trash2 size={15} />
              </button>
            </div>
          </div>
        )) : (
          <Empty text="No assignments match this view." />
        )}
      </div>
    </>
  );
}

function Profile({ profile, setProfile, flash }) {
  const [form, setForm] = useState(profile);

  useEffect(() => {
    setForm(profile);
  }, [profile]);

  return (
    <>
      <PageHeading
        eyebrow="ACCOUNT SETTINGS"
        title="My Profile"
        description="Manage your student information."
      />

      <div className="panel profile-panel">
        <div className="profile-cover">
          <div className="avatar profile-avatar">
            {profile.name.slice(0, 1).toUpperCase()}
          </div>
          <div>
            <h2>{profile.name}</h2>
            <p>{profile.course}</p>
          </div>
        </div>

        <form
          onSubmit={e => {
            e.preventDefault();
            setProfile(form);
            flash("Profile updated");
          }}
          className="profile-form"
        >
          <div className="form-grid">
            <Field label="Full name">
              <input
                value={form.name}
                onChange={e => setForm({ ...form, name: e.target.value })}
              />
            </Field>

            <Field label="Email address">
              <input
                type="email"
                value={form.email}
                onChange={e => setForm({ ...form, email: e.target.value })}
              />
            </Field>

            <Field label="Course / Program">
              <input
                value={form.course}
                onChange={e => setForm({ ...form, course: e.target.value })}
              />
            </Field>

            <Field label="Year level">
              <select
                value={form.year}
                onChange={e => setForm({ ...form, year: e.target.value })}
              >
                <option>1st Year</option>
                <option>2nd Year</option>
                <option>3rd Year</option>
                <option>4th Year</option>
                <option>5th Year</option>
              </select>
            </Field>
          </div>

          <button className="primary">Save changes</button>
        </form>
      </div>
    </>
  );
}

function Empty({ text }) {
  return (
    <div className="empty">
      <div><CalendarDays size={23} /></div>
      <p>{text}</p>
    </div>
  );
}

function Field({ label, children }) {
  return (
    <label className="field">
      <span>{label}</span>
      {children}
    </label>
  );
}

function Editor({ type, editing, subjects, onClose, onSave }) {
  const [form, setForm] = useState(
    editing ||
    (type === "subject"
      ? {
          name: "",
          code: "",
          instructor: "",
          room: "",
          color: "blue"
        }
      : type === "class"
      ? {
          subject_id: subjects[0]?.id || "",
          day: "Monday",
          start_time: "08:00",
          end_time: "09:00",
          room: ""
        }
      : {
          title: "",
          subject: subjects[0]?.name || "",
          due_date: isoToday,
          priority: "Medium",
          status: "Pending",
          notes: ""
        })
  );

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const title = editing
    ? "Edit "
    : "Add " +
      (type === "task"
        ? "assignment"
        : type === "class"
        ? "class"
        : "subject");

  return (
    <div
      className="modal-backdrop"
      onMouseDown={e =>
        e.target === e.currentTarget && onClose()
      }
    >
      <div className="modal">
        <div className="modal-head">
          <div>
            <div className="eyebrow">STUDENT PLANNER</div>
            <h2>{title}</h2>
          </div>
          <button className="icon-btn" onClick={onClose}>
            <X />
          </button>
        </div>

        <form
          onSubmit={e => {
            e.preventDefault();
            onSave(form);
          }}
          className="modal-form"
        >
          {type === "subject" && (
            <>
              <Field label="Subject name">
                <input
                  required
                  value={form.name}
                  onChange={e => set("name", e.target.value)}
                  placeholder="e.g. Web Development"
                />
              </Field>

              <div className="form-grid">
                <Field label="Subject code">
                  <input
                    required
                    value={form.code}
                    onChange={e => set("code", e.target.value)}
                    placeholder="IT 302"
                  />
                </Field>

                <Field label="Instructor">
                  <input
                    value={form.instructor || ""}
                    onChange={e => set("instructor", e.target.value)}
                    placeholder="Instructor name"
                  />
                </Field>
              </div>

              <Field label="Classroom">
                <input
                  value={form.room || ""}
                  onChange={e => set("room", e.target.value)}
                  placeholder="Room / Lab"
                />
              </Field>
            </>
          )}

          {type === "class" && (
            <>
              <Field label="Subject">
                <select
                  required
                  value={form.subject_id}
                  onChange={e => set("subject_id", e.target.value)}
                >
                  {subjects.map(s => (
                    <option value={s.id} key={s.id}>
                      {s.name} ({s.code})
                    </option>
                  ))}
                </select>
              </Field>

              <Field label="Day">
                <select
                  value={form.day}
                  onChange={e => set("day", e.target.value)}
                >
                  {[
                    "Monday", "Tuesday", "Wednesday",
                    "Thursday", "Friday", "Saturday", "Sunday"
                  ].map(d => (
                    <option key={d}>{d}</option>
                  ))}
                </select>
              </Field>

              <div className="form-grid">
                <Field label="Start time">
                  <input
                    type="time"
                    required
                    value={form.start_time}
                    onChange={e => set("start_time", e.target.value)}
                  />
                </Field>

                <Field label="End time">
                  <input
                    type="time"
                    required
                    value={form.end_time}
                    onChange={e => set("end_time", e.target.value)}
                  />
                </Field>
              </div>

              <Field label="Room">
                <input
                  value={form.room || ""}
                  onChange={e => set("room", e.target.value)}
                  placeholder="Room / Lab"
                />
              </Field>
            </>
          )}

          {type === "task" && (
            <>
              <Field label="Assignment title">
                <input
                  required
                  value={form.title}
                  onChange={e => set("title", e.target.value)}
                  placeholder="What do you need to do?"
                />
              </Field>

              <Field label="Subject">
                <select
                  required
                  value={form.subject}
                  onChange={e => set("subject", e.target.value)}
                >
                  {subjects.map(s => (
                    <option key={s.id}>{s.name}</option>
                  ))}
                </select>
              </Field>

              <div className="form-grid">
                <Field label="Due date">
                  <input
                    type="date"
                    required
                    value={form.due_date}
                    onChange={e => set("due_date", e.target.value)}
                  />
                </Field>

                <Field label="Priority">
                  <select
                    value={form.priority}
                    onChange={e => set("priority", e.target.value)}
                  >
                    <option>Low</option>
                    <option>Medium</option>
                    <option>High</option>
                  </select>
                </Field>
              </div>

              <Field label="Status">
                <select
                  value={form.status}
                  onChange={e => set("status", e.target.value)}
                >
                  <option>Pending</option>
                  <option>In Progress</option>
                  <option>Completed</option>
                </select>
              </Field>

              <Field label="Notes (optional)">
                <textarea
                  rows="3"
                  value={form.notes || ""}
                  onChange={e => set("notes", e.target.value)}
                  placeholder="Add instructions or details..."
                />
              </Field>
            </>
          )}

          <div className="modal-actions">
            <button
              type="button"
              className="secondary"
              onClick={onClose}
            >
              Cancel
            </button>

            <button className="primary">
              Save{" "}
              {type === "task"
                ? "assignment"
                : type === "class"
                ? "class"
                : "subject"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
