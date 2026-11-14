import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Link } from "react-router-dom";
import type {
  CreateProjectRequest,
  ProjectResponse,
} from "../../../api/generated";
import { FormField } from "../../../components";
import { projectSchema } from "../../../validation";

export function ProjectForm({
  project,
  onSave,
}: {
  project: ProjectResponse | null;
  onSave: (data: CreateProjectRequest) => void;
}) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(projectSchema),
    defaultValues: {
      name: project?.name ?? "",
      description: project?.description ?? "",
    },
  });

  return (
    <form noValidate onSubmit={handleSubmit(onSave)}>
      <FormField
        id="project-name"
        label="Project name"
        registration={register("name")}
        error={errors.name?.message}
        required
      />
      <FormField
        as="textarea"
        id="project-description"
        label="Description"
        registration={register("description")}
        error={errors.description?.message}
        rows={3}
      />
      <div class="d-flex gap-2">
        <button type="submit" class="btn btn-primary">
          {project ? "Save project" : "Create project"}
        </button>
        <Link to="/projects" className="btn btn-outline-secondary">
          Cancel
        </Link>
      </div>
    </form>
  );
}
