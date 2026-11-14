import { Link } from "react-router-dom";

export function SignInRequired() {
  return (
    <section class="alert alert-info">
      <h2 class="h5">Sign in required</h2>
      <p class="mb-0">
        <Link to="/account/login" className="alert-link">
          Sign in
        </Link>{" "}
        or{" "}
        <Link to="/account/register" className="alert-link">
          register
        </Link>{" "}
        to access this page.
      </p>
    </section>
  );
}
