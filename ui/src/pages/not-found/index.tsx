import { Link } from "react-router-dom";

export function NotFoundPage() {
  return (
    <section class="alert alert-warning">
      <h2 class="h5">Page not found</h2>
      <p class="mb-0">
        <Link to="/projects" className="alert-link">
          Return to projects
        </Link>
        .
      </p>
    </section>
  );
}
