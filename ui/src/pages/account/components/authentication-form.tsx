import { useEffect } from "preact/hooks";
import { useNavigate } from "react-router-dom";
import { RequestStatus } from "../../../components";
import { useRequest } from "../../../hooks/use-request";
import * as authService from "../../../services/auth";
import { useAuthStore } from "../../../state/auth";
import { AuthForm } from "./auth-form";

export function AuthenticationForm({ registering }: { registering: boolean }) {
  const navigate = useNavigate();
  const signedIn = useAuthStore((state) => state.session?.user != null);
  const request = useRequest();

  useEffect(() => {
    if (signedIn) navigate("/account", { replace: true });
  }, [signedIn, navigate]);

  if (signedIn) return <p role="status">Opening your account...</p>;

  return (
    <div class="row justify-content-center">
      <div class="col-12 col-md-8 col-lg-5">
        <RequestStatus {...request} />
        <fieldset disabled={request.busy} class="border-0 p-0 m-0">
          <legend class="visually-hidden">Authentication</legend>
          <AuthForm
            registering={registering}
            onLogin={(data) =>
              void request.runRequest(
                (signal) => authService.signIn(data, signal),
                "Signed in.",
              )
            }
            onRegister={(data) =>
              void request.runRequest(
                (signal) => authService.register(data, signal),
                "Account created. Please sign in.",
              )
            }
          />
        </fieldset>
      </div>
    </div>
  );
}
