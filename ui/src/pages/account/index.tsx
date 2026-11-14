import { DateTime } from "luxon";
import { useNavigate } from "react-router-dom";
import { RequestStatus } from "../../components";
import { SignInRequired } from "../../components";
import { useRequest } from "../../hooks/use-request";
import * as authService from "../../services/auth";
import { useAuthStore } from "../../state/auth";
import { ProfileForm } from "./components/profile-form";

export function AccountPage() {
  const navigate = useNavigate();
  const request = useRequest();
  const session = useAuthStore((state) => state.session);
  if (!session?.user) return <SignInRequired />;

  return (
    <section class="row justify-content-center" aria-label="My account">
      <div class="col-12 col-md-8 col-lg-6">
        <div class="card">
          <div class="card-body">
            <h2 class="h5 card-title">My account</h2>
            <RequestStatus {...request} />
            <fieldset disabled={request.busy} class="border-0 p-0 m-0">
              <legend class="visually-hidden">Account actions</legend>
              <p class="d-flex flex-wrap gap-1">
                {session.user.roles.map((role) => (
                  <span class="badge text-bg-secondary" key={role}>
                    {role}
                  </span>
                ))}
              </p>
              <ProfileForm
                key={`${session.user.id}:${session.user.name}:${session.user.email}:${session.user.age}`}
                user={session.user}
                onSave={(data) =>
                  void request.runRequest(
                    (signal) => authService.saveProfile(data, signal),
                    "Profile saved.",
                  )
                }
              />
              <hr />
              <p class="small text-body-secondary">
                Session expires{" "}
                {DateTime.fromISO(session.token.expiresAt).toLocaleString(
                  DateTime.DATETIME_SHORT_WITH_SECONDS,
                )}
                . Your token is stored in this tab's session storage and
                survives page reloads.
              </p>
              <div class="d-flex flex-wrap gap-2">
                <button
                  type="button"
                  class="btn btn-outline-secondary btn-sm"
                  onClick={() =>
                    void request.runRequest(
                      authService.refreshSession,
                      "Session refreshed.",
                    )
                  }
                >
                  Refresh session
                </button>
                <button
                  type="button"
                  class="btn btn-outline-secondary btn-sm"
                  onClick={() =>
                    void request.runRequest(async (signal) => {
                      await authService.signOut(signal);
                      navigate("/account/login");
                    }, "Signed out.")
                  }
                >
                  Sign out
                </button>
                <button
                  type="button"
                  class="btn btn-outline-danger btn-sm"
                  onClick={() => {
                    if (
                      window.confirm(
                        "Delete your account? This cannot be undone.",
                      )
                    ) {
                      void request.runRequest(async (signal) => {
                        await authService.deleteAccount(signal);
                        navigate("/projects");
                      }, "Account deleted.");
                    }
                  }}
                >
                  Delete account
                </button>
              </div>
            </fieldset>
          </div>
        </div>
      </div>
    </section>
  );
}
