import { useEffect, useState } from "preact/hooks";
import type { ComponentChildren } from "preact";
import {
  Link,
  Navigate,
  NavLink,
  Outlet,
  Route,
  Routes,
  useNavigate,
} from "react-router-dom";
import { healthControllerHealth } from "./api/generated";
import { RequestStatus, RefreshJwt } from "./components";
import { useRequest } from "./hooks/use-request";
import { AccountPage } from "./pages/account";
import { LoginPage } from "./pages/account/login";
import { LogoutPage } from "./pages/account/logout";
import { RegisterPage } from "./pages/account/register";
import { NotFoundPage } from "./pages/not-found";
import { ProjectEditorPage } from "./pages/projects/edit";
import { ProjectsPage } from "./pages/projects";
import { UsersPage } from "./pages/users";
import { initializeSession, signOut } from "./services/auth";
import { selectIsAdmin, useAuthStore } from "./state/auth";
import hash from 'object-hash';

function NavigationLink({
  to,
  end,
  children,
}: {
  to: string;
  end?: boolean;
  children: ComponentChildren;
}) {
  return (
    <li class="nav-item">
      <NavLink
        to={to}
        end={end}
        className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}
      >
        {children}
      </NavLink>
    </li>
  );
}


function RequireAuthentication() {
  const authenticated = useAuthStore((state) => state.session?.user != null);
  return authenticated ? <Outlet /> : <Navigate to="/account/login" replace />;
}

export function App() {
  const [ready, setReady] = useState(false);
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.session?.user);
  const request = useRequest();
  const { busy, runRequest } = request;
  const isAdmin = useAuthStore(selectIsAdmin);

  useEffect(() => {
    let active = true;
    void runRequest(initializeSession).then(() => {
      if (active) setReady(true);
    });
    return () => {
      active = false;
    };
  }, [runRequest]);

  return (
    <>
      {ready && <RefreshJwt />}
      <header class="navbar navbar-expand bg-dark" data-bs-theme="dark">
        <div class="container flex-wrap justify-content-start gap-3">
          <Link className="navbar-brand mb-0 h1" to="/">
            API Playground
          </Link>
          <nav
            class="d-flex flex-grow-1 flex-wrap gap-3"
            aria-label="Main navigation"
          >
            <ul class="navbar-nav flex-wrap gap-2">
              <NavigationLink to="/projects">Projects</NavigationLink>
              {isAdmin && <NavigationLink to="/users">Users</NavigationLink>}
            </ul>
            <ul class="navbar-nav flex-wrap align-items-center gap-2 ms-auto">
              <li class="navbar-text">
                {user ? user.name : "Browsing as a guest"}
              </li>
              {user ? (
                <NavigationLink to="/account" end>
                  My account
                </NavigationLink>
              ) : (
                <>
                  <NavigationLink to="/account/login" end>
                    Login
                  </NavigationLink>
                  <NavigationLink to="/account/register" end>
                    Register
                  </NavigationLink>
                </>
              )}
              {user && (
                <li class="nav-item">
                  <button
                    type="button"
                    class="nav-link"
                    disabled={busy}
                    onClick={async () => {
                      if (await runRequest(signOut, "Signed out."))
                        navigate("/account/login");
                    }}
                  >
                    Logout
                  </button>
                </li>
              )}
            </ul>
          </nav>
        </div>
      </header>
      <main class="container py-4">
        <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
          <div>
            <h1 class="h3 mb-1">Database playground</h1>
            <p class="text-body-secondary mb-0">
              A simple interface for the NestJS API.
            </p>
          </div>
          <button
            type="button"
            class="btn btn-outline-secondary"
            disabled={busy}
            onClick={() =>
              void runRequest(
                (signal) => healthControllerHealth({ signal }),
                "API is healthy.",
              )
            }
          >
            Check API
          </button>
        </div>

        <RequestStatus {...request} />
        <fieldset disabled={busy} class="border-0 p-0 m-0">
          <legend class="visually-hidden">API actions</legend>
          {ready && (
            <Routes key={hash({ user: user || "guest", isAdmin })}>
              <Route path="/" element={<Navigate to="/projects" replace />} />
              <Route path="projects" element={<Outlet />}>
                <Route index element={<ProjectsPage />} />
                <Route path="new" element={<ProjectEditorPage />} />
                <Route path=":id/edit" element={<ProjectEditorPage />} />
              </Route>
              <Route path="account" element={<Outlet />}>
                <Route path="login" element={<LoginPage />} />
                <Route path="register" element={<RegisterPage />} />
                <Route element={<RequireAuthentication />}>
                  <Route index element={<AccountPage />} />
                  <Route path="logout" element={<LogoutPage />} />
                </Route>
              </Route>
              <Route path="users" element={<UsersPage />} />
              <Route path="admin" element={<Navigate to="/users" replace />} />
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          )}
        </fieldset>
      </main>
    </>
  );
}
