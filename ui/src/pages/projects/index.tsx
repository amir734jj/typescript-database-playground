import { useCallback, useEffect, useState } from "preact/hooks";
import type { ProjectResponse } from "../../api/generated";
import { RequestStatus } from "../../components";
import { useRequest } from "../../hooks/use-request";
import * as projectService from "../../services/projects";
import { useAuthStore } from "../../state/auth";
import { Projects } from "./components/projects";

export function ProjectsPage() {
  const [projects, setProjects] = useState<ProjectResponse[]>([]);
  const [offset, setOffset] = useState(0);
  const request = useRequest();
  const { runRequest } = request;
  const userId = useAuthStore((state) => state.session?.user?.id);
  const loadProjects = useCallback(
    (skip: number) =>
      runRequest(async (signal) => {
        const projects = await projectService.fetchProjects(skip, signal);
        setProjects(projects);
        setOffset(skip);
      }),
    [runRequest],
  );

  useEffect(() => {
    void loadProjects(0);
  }, [loadProjects]);

  return (
    <section aria-label="Projects">
      <RequestStatus {...request} />
      <fieldset disabled={request.busy} class="border-0 p-0 m-0">
        <legend class="visually-hidden">Project actions</legend>
        <Projects
          projects={projects}
          userId={userId}
          offset={offset}
          pageSize={projectService.pageSize}
          onReload={() => void loadProjects(offset)}
          onPage={(skip) => void loadProjects(skip)}
          onDelete={(project) => {
            if (
              window.confirm(`Delete "${project.name}"? This cannot be undone.`)
            ) {
              void runRequest(async (signal) => {
                await projectService.deleteProject(project, signal);
                const skip =
                  projects.length === 1
                    ? Math.max(0, offset - projectService.pageSize)
                    : offset;
                const remaining = await projectService.fetchProjects(
                  skip,
                  signal,
                );
                setProjects(remaining);
                setOffset(skip);
              }, "Project deleted.");
            }
          }}
        />
      </fieldset>
    </section>
  );
}
