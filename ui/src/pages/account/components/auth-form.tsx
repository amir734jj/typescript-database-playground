import { Link } from "react-router-dom";
import type { LoginRequest, RegisterRequest } from "../../../api/generated";
import { LoginForm } from "./login-form";
import { RegisterForm } from "./register-form";

export function AuthForm({
  registering,
  onLogin,
  onRegister,
}: {
  registering: boolean;
  onLogin: (data: LoginRequest) => void;
  onRegister: (data: RegisterRequest) => void;
}) {
  return (
    <section class="card">
      <div class="card-body">
        <h2 class="h5 card-title">
          {registering ? "Create an account" : "Sign in"}
        </h2>
        <p class="text-body-secondary small">
          Browse projects publicly. Sign in to manage your own.
        </p>
        <p>
          {registering ? (
            <Link to="/account/login">Already have an account? Sign in</Link>
          ) : (
            <Link to="/account/register">Create an account</Link>
          )}
        </p>
        {registering ? (
          <RegisterForm onSubmit={onRegister} />
        ) : (
          <LoginForm onSubmit={onLogin} />
        )}
      </div>
    </section>
  );
}
