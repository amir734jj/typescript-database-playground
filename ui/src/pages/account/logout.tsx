import { useEffect, useState } from "preact/hooks";
import { useNavigate } from "react-router-dom";
import * as authService from "../../services/auth";

export function LogoutPage() {
  const navigate = useNavigate();
  const [error, setError] = useState("");

  useEffect(() => {
    void authService.signOut().then(
      () => navigate("/"),
      (failure: unknown) => {
        setError(
          failure instanceof Error ? failure.message : "Sign out failed.",
        );
      },
    );
  }, [navigate]);

  return error ? (
    <p class="alert alert-danger" role="alert">
      {error}
    </p>
  ) : (
    <p role="status">Signing out...</p>
  );
}
