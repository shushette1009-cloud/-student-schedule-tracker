import React, { useEffect, useMemo, useState } from "react";
import {
  LayoutDashboard,
  CalendarDays,
  BookOpen,
  ClipboardList,
  UserRound,
  Plus,
  Search,
  Bell,
  Menu,
  X,
  Clock3,
  MapPin,
  CheckCircle2,
  Trash2,
  Pencil,
  ChevronRight,
  LogOut,
  GraduationCap,
  CalendarCheck,
  Sparkles
} from "lucide-react";

import { isSupabaseConfigured, supabase } from "./lib/supabase";

// --------------------------------------------------
// DATE AND HELPER FUNCTIONS
// --------------------------------------------------

function getLocalISODate(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

const today = new Date();
const isoToday = getLocalISODate(today);

function addDays(date, amount) {
  const d = new Date(`${date}T12:00:00`);
  d.setDate(d.getDate() + amount);

  return getLocalISODate(d);
}

function uid() {
  return Math.random().toString(36).slice(2, 10);
}

function prettyDate(date) {
  if (!date) return "";

  return new Date(`${date}T12:00:00`).toLocaleDateString(
    undefined,
    {
      weekday: "long",
      month: "long",
      day: "numeric"
    }
  );
}

function timeLabel(time) {
  if (!time) return "";

  const [hours, minutes] = time.split(":").map(Number);

  return new Date(2000, 0, 1, hours, minutes).toLocaleTimeString(
    [],
    {
      hour: "numeric",
      minute: "2-digit"
    }
  );
}

function dayName(date = new Date()) {
  return date.toLocaleDateString("en-US", {
    weekday: "long"
  });
}

function getErrorMessage(error, fallback = "Something went wrong.") {
  return error?.message || fallback;
}

// --------------------------------------------------
// INITIAL DATA
// --------------------------------------------------

const initialSubjects = [
  {
    id: "s1",
    name: "Web Development",
    code: "IT 302",
    instructor: "Ms. Garcia",
    room: "Lab 2",
    color: "blue"
  },
  {
    id: "s2",
    name: "Database Management",
    code: "IT 304",
    instructor: "Mr. Reyes",
    room: "Room 405",
    color: "violet"
  },
  {
    id: "s3",
    name: "Human Computer Interaction",
    code: "IT 306",
    instructor: "Ms. Santos",
    room: "Room 302",
    color: "amber"
  },
  {
    id: "s4",
    name: "Networking 2",
    code: "IT 308",
    instructor: "Mr. Cruz",
    room: "Lab 1",
    color: "green"
  }
];

const initialClasses = [
  {
    id: "c1",
    subject_id: "s1",
    subject: "Web Development",
    code: "IT 302",
    day: "Monday",
    start_time: "08:00",
    end_time: "10:00",
    room: "Lab 2",
    color: "blue"
  },
  {
    id: "c2",
    subject_id: "s2",
    subject: "Database Management",
    code: "IT 304",
    day: "Monday",
    start_time: "10:30",
    end_time: "12:00",
    room: "Room 405",
    color: "violet"
  },
  {
    id: "c3",
    subject_id: "s3",
    subject: "Human Computer Interaction",
    code: "IT 306",
    day: "Monday",
    start_time: "13:00",
    end_time: "15:00",
    room: "Room 302",
    color: "amber"
  },
  {
    id: "c4",
    subject_id: "s4",
    subject: "Networking 2",
    code: "IT 308",
    day: "Tuesday",
    start_time: "09:00",
    end_time: "11:00",
    room: "Lab 1",
    color: "green"
  },
  {
    id: "c5",
    subject_id: "s1",
    subject: "Web Development",
    code: "IT 302",
    day: "Wednesday",
    start_time: "08:00",
    end_time: "10:00",
    room: "Lab 2",
    color: "blue"
  },
  {
    id: "c6",
    subject_id: "s2",
    subject: "Database Management",
    code: "IT 304",
    day: "Thursday",
    start_time: "10:30",
    end_time: "12:00",
    room: "Room 405",
    color: "violet"
  },
  {
    id: "c7",
    subject_id: "s3",
    subject: "Human Computer Interaction",
    code: "IT 306",
    day: "Friday",
    start_time: "13:00",
    end_time: "15:00",
    room: "Room 302",
    color: "amber"
  }
];

const initialTasks = [
  {
    id: "t1",
    title: "Create responsive landing page",
    subject: "Web Development",
    due_date: isoToday,
    priority: "High",
    status: "In Progress",
    notes: "Finish the mobile navigation and hero section."
  },
  {
    id: "t2",
    title: "Database normalization exercise",
    subject: "Database Management",
    due_date: addDays(isoToday, 1),
    priority: "Medium",
    status: "Pending",
    notes: "Complete the worksheet."
  },
  {
    id: "t3",
    title: "HCI wireframe submission",
    subject: "Human Computer Interaction",
    due_date: addDays(isoToday, 3),
    priority: "High",
    status: "Pending",
    notes: "Upload the final wireframes."
  },
  {
    id: "t4",
    title: "Read Chapter 4",
    subject: "Networking 2",
    due_date: addDays(isoToday, 5),
    priority: "Low",
    status: "Completed",
    notes: ""
  }
];

const defaultProfile = {
  name: "Student",
  email: "",
  course: "BS Information Technology",
  year: "3rd Year"
};

const weekdays = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday"
];

// --------------------------------------------------
// MAIN APP
// --------------------------------------------------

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

  const [profile, setProfile] = useState(defaultProfile);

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

  // ------------------------------------------------
  // NOTIFICATION MESSAGE
  // ------------------------------------------------

  function flash(message) {
    setNotice(message);
  }

  useEffect(() => {
    if (!notice) return;

    const timer = setTimeout(() => {
      setNotice("");
    }, 2600);

    return () => clearTimeout(timer);
  }, [notice]);

  // ------------------------------------------------
  // SUPABASE AUTHENTICATION
  // ------------------------------------------------

  useEffect(() => {
    if (!supabase || !isSupabaseConfigured) {
      setAuthLoading(false);
      return;
    }

    let active = true;

    async function initializeAuth() {
      try {
        const { data, error } = await supabase.auth.getSession();

        if (!active) return;

        if (error) {
          setAuthError(error.message);
        }

        setSession(data?.session || null);
      } catch (error) {
        if (active) {
          setAuthError(
            getErrorMessage(error, "Unable to check your account.")
          );
        }
      } finally {
        if (active) {
          setAuthLoading(false);
        }
      }
    }

    initializeAuth();

    const {
      data: { subscription }
    } = supabase.auth.onAuthStateChange(
      (_event, newSession) => {
        if (!active) return;

        setSession(newSession);
        setAuthLoading(false);
      }
    );

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  // ------------------------------------------------
  // UPDATE PROFILE FROM AUTHENTICATED ACCOUNT
  // ------------------------------------------------

  useEffect(() => {
    if (!session?.user) {
      setProfile(defaultProfile);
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

  // ------------------------------------------------
  // LOAD USER DATA FROM SUPABASE
  // ------------------------------------------------

  useEffect(() => {
    if (!supabase || !session?.user?.id) return;

    loadCloudData(session.user.id);
  }, [session?.user?.id]);

  async function loadCloudData(userId) {
    try {
      const [subjectsResult, classesResult, tasksResult] =
        await Promise.all([
          supabase
            .from("subjects")
            .select("*")
            .eq("user_id", userId),

          supabase
            .from("class_schedules")
            .select("*, subjects(name,code,color)")
            .eq("user_id", userId),

          supabase
            .from("assignments")
            .select("*")
            .eq("user_id", userId)
        ]);

      if (subjectsResult.error) {
        flash(subjectsResult.error.message);
      } else {
        setSubjects(subjectsResult.data || []);
      }

      if (classesResult.error) {
        flash(classesResult.error.message);
      } else {
        const formattedClasses = (classesResult.data || []).map(item => ({
          ...item,
          subject: item.subjects?.name || "Subject",
          code: item.subjects?.code || "",
          color: item.subjects?.color || "blue"
        }));

        setClasses(formattedClasses);
      }

      if (tasksResult.error) {
        flash(tasksResult.error.message);
      } else {
        setTasks(tasksResult.data || []);
      }
    } catch (error) {
      flash(
        getErrorMessage(error, "Unable to load your planner data.")
      );
    }
  }

  // ------------------------------------------------
  // SAVE RECORDS
  // ------------------------------------------------

  async function saveRecord(table, record, setter) {
    try {
      if (supabase && session?.user) {
        const isExistingRecord =
          record.id &&
          !String(record.id).startsWith("local");

        const payload = {
          ...record,
          user_id: session.user.id
        };

        // These fields are derived from the subjects table.
        if (table === "class_schedules") {
          delete payload.subject;
          delete payload.code;
          delete payload.color;
        }

        let result;

        if (isExistingRecord) {
          result = await supabase
            .from(table)
            .update(payload)
            .eq("id", record.id)
            .eq("user_id", session.user.id)
            .select()
            .single();
        } else {
          delete payload.id;

          result = await supabase
            .from(table)
            .insert(payload)
            .select()
            .single();
        }

        if (result.error) {
          flash(result.error.message);
          return false;
        }

        let savedRecord = result.data;

        // Restore the display fields for class schedules.
        if (table === "class_schedules") {
          const subject = subjects.find(
            item => item.id === savedRecord.subject_id
          );

          savedRecord = {
            ...savedRecord,
            subject: subject?.name || "Subject",
            code: subject?.code || "",
            color: subject?.color || "blue"
          };
        }

        setter(old => {
          const exists = old.some(
            item => item.id === savedRecord.id
          );

          if (exists) {
            return old.map(item =>
              item.id === savedRecord.id
                ? { ...item, ...savedRecord }
                : item
            );
          }

          return [savedRecord, ...old];
        });

        flash("Saved successfully");
        return true;
      }

      // Local mode when Supabase is not configured.
      const savedRecord = {
        ...record,
        id: record.id || `local-${uid()}`
      };

      setter(old => {
        const exists = old.some(
          item => item.id === savedRecord.id
        );

        if (exists) {
          return old.map(item =>
            item.id === savedRecord.id
              ? savedRecord
              : item
          );
        }

        return [savedRecord, ...old];
      });

      flash("Saved successfully");
      return true;
    } catch (error) {
      flash(getErrorMessage(error, "Unable to save the record."));
      return false;
    }
  }

  // ------------------------------------------------
  // DELETE RECORDS
  // ------------------------------------------------

  async function removeRecord(table, id, setter) {
    try {
      if (
        supabase &&
        session?.user &&
        !String(id).startsWith("local")
      ) {
        const { error } = await supabase
          .from(table)
          .delete()
          .eq("id", id)
          .eq("user_id", session.user.id);

        if (error) {
          flash(error.message);
          return;
        }
      }

      setter(old =>
        old.filter(item => item.id !== id)
      );

      flash("Item deleted");
    } catch (error) {
      flash(getErrorMessage(error, "Unable to delete the item."));
    }
  }

  // ------------------------------------------------
  // SIGN IN AND SIGN UP
  // ------------------------------------------------

  async function signIn(event) {
    event.preventDefault();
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
      setAuthError(
        getErrorMessage(error, "Authentication failed.")
      );
    }
  }

  // ------------------------------------------------
  // SIGN OUT
  // ------------------------------------------------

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

      setSession(null);

      setSubjects([]);
      setClasses([]);
      setTasks([]);

      setProfile(defaultProfile);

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
      flash(getErrorMessage(error, "Unable to sign out."));
    }
  }

  // ------------------------------------------------
  // TOGGLE ASSIGNMENT STATUS
  // ------------------------------------------------

  async function toggleTask(task) {
    const nextStatus =
      task.status === "Completed"
        ? "Pending"
        : "Completed";

    const nextTask = {
      ...task,
      status: nextStatus
    };

    try {
      if (
        supabase &&
        session?.user &&
        !String(task.id).startsWith("local")
      ) {
        const { error } = await supabase
          .from("assignments")
          .update({
            status: nextStatus
          })
          .eq("id", task.id)
          .eq("user_id", session.user.id);

        if (error) {
          flash(error.message);
          return;
        }
      }

      setTasks(old =>
        old.map(item =>
          item.id === task.id
            ? nextTask
            : item
        )
      );

      flash(
        nextStatus === "Completed"
          ? "Assignment completed"
          : "Moved back to pending"
      );
    } catch (error) {
      flash(
        getErrorMessage(error, "Unable to update assignment.")
      );
    }
  }

  // ------------------------------------------------
  // DASHBOARD DATA
  // ------------------------------------------------

  const todaysClasses = useMemo(() => {
    return classes
      .filter(item => item.day === dayName())
      .sort((a, b) =>
        (a.start_time || "").localeCompare(b.start_time || "")
      );
  }, [classes]);

  const pending = tasks.filter(
    item => item.status !== "Completed"
  );

  const dueSoon = [...pending]
    .sort((a, b) =>
      (a.due_date || "").localeCompare(b.due_date || "")
    )
    .slice(0, 4);

  const completed = tasks.filter(
    item => item.status === "Completed"
  ).length;

  // ------------------------------------------------
  // NAVIGATION
  // ------------------------------------------------

  const nav = [
    {
      name: "Dashboard",
      icon: LayoutDashboard
    },
    {
      name: "My Schedule",
      icon: CalendarDays
    },
    {
      name: "My Subjects",
      icon: BookOpen
    },
    {
      name: "Assignments",
      icon: ClipboardList
    },
    {
      name: "Profile",
      icon: UserRound
    }
  ];

  function openModal(type, item = null) {
    setEditing(item);
    setModal(type);
  }

  function closeModal() {
    setModal(null);
    setEditing(null);
  }

  // ------------------------------------------------
  // AUTHENTICATION LOADING SCREEN
  // ------------------------------------------------

  if (isSupabaseConfigured && authLoading) {
    return (
      <div className="auth-screen">
        <div className="auth-card">
          <div className="brand-mark">
            <GraduationCap />
          </div>

          <h2>CampusFlow</h2>

          <p className="muted">
            Checking your account...
          </p>
        </div>
      </div>
    );
  }

  // ------------------------------------------------
  // LOGIN SCREEN
  // ------------------------------------------------

  if (isSupabaseConfigured && !session) {
    return (
      <div className="auth-screen">
        <div className="auth-card">
          <div className="brand-mark">
            <GraduationCap />
          </div>

          <h1>
            Welcome to your
            <br />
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
                  onChange={event =>
                    setAuthName(event.target.value)
                  }
                  required
                  placeholder="Your name"
                />
              </>
            )}

            <label>Email address</label>

            <input
              type="email"
              value={authEmail}
              onChange={event =>
                setAuthEmail(event.target.value)
              }
              required
              placeholder="student@email.com"
            />

            <label>Password</label>

            <input
              type="password"
              value={authPassword}
              onChange={event =>
                setAuthPassword(event.target.value)
              }
              required
              minLength={6}
              placeholder="At least 6 characters"
            />

            {authError && (
              <p className="error">{authError}</p>
            )}

            <button
              className="primary full"
              type="submit"
            >
              {authMode === "signup"
                ? "Create account"
                : "Sign in"}
            </button>
          </form>

          <button
            type="button"
            className="text-button"
            onClick={() => {
              setAuthMode(
                authMode === "signup"
                  ? "signin"
                  : "signup"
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

  // ------------------------------------------------
  // MAIN APPLICATION
  // ------------------------------------------------

  return (
    <div className="app-shell">
      <aside
        className={`sidebar ${mobileOpen ? "open" : ""}`}
      >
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
            aria-label="Close menu"
          >
            <X />
          </button>
        </div>

        <div className="nav-label">
          MENU
        </div>

        <nav>
          {nav.map(({ name, icon: Icon }) => (
            <button
              key={name}
              className={`nav-item ${
                page === name ? "active" : ""
              }`}
              onClick={() => {
                setPage(name);
                setMobileOpen(false);
              }}
            >
              <Icon size={18} />

              <span>{name}</span>

              {name === "Assignments" &&
                pending.length > 0 && (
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
              {(profile.name || "S")
                .slice(0, 1)
                .toUpperCase()}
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
            aria-label="Open menu"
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
              {(profile.name || "S")
                .slice(0, 1)
                .toUpperCase()}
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
              onEdit={item => openModal("class", item)}
              onDelete={id =>
                removeRecord(
                  "class_schedules",
                  id,
                  setClasses
                )
              }
            />
          )}

          {page === "My Subjects" && (
            <Subjects
              subjects={subjects}
              onAdd={() => openModal("subject")}
              onEdit={item =>
                openModal("subject", item)
              }
              onDelete={id =>
                removeRecord(
                  "subjects",
                  id,
                  setSubjects
                )
              }
              search={search}
              setSearch={setSearch}
            />
          )}

          {page === "Assignments" && (
            <Assignments
              tasks={tasks}
              onAdd={() => openModal("task")}
              onEdit={item =>
                openModal("task", item)
              }
              onDelete={id =>
                removeRecord(
                  "assignments",
                  id,
                  setTasks
                )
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

      {/* ADD / EDIT MODAL */}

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
              const subject = subjects.find(
                item => item.id === data.subject_id
              );

              saved = await saveRecord(
                "class_schedules",
                {
                  ...data,
                  subject: subject?.name || "Subject",
                  code: subject?.code || "",
                  color: subject?.color || "blue"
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

            if (saved) {
              closeModal();
            }
          }}
        />
      )}

      {/* NOTIFICATION */}

      {notice && (
        <div className="toast">
          <CheckCircle2 size={17} />
          {notice}
        </div>
      )}
    </div>
  );
}

// --------------------------------------------------
// PAGE HEADING
// --------------------------------------------------

function PageHeading({
  eyebrow,
  title,
  description,
  action
}) {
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

// --------------------------------------------------
// DASHBOARD
// --------------------------------------------------

function Dashboard({
  profile,
  todaysClasses,
  dueSoon,
  tasks,
  completed,
  onPage,
  onAdd,
  onToggle
}) {
  const progress = tasks.length
    ? Math.round((completed / tasks.length) * 100)
    : 0;

  const firstName =
    profile.name?.trim().split(/\s+/)[0] || "Student";

  return (
    <>
      <PageHeading
        eyebrow="YOUR OVERVIEW"
        title={`Good day, ${firstName}! 👋`}
        description="Here's what's happening with your studies today."
        action={
          <button className="primary" onClick={onAdd}>
            <Plus size={17} />
            Add assignment
          </button>
        }
      />

      <div className="welcome-banner">
        <div>
          <span className="banner-tag">
            KEEP YOUR GOALS IN SIGHT
          </span>

          <h2>
            One organized day
            <br />
            at a time.
          </h2>

          <p>
            Plan your classes, stay on top of tasks,
            and make room for progress.
          </p>

          <button
            className="banner-button"
            onClick={() => onPage("My Schedule")}
          >
            View my schedule
            <ChevronRight size={16} />
          </button>
        </div>

        <div className="banner-art">
          <div className="art-circle">
            <CalendarCheck size={64} />
          </div>

          <div className="art-note">
            <CheckCircle2 size={15} />
            Stay on track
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
          value={tasks.filter(
            task => task.status !== "Completed"
          ).length}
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
              Full schedule
              <ChevronRight size={15} />
            </button>
          </div>

          {todaysClasses.length ? (
            <div className="class-list">
              {todaysClasses.map(item => (
                <div
                  className="class-row"
                  key={item.id}
                >
                  <div
                    className={`time-rail ${
                      item.color || "blue"
                    }`}
                  />

                  <div className="class-time">
                    {timeLabel(item.start_time)}
                    <small>
                      {timeLabel(item.end_time)}
                    </small>
                  </div>

                  <div
                    className={`subject-icon ${
                      item.color || "blue"
                    }`}
                  >
                    <BookOpen size={18} />
                  </div>

                  <div className="class-info">
                    <b>{item.subject || "Subject"}</b>

                    <small>
                      {item.code || ""}
                      {item.code ? " · " : ""}
                      {item.room || "Room not set"}
                    </small>
                  </div>

                  <span className="class-day">
                    Today
                  </span>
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
              View all
              <ChevronRight size={15} />
            </button>
          </div>

          {dueSoon.length ? (
            <div className="deadline-list">
              {dueSoon.map(task => (
                <div
                  className="deadline-row"
                  key={task.id}
                >
                  <button
                    className={`check ${
                      task.status === "Completed"
                        ? "checked"
                        : ""
                    }`}
                    onClick={() => onToggle(task)}
                    aria-label="Toggle assignment completion"
                  >
                    {task.status === "Completed" && (
                      <CheckCircle2 size={16} />
                    )}
                  </button>

                  <div className="deadline-info">
                    <b>{task.title}</b>
                    <small>{task.subject}</small>
                  </div>

                  <div className="deadline-date">
                    <b>
                      {task.due_date === isoToday
                        ? "Today"
                        : task.due_date
                        ? new Date(
                            `${task.due_date}T12:00:00`
                          ).toLocaleDateString(
                            undefined,
                            {
                              month: "short",
                              day: "numeric"
                            }
                          )
                        : "No date"}
                    </b>

                    <small
                      className={`priority ${
                        (task.priority || "Medium").toLowerCase()
                      }`}
                    >
                      {task.priority || "Medium"}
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

// --------------------------------------------------
// STAT CARD
// --------------------------------------------------

function Stat({
  icon: Icon,
  label,
  value,
  note,
  tone
}) {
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

// --------------------------------------------------
// SCHEDULE PAGE
// --------------------------------------------------

function Schedule({
  classes,
  subjects,
  onAdd,
  onEdit,
  onDelete
}) {
  const [day, setDay] = useState(dayName());

  const list = classes
    .filter(item => item.day === day)
    .sort((a, b) =>
      (a.start_time || "").localeCompare(
        b.start_time || ""
      )
    );

  return (
    <>
      <PageHeading
        eyebrow="PLAN YOUR WEEK"
        title="My Schedule"
        description="Keep your class timetable clear and up to date."
        action={
          <button
            className="primary"
            onClick={onAdd}
            disabled={subjects.length === 0}
          >
            <Plus size={17} />
            Add class
          </button>
        }
      />

      {subjects.length === 0 && (
        <p className="muted">
          Add a subject first before creating a class schedule.
        </p>
      )}

      <div className="panel schedule-panel">
        <div className="day-tabs">
          {weekdays.map(item => (
            <button
              key={item}
              className={day === item ? "selected" : ""}
              onClick={() => setDay(item)}
            >
              {item.slice(0, 3)}
            </button>
          ))}
        </div>

        <div className="schedule-date">
          <div>
            <h3>{day}</h3>
            <p>Your classes and study sessions</p>
          </div>

          <span>
            {list.length}{" "}
            {list.length === 1 ? "class" : "classes"}
          </span>
        </div>

        {list.length ? (
          list.map(item => (
            <div
              className="schedule-card"
              key={item.id}
            >
              <div
                className={`schedule-time ${
                  item.color || "blue"
                }`}
              >
                <b>{timeLabel(item.start_time)}</b>
                <span>
                  to {timeLabel(item.end_time)}
                </span>
              </div>

              <div
                className={`schedule-dot ${
                  item.color || "blue"
                }`}
              />

              <div className="schedule-details">
                <b>{item.subject || "Subject"}</b>

                <span>
                  {item.code || ""}
                  <i> · </i>
                  <MapPin size={13} />
                  {item.room || "Room not set"}
                </span>
              </div>

              <div className="item-actions">
                <button
                  onClick={() => onEdit(item)}
                  title="Edit"
                >
                  <Pencil size={15} />
                </button>

                <button
                  onClick={() => onDelete(item.id)}
                  title="Delete"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </div>
          ))
        ) : (
          <Empty
            text={`No classes on ${day}. Add a class to build your timetable.`}
          />
        )}
      </div>
    </>
  );
}

// --------------------------------------------------
// SUBJECTS PAGE
// --------------------------------------------------

function Subjects({
  subjects,
  onAdd,
  onEdit,
  onDelete,
  search,
  setSearch
}) {
  const filtered = subjects.filter(item => {
    const searchText = [
      item.name || "",
      item.code || "",
      item.instructor || ""
    ]
      .join(" ")
      .toLowerCase();

    return searchText.includes(search.toLowerCase());
  });

  return (
    <>
      <PageHeading
        eyebrow="YOUR COURSES"
        title="My Subjects"
        description="Manage the courses you are taking this semester."
        action={
          <button
            className="primary"
            onClick={onAdd}
          >
            <Plus size={17} />
            Add subject
          </button>
        }
      />

      <div className="toolbar">
        <div className="searchbox">
          <Search size={17} />

          <input
            placeholder="Search subjects..."
            value={search}
            onChange={event =>
              setSearch(event.target.value)
            }
          />
        </div>

        <span>{filtered.length} subjects</span>
      </div>

      <div className="subject-grid">
        {filtered.map(item => (
          <div
            className="subject-card"
            key={item.id}
          >
            <div
              className={`subject-top ${
                item.color || "blue"
              }`}
            >
              <div className="subject-icon">
                <BookOpen size={20} />
              </div>

              <span>{item.code}</span>

              <div className="subject-menu">
                <button
                  onClick={() => onEdit(item)}
                  title="Edit subject"
                >
                  <Pencil size={15} />
                </button>

                <button
                  onClick={() => onDelete(item.id)}
                  title="Delete subject"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </div>

            <div className="subject-body">
              <h3>{item.name}</h3>

              <p>
                <UserRound size={14} />
                {item.instructor || "Instructor not set"}
              </p>

              <p>
                <MapPin size={14} />
                {item.room || "Room not set"}
              </p>
            </div>
          </div>
        ))}
      </div>

      {!filtered.length && (
        <Empty
          text="No subjects found. Add your first subject to get started."
        />
      )}
    </>
  );
}

// --------------------------------------------------
// ASSIGNMENTS PAGE
// --------------------------------------------------

function Assignments({
  tasks,
  onAdd,
  onEdit,
  onDelete,
  onToggle,
  search,
  setSearch
}) {
  const [filter, setFilter] = useState("All");

  const filtered = tasks.filter(task => {
    const searchText = [
      task.title || "",
      task.subject || ""
    ]
      .join(" ")
      .toLowerCase();

    const matchesSearch = searchText.includes(
      search.toLowerCase()
    );

    const matchesFilter =
      filter === "All" || task.status === filter;

    return matchesSearch && matchesFilter;
  });

  return (
    <>
      <PageHeading
        eyebrow="STAY ON TRACK"
        title="Assignments"
        description="Keep track of coursework, priorities, and due dates."
        action={
          <button
            className="primary"
            onClick={onAdd}
          >
            <Plus size={17} />
            Add assignment
          </button>
        }
      />

      <div className="toolbar">
        <div className="searchbox">
          <Search size={17} />

          <input
            placeholder="Search assignments..."
            value={search}
            onChange={event =>
              setSearch(event.target.value)
            }
          />
        </div>

        <div className="filter-tabs">
          {[
            "All",
            "Pending",
            "In Progress",
            "Completed"
          ].map(item => (
            <button
              key={item}
              className={
                filter === item ? "selected" : ""
              }
              onClick={() => setFilter(item)}
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      <div className="panel task-panel">
        {filtered.length ? (
          filtered.map(task => (
            <div
              className="task-row"
              key={task.id}
            >
              <button
                className={`check ${
                  task.status === "Completed"
                    ? "checked"
                    : ""
                }`}
                onClick={() => onToggle(task)}
                aria-label="Toggle assignment completion"
              >
                {task.status === "Completed" && (
                  <CheckCircle2 size={16} />
                )}
              </button>

              <div className="task-main">
                <b
                  className={
                    task.status === "Completed"
                      ? "done"
                      : ""
                  }
                >
                  {task.title}
                </b>

                <small>
                  {task.subject}
                  {task.notes ? ` · ${task.notes}` : ""}
                </small>
              </div>

              <span
                className={`status ${
                  (task.status || "Pending")
                    .toLowerCase()
                    .replace(" ", "-")
                }`}
              >
                {task.status || "Pending"}
              </span>

              <div className="task-due">
                <b>
                  {task.due_date
                    ? new Date(
                        `${task.due_date}T12:00:00`
                      ).toLocaleDateString(
                        undefined,
                        {
                          month: "short",
                          day: "numeric"
                        }
                      )
                    : "No date"}
                </b>

                <small>Due date</small>
              </div>

              <span
                className={`priority ${
                  (task.priority || "Medium").toLowerCase()
                }`}
              >
                {task.priority || "Medium"}
              </span>

              <div className="item-actions">
                <button
                  onClick={() => onEdit(task)}
                  title="Edit assignment"
                >
                  <Pencil size={15} />
                </button>

                <button
                  onClick={() => onDelete(task.id)}
                  title="Delete assignment"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </div>
          ))
        ) : (
          <Empty text="No assignments match this view." />
        )}
      </div>
    </>
  );
}

// --------------------------------------------------
// PROFILE PAGE
// --------------------------------------------------

function Profile({
  profile,
  setProfile,
  flash
}) {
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
            {(profile.name || "S")
              .slice(0, 1)
              .toUpperCase()}
          </div>

          <div>
            <h2>{profile.name}</h2>
            <p>{profile.course}</p>
          </div>
        </div>

        <form
          onSubmit={event => {
            event.preventDefault();

            setProfile(form);
            flash("Profile updated");
          }}
          className="profile-form"
        >
          <div className="form-grid">
            <Field label="Full name">
              <input
                required
                value={form.name || ""}
                onChange={event =>
                  setForm({
                    ...form,
                    name: event.target.value
                  })
                }
              />
            </Field>

            <Field label="Email address">
              <input
                type="email"
                value={form.email || ""}
                onChange={event =>
                  setForm({
                    ...form,
                    email: event.target.value
                  })
                }
              />
            </Field>

            <Field label="Course / Program">
              <input
                value={form.course || ""}
                onChange={event =>
                  setForm({
                    ...form,
                    course: event.target.value
                  })
                }
              />
            </Field>

            <Field label="Year level">
              <select
                value={form.year || "3rd Year"}
                onChange={event =>
                  setForm({
                    ...form,
                    year: event.target.value
                  })
                }
              >
                <option>1st Year</option>
                <option>2nd Year</option>
                <option>3rd Year</option>
                <option>4th Year</option>
                <option>5th Year</option>
              </select>
            </Field>
          </div>

          <button className="primary" type="submit">
            Save changes
          </button>
        </form>
      </div>
    </>
  );
}

// --------------------------------------------------
// EMPTY STATE
// --------------------------------------------------

function Empty({ text }) {
  return (
    <div className="empty">
      <div>
        <CalendarDays size={23} />
      </div>

      <p>{text}</p>
    </div>
  );
}

// --------------------------------------------------
// FORM FIELD
// --------------------------------------------------

function Field({ label, children }) {
  return (
    <label className="field">
      <span>{label}</span>
      {children}
    </label>
  );
}

// --------------------------------------------------
// ADD / EDIT RECORD MODAL
// --------------------------------------------------

function Editor({
  type,
  editing,
  subjects,
  onClose,
  onSave
}) {
  const initialForm = editing
    ? { ...editing }
    : type === "subject"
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
      };

  const [form, setForm] = useState(initialForm);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");

  const set = (key, value) => {
    setForm(previous => ({
      ...previous,
      [key]: value
    }));
  };

  const recordName =
    type === "task"
      ? "assignment"
      : type === "class"
      ? "class"
      : "subject";

  const title = editing
    ? `Edit ${recordName}`
    : `Add ${recordName}`;

  // ------------------------------------------------
  // FORM SUBMISSION
  // ------------------------------------------------

  async function handleSubmit(event) {
    event.preventDefault();
    setFormError("");

    if (
      (type === "task" || type === "class") &&
      subjects.length === 0
    ) {
      setFormError(
        "Please add a subject before creating this record."
      );
      return;
    }

    if (
      type === "class" &&
      form.start_time >= form.end_time
    ) {
      setFormError(
        "The class end time must be later than the start time."
      );
      return;
    }

    try {
      setSaving(true);

      await onSave(form);
    } catch (error) {
      setFormError(
        getErrorMessage(error, "Unable to save this record.")
      );
    } finally {
      setSaving(false);
    }
  }

  // ------------------------------------------------
  // MODAL CONTENT
  // ------------------------------------------------

  return (
    <div
      className="modal-backdrop"
      onMouseDown={event => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="modal">
        <div className="modal-head">
          <div>
            <div className="eyebrow">
              STUDENT PLANNER
            </div>

            <h2>{title}</h2>
          </div>

          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            aria-label="Close modal"
          >
            <X />
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          className="modal-form"
        >
          {/* SUBJECT FORM */}

          {type === "subject" && (
            <>
              <Field label="Subject name">
                <input
                  required
                  value={form.name || ""}
                  onChange={event =>
                    set("name", event.target.value)
                  }
                  placeholder="e.g. Web Development"
                />
              </Field>

              <div className="form-grid">
                <Field label="Subject code">
                  <input
                    required
                    value={form.code || ""}
                    onChange={event =>
                      set("code", event.target.value)
                    }
                    placeholder="IT 302"
                  />
                </Field>

                <Field label="Instructor">
                  <input
                    value={form.instructor || ""}
                    onChange={event =>
                      set("instructor", event.target.value)
                    }
                    placeholder="Instructor name"
                  />
                </Field>
              </div>

              <Field label="Classroom">
                <input
                  value={form.room || ""}
                  onChange={event =>
                    set("room", event.target.value)
                  }
                  placeholder="Room / Lab"
                />
              </Field>
            </>
          )}

          {/* CLASS FORM */}

          {type === "class" && (
            <>
              {subjects.length === 0 ? (
                <p className="error">
                  No subjects available. Please create a subject first.
                </p>
              ) : (
                <>
                  <Field label="Subject">
                    <select
                      required
                      value={form.subject_id || ""}
                      onChange={event =>
                        set("subject_id", event.target.value)
                      }
                    >
                      {subjects.map(subject => (
                        <option
                          value={subject.id}
                          key={subject.id}
                        >
                          {subject.name} ({subject.code})
                        </option>
                      ))}
                    </select>
                  </Field>

                  <Field label="Day">
                    <select
                      value={form.day || "Monday"}
                      onChange={event =>
                        set("day", event.target.value)
                      }
                    >
                      {weekdays.map(item => (
                        <option
                          key={item}
                          value={item}
                        >
                          {item}
                        </option>
                      ))}
                    </select>
                  </Field>

                  <div className="form-grid">
                    <Field label="Start time">
                      <input
                        type="time"
                        required
                        value={form.start_time || ""}
                        onChange={event =>
                          set("start_time", event.target.value)
                        }
                      />
                    </Field>

                    <Field label="End time">
                      <input
                        type="time"
                        required
                        value={form.end_time || ""}
                        onChange={event =>
                          set("end_time", event.target.value)
                        }
                      />
                    </Field>
                  </div>

                  <Field label="Room">
                    <input
                      value={form.room || ""}
                      onChange={event =>
                        set("room", event.target.value)
                      }
                      placeholder="Room / Lab"
                    />
                  </Field>
                </>
              )}
            </>
          )}

          {/* ASSIGNMENT FORM */}

          {type === "task" && (
            <>
              <Field label="Assignment title">
                <input
                  required
                  value={form.title || ""}
                  onChange={event =>
                    set("title", event.target.value)
                  }
                  placeholder="What do you need to do?"
                />
              </Field>

              {subjects.length === 0 ? (
                <p className="error">
                  No subjects available. Please create a subject first.
                </p>
              ) : (
                <Field label="Subject">
                  <select
                    required
                    value={form.subject || ""}
                    onChange={event =>
                      set("subject", event.target.value)
                    }
                  >
                    {subjects.map(subject => (
                      <option
                        key={subject.id}
                        value={subject.name}
                      >
                        {subject.name}
                      </option>
                    ))}
                  </select>
                </Field>
              )}

              <div className="form-grid">
                <Field label="Due date">
                  <input
                    type="date"
                    required
                    value={form.due_date || ""}
                    onChange={event =>
                      set("due_date", event.target.value)
                    }
                  />
                </Field>

                <Field label="Priority">
                  <select
                    value={form.priority || "Medium"}
                    onChange={event =>
                      set("priority", event.target.value)
                    }
                  >
                    <option>Low</option>
                    <option>Medium</option>
                    <option>High</option>
                  </select>
                </Field>
              </div>

              <Field label="Status">
                <select
                  value={form.status || "Pending"}
                  onChange={event =>
                    set("status", event.target.value)
                  }
                >
                  <option>Pending</option>
                  <option>In Progress</option>
                  <option>Completed</option>
                </select>
              </Field>

              <Field label="Notes (optional)">
                <textarea
                  rows={3}
                  value={form.notes || ""}
                  onChange={event =>
                    set("notes", event.target.value)
                  }
                  placeholder="Add instructions or details..."
                />
              </Field>
            </>
          )}

          {/* ERROR MESSAGE */}

          {formError && (
            <p className="error">{formError}</p>
          )}

          {/* MODAL BUTTONS */}

          <div className="modal-actions">
            <button
              type="button"
              className="secondary"
              onClick={onClose}
              disabled={saving}
            >
              Cancel
            </button>

            <button
              className="primary"
              type="submit"
              disabled={
                saving ||
                ((type === "class" || type === "task") &&
                  subjects.length === 0)
              }
            >
              {saving ? "Saving..." : `Save ${recordName}`}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}