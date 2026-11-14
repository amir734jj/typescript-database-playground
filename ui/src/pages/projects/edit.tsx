import { useLayoutEffect, useRef, useState } from "preact/hooks";
import {Link, useNavigate, useParams} from "react-router-dom";
import type { ProjectResponse } from "../../api/generated";
import { RequestStatus } from "../../components";
import { SignInRequired } from "../../components";
import { useRequest } from "../../hooks/use-request";
import * as projectService from "../../services/projects";
import { useAuthStore } from "../../state/auth";
import { ProjectForm } from "./components/project-form";

export function ProjectEditorPage() {
  const navigate = useNavigate();
  let { id } = useParams();
  const editorRequest = useRef<AbortController | null>(null);
  const userId = useAuthStore((state) => state.session?.user?.id);
  const [editing, setEditing] = useState<ProjectResponse | null>(null);
  const request = useRequest();
  const { error, runRequest } = request;

  useLayoutEffect(() => {
    const controller = new AbortController();
    editorRequest.current = controller;
    setEditing(null);
    if (id && userId) {
      void runRequest(async () => {
        const project = await projectService.getProject(id, controller.signal);
        setEditing(project);
      });
    }
    return () => {
      controller.abort();
    };
  }, [id, userId, runRequest]);

  if (!userId) return <SignInRequired />;

  return (
    <section class="card" aria-label={id ? "Edit project" : "New project"}>
      <div class="card-body">
        <h2 class="h5 card-title">{id ? "Edit project" : "New project"}</h2>
        <RequestStatus {...request} />
        <fieldset disabled={request.busy} class="border-0 p-0 m-0">
          <legend class="visually-hidden">Project editor</legend>
          {id && editing?.id !== id ? (
            <>
              <p>
                {error ? "Project could not be loaded." : "Loading project..."}
              </p>
              <Link to="/projects">Back to projects</Link>
            </>
          ) : (
            <ProjectForm
              key={id ?? "new"}
              project={id ? editing : null}
              onSave={async (data) => {
                const controller = editorRequest.current;
                const saved = await runRequest(async () => {
                  if (!controller)
                    throw new Error("Project editor is not ready.");
                  await projectService.saveProject(data, id, controller.signal);
                }, "Project saved.");
                if (saved && controller && !controller.signal.aborted) {
                  navigate("/projects");
                }
              }}
            />
          )}
        </fieldset>
      </div>
    </section>
  );
}
