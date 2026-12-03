import { useEffect, useState } from "react";
import {
  Link,
  NavLink,
  Outlet,
  Route,
  Routes,
  useLocation,
  useNavigate,
  useParams,
} from "react-router-dom";
import { useAuth } from "./AuthContext.jsx";
import { getEvent, getEvents, getMyRegistrations, registerForEvent } from "./api.js";
import { supabase } from "./supabaseClient.js";
import {
  errorMessage,
  eventCategory,
  eventDate,
  eventLocation,
  eventTime,
  isEventFull,
  seatsRemaining,
} from "./eventUtils.js";

const categories = ["All", "AI", "Robotics", "Open Source"];

function Icon({ children, className = "" }) {
  return (
    <span className={`material-symbols-rounded icon ${className}`} aria-hidden="true">
      {children}
    </span>
  );
}

function Header() {
  const { user, signOut } = useAuth();
  const [signOutError, setSignOutError] = useState("");

  async function handleSignOut() {
    setSignOutError("");
    try {
      await signOut();
    } catch (error) {
      setSignOutError(errorMessage(error));
    }
  }

  return (
    <header className="site-header">
      <div className="header-inner">
        <Link className="brand" to="/" aria-label="CampusConnect home">
          <span className="brand-mark">
            <Icon>hub</Icon>
          </span>
          <span>CampusConnect</span>
        </Link>

        <nav className="primary-nav" aria-label="Primary navigation">
          <NavLink to="/" end className={({ isActive }) => `nav-link${isActive ? " active" : ""}`}>
            Explore Events
          </NavLink>
          <NavLink
            to="/registrations"
            className={({ isActive }) => `nav-link${isActive ? " active" : ""}`}
          >
            My Registrations
          </NavLink>
        </nav>

        <div className="account-actions">
          {user ? (
            <>
              <div className="user-pill">
                <Icon>account_circle</Icon>
                <span>{user.email}</span>
              </div>
              <button className="account-button" type="button" onClick={handleSignOut}>Sign out</button>
            </>
          ) : (
            <Link className="account-button" to="/auth">Sign in</Link>
          )}
          {signOutError && <span className="account-error" role="alert">{signOutError}</span>}
        </div>
      </div>
    </header>
  );
}

function Layout() {
  return (
    <div className="app-shell">
      <Header />
      <Outlet />
      <footer className="site-footer">
        <span className="footer-brand"><Icon>hub</Icon> CampusConnect</span>
        <span>Find your people. Find your next thing.</span>
      </footer>
    </div>
  );
}

function LoadingState({ label = "Loading events…" }) {
  return (
    <div className="state-card" role="status">
      <span className="loader" />
      <p>{label}</p>
    </div>
  );
}

function ErrorState({ message, onRetry }) {
  return (
    <div className="state-card error-state" role="alert">
      <span className="state-icon error-icon"><Icon>cloud_off</Icon></span>
      <h2>We couldn’t load that</h2>
      <p>{message}</p>
      {onRetry && <button className="button button-secondary" onClick={onRetry}>Try again</button>}
    </div>
  );
}

function EmptyState({ icon, title, description, action }) {
  return (
    <div className="state-card empty-state">
      <span className="state-icon"><Icon>{icon}</Icon></span>
      <h2>{title}</h2>
      <p>{description}</p>
      {action}
    </div>
  );
}

function EventCover({ event }) {
  const category = eventCategory(event);
  const coverIcon = category === "Robotics" ? "smart_toy" : category === "Open Source" ? "terminal" : "auto_awesome";

  return (
    <div className={`event-cover cover-${category.toLowerCase().replace(/[^a-z]+/g, "-")}`} aria-hidden="true">
      <span className="cover-orbit orbit-one" />
      <span className="cover-orbit orbit-two" />
      <span className="cover-icon"><Icon>{coverIcon}</Icon></span>
      <span className="cover-label">{category} / CAMPUS LIFE</span>
    </div>
  );
}

function EventCard({ event }) {
  const full = isEventFull(event);
  const remaining = seatsRemaining(event);

  return (
    <article className="event-card">
      <Link to={`/events/${encodeURIComponent(event.id)}`} className="card-link">
        <EventCover event={event} />
        <div className="event-card-content">
          <div className="card-eyebrow">
            <span className="category-label">{eventCategory(event)}</span>
            <span className={`seat-badge${full ? " full" : ""}`}>
              {remaining !== null ? (full ? "Event full" : `${remaining} seats left`) : "Campus event"}
            </span>
          </div>
          <h2>{event.title || "Campus event"}</h2>
          <div className="event-meta">
            <span><Icon>calendar_today</Icon>{eventDate(event)}</span>
            <span><Icon>location_on</Icon>{eventLocation(event)}</span>
          </div>
        </div>
      </Link>
      <div className="card-footer">
        <Link className="button button-primary button-wide" to={`/events/${encodeURIComponent(event.id)}`}>
          View Details <Icon>arrow_forward</Icon>
        </Link>
      </div>
    </article>
  );
}

function EventsPage() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");

    getEvents()
      .then((data) => {
        if (active) setEvents(Array.isArray(data) ? data : []);
      })
      .catch((requestError) => {
        if (active) setError(errorMessage(requestError));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => { active = false; };
  }, [reloadKey]);

  const filteredEvents = events.filter((event) => {
    const matchesCategory = category === "All" || eventCategory(event).toLowerCase() === category.toLowerCase();
    const searchable = `${event.title || ""} ${event.description || ""} ${eventLocation(event)}`.toLowerCase();
    return matchesCategory && searchable.includes(query.trim().toLowerCase());
  });

  return (
    <main className="page-container">
      <section className="explore-hero">
        <div className="hero-copy">
          <span className="eyebrow"><span className="eyebrow-dot" /> CAMPUS, CONNECTED</span>
          <h1>Find your next<br /><span>campus experience.</span></h1>
          <p>Discover workshops, build nights, and student-led labs happening across campus this semester.</p>
        </div>
        <div className="hero-art" aria-hidden="true">
          <div className="hero-art-ring ring-one" />
          <div className="hero-art-ring ring-two" />
          <div className="hero-art-center"><Icon>diversity_3</Icon></div>
          <span className="art-dot dot-one" /><span className="art-dot dot-two" /><span className="art-dot dot-three" />
          <span className="art-note note-one">ideas</span><span className="art-note note-two">people</span>
        </div>
      </section>

      <section className="events-section" aria-label="Upcoming campus events">
        <div className="events-toolbar">
          <div>
            <h2 className="section-title">Explore what’s happening</h2>
            <p className="section-subtitle">A good semester starts with showing up.</p>
          </div>
          <label className="search-field">
            <Icon>search</Icon>
            <input
              type="search"
              aria-label="Search events"
              placeholder="Search events..."
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
            {query && <button className="clear-search" onClick={() => setQuery("")} aria-label="Clear search"><Icon>close</Icon></button>}
          </label>
        </div>

        <div className="filter-row" role="group" aria-label="Filter events by category">
          {categories.map((item) => (
            <button
              key={item}
              className={`filter-chip${category === item ? " selected" : ""}`}
              type="button"
              aria-pressed={category === item}
              onClick={() => setCategory(item)}
            >
              {item}
            </button>
          ))}
          {!loading && !error && <span className="result-count">{filteredEvents.length} {filteredEvents.length === 1 ? "event" : "events"}</span>}
        </div>

        {loading ? (
          <LoadingState />
        ) : error ? (
          <ErrorState message={error} onRetry={() => setReloadKey((key) => key + 1)} />
        ) : filteredEvents.length ? (
          <div className="event-grid">
            {filteredEvents.map((event) => <EventCard key={event.id} event={event} />)}
          </div>
        ) : (
          <EmptyState
            icon="event_busy"
            title={query || category !== "All" ? "No events match just yet" : "No events to show"}
            description={query || category !== "All" ? "Try another search or category to find your next campus moment." : "Check back soon for new events from around campus."}
            action={query || category !== "All" ? <button className="button button-secondary" onClick={() => { setQuery(""); setCategory("All"); }}>Clear filters</button> : null}
          />
        )}
      </section>
    </main>
  );
}

function EventDetailsPage() {
  const { eventId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [registerError, setRegisterError] = useState("");
  const [registering, setRegistering] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");

    getEvent(eventId)
      .then((data) => { if (active) setEvent(data); })
      .catch((requestError) => { if (active) setError(errorMessage(requestError)); })
      .finally(() => { if (active) setLoading(false); });

    return () => { active = false; };
  }, [eventId]);

  async function handleRegister() {
    if (!user) {
      navigate("/auth", { state: { returnTo: location.pathname } });
      return;
    }

    setRegistering(true);
    setRegisterError("");
    try {
      await registerForEvent(event.id);
      navigate("/registrations", { state: { confirmedEvent: event.title } });
    } catch (requestError) {
      setRegisterError(errorMessage(requestError));
    } finally {
      setRegistering(false);
    }
  }

  if (loading) return <main className="page-container"><LoadingState label="Loading event details…" /></main>;
  if (error) return <main className="page-container"><ErrorState message={error} onRetry={() => window.location.reload()} /></main>;
  if (!event) return <main className="page-container"><EmptyState icon="event_busy" title="Event not found" description="This event may have been removed or the link may be incorrect." action={<Link className="button button-primary" to="/">Explore events</Link>} /></main>;

  const full = isEventFull(event);
  const remaining = seatsRemaining(event);

  return (
    <main className="page-container detail-page">
      <nav className="breadcrumbs" aria-label="Breadcrumb">
        <Link to="/">Explore Events</Link><Icon>chevron_right</Icon><span aria-current="page">{event.title}</span>
      </nav>
      <article className="detail-card">
        <div className={`detail-cover cover-${eventCategory(event).toLowerCase().replace(/[^a-z]+/g, "-")}`}>
          <span className="detail-cover-kicker"><Icon>hub</Icon> CAMPUSCONNECT PRESENTS</span>
          <span className="detail-cover-title">{eventCategory(event)}</span>
          <div className="detail-cover-symbol"><Icon>{eventCategory(event) === "Robotics" ? "smart_toy" : "auto_awesome"}</Icon></div>
        </div>
        <div className="detail-content">
          <div className="detail-heading">
            <span className="category-label">{eventCategory(event)} / CAMPUS EVENT</span>
            <h1>{event.title || "Campus event"}</h1>
            <div className="detail-facts">
              <span><Icon>calendar_today</Icon>{eventDate(event)}</span>
              <span><Icon>schedule</Icon>{eventTime(event)}</span>
              <span><Icon>location_on</Icon>{eventLocation(event)}</span>
              <span className={`seat-badge${full ? " full" : ""}`}>
                <Icon>group</Icon>{remaining !== null ? (full ? "Event full" : `${remaining} seats left`) : `${event.capacity ?? "Limited"} seats`}
              </span>
            </div>
          </div>
          <div className="detail-columns">
            <section className="detail-description">
              <h2>About this event</h2>
              <p>{event.description || "Bring your curiosity and meet students who are exploring, building, and learning together. More event details will be shared soon."}</p>
              <div className="detail-note"><Icon>lightbulb</Icon><span>Come as you are. There’s always room for one more good idea.</span></div>
            </section>
            <aside className="register-panel">
              <div>
                <span className="panel-kicker">MAKE IT A PLAN</span>
                <h2>Save your seat</h2>
                <p>Join your campus community for {event.title || "this event"}.</p>
              </div>
              <button
                type="button"
                className={`button button-primary button-wide${full ? " is-disabled" : ""}`}
                disabled={full || registering}
                onClick={handleRegister}
              >
                {registering ? "Reserving your seat…" : full ? "Registration unavailable" : user ? "Register Now" : "Sign in to register"}
                {!full && !registering && <Icon>arrow_forward</Icon>}
              </button>
              {registerError && <p className="inline-error" role="alert">{registerError}</p>}
              <span className="secure-note"><Icon>verified_user</Icon> Your spot is confirmed instantly</span>
            </aside>
          </div>
        </div>
      </article>
    </main>
  );
}

function RegistrationCard({ registration }) {
  const event = registration.events || {};
  return (
    <article className="registration-card">
      <div className="registration-mark"><Icon>event_available</Icon></div>
      <div className="registration-info">
        <span className="category-label">{eventCategory(event)}</span>
        <h3>{event.title || "Campus event"}</h3>
        <div className="event-meta">
          <span><Icon>calendar_today</Icon>{eventDate(event)}</span>
          <span><Icon>location_on</Icon>{eventLocation(event)}</span>
        </div>
      </div>
      <span className="registered-badge"><Icon>check_circle</Icon> Registered</span>
    </article>
  );
}

function RegistrationsPage() {
  const location = useLocation();
  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const confirmedEvent = location.state?.confirmedEvent;
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");

    getMyRegistrations()
      .then((data) => { if (active) setRegistrations(Array.isArray(data) ? data : []); })
      .catch((requestError) => { if (active) setError(errorMessage(requestError)); })
      .finally(() => { if (active) setLoading(false); });

    return () => { active = false; };
  }, [reloadKey]);

  return (
    <main className="page-container registrations-page">
      {confirmedEvent && (
        <section className="confirmation-card" aria-label="Registration confirmation">
          <div className="confirmation-check"><Icon>check_circle</Icon></div>
          <span className="registered-badge"><Icon>check</Icon> Confirmed</span>
          <h1>You’re on the list.</h1>
          <p>Your seat for <strong>{confirmedEvent}</strong> is reserved. We’ll see you there.</p>
          <a className="button button-primary" href="#my-registrations">Go to My Registrations <Icon>arrow_downward</Icon></a>
        </section>
      )}

      <section id="my-registrations" className="registrations-section" aria-label="My registrations">
        <div className="section-heading-row">
          <div>
            <span className="eyebrow"><span className="eyebrow-dot" /> YOUR CAMPUS CALENDAR</span>
            <h1 className="section-title">{confirmedEvent ? "Your plans are coming together" : "My Registrations"}</h1>
            <p className="section-subtitle">All the good things you’ve signed up for.</p>
          </div>
          {!loading && !error && <span className="result-count">{registrations.length} {registrations.length === 1 ? "event" : "events"}</span>}
        </div>

        {loading ? (
          <LoadingState label="Loading your registrations…" />
        ) : error ? (
          <ErrorState message={error} onRetry={() => setReloadKey((key) => key + 1)} />
        ) : registrations.length ? (
          <div className="registration-list">
            {registrations.map((registration) => <RegistrationCard key={registration.id} registration={registration} />)}
          </div>
        ) : (
          <EmptyState
            icon="event_available"
            title="Your next campus story starts here"
            description="You haven’t registered for any events yet. Browse what’s happening and save yourself a seat."
            action={<Link className="button button-primary" to="/">Explore Events <Icon>arrow_forward</Icon></Link>}
          />
        )}
      </section>
    </main>
  );
}

function AuthPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, loading, configured } = useAuth();
  const [mode, setMode] = useState("sign-in");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const returnTo = location.state?.returnTo;
  const destination = typeof returnTo === "string" && returnTo.startsWith("/") && !returnTo.startsWith("//")
    ? returnTo
    : "/registrations";

  useEffect(() => {
    if (!loading && user) navigate(destination, { replace: true });
  }, [destination, loading, navigate, user]);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setNotice("");
    setSubmitting(true);

    try {
      if (!configured || !supabase) {
        throw new Error("Supabase authentication is not configured for this deployment.");
      }

      if (mode === "sign-in") {
        const { error: authError } = await supabase.auth.signInWithPassword({ email, password });
        if (authError) throw authError;
        navigate(destination, { replace: true });
      } else {
        const { data, error: authError } = await supabase.auth.signUp({ email, password });
        if (authError) throw authError;
        if (data.session) {
          navigate(destination, { replace: true });
        } else {
          setNotice("Check your email to confirm your account, then sign in.");
        }
      }
    } catch (authError) {
      setError(errorMessage(authError));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="page-container auth-page">
      <section className="auth-card">
        <span className="eyebrow"><span className="eyebrow-dot" /> CAMPUS, CONNECTED</span>
        <h1>{mode === "sign-in" ? "Welcome back" : "Create your account"}</h1>
        <p className="section-subtitle">
          {mode === "sign-in" ? "Sign in to manage registrations and save your seat." : "Create a student account to join campus events."}
        </p>
        {!configured && (
          <p className="inline-error" role="alert">
            Set VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY in the frontend deployment settings.
          </p>
        )}
        {notice && <p className="auth-notice" role="status">{notice}</p>}
        <form className="auth-form" onSubmit={handleSubmit}>
          <label>
            Email
            <input
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
          </label>
          <label>
            Password
            <input
              type="password"
              autoComplete={mode === "sign-in" ? "current-password" : "new-password"}
              minLength={8}
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
          </label>
          {error && <p className="inline-error" role="alert">{error}</p>}
          <button className="button button-primary button-wide" type="submit" disabled={submitting || !configured}>
            {submitting ? "Please wait…" : mode === "sign-in" ? "Sign in" : "Create account"}
          </button>
        </form>
        <p className="auth-switch">
          {mode === "sign-in" ? "New to CampusConnect?" : "Already have an account?"}{" "}
          <button
            type="button"
            className="text-button"
            onClick={() => {
              setMode(mode === "sign-in" ? "sign-up" : "sign-in");
              setError("");
              setNotice("");
            }}
          >
            {mode === "sign-in" ? "Create an account" : "Sign in"}
          </button>
        </p>
      </section>
    </main>
  );
}

function AuthRequiredPage() {
  return (
    <main className="page-container">
      <EmptyState
        icon="account_circle"
        title="Sign in to view your registrations"
        description="Your registrations are private to your account."
        action={<Link className="button button-primary" to="/auth">Sign in</Link>}
      />
    </main>
  );
}

function ProtectedRegistrationsPage() {
  const { user, loading } = useAuth();
  if (loading) return <main className="page-container"><LoadingState label="Checking your account…" /></main>;
  return user ? <RegistrationsPage /> : <AuthRequiredPage />;
}

function NotFoundPage() {
  return (
    <main className="page-container not-found">
      <EmptyState
        icon="explore_off"
        title="This page wandered off"
        description="Let’s get you back to the good stuff happening around campus."
        action={<Link className="button button-primary" to="/">Explore Events</Link>}
      />
    </main>
  );
}

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<EventsPage />} />
        <Route path="events/:eventId" element={<EventDetailsPage />} />
        <Route path="registrations" element={<ProtectedRegistrationsPage />} />
        <Route path="auth" element={<AuthPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
