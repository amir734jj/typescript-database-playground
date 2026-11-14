import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import type { UpdateUserRequest, UserResponse } from "../../../api/generated";
import { profileSchema } from "../../../validation";
import { FormField } from "../../../components";

export function ProfileForm({
  user,
  onSave,
}: {
  user: UserResponse;
  onSave: (data: UpdateUserRequest) => void;
}) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: user.name,
      age: user.age == null ? "" : String(user.age),
      email: user.email,
    },
  });

  return (
    <form noValidate onSubmit={handleSubmit(onSave)}>
      <FormField
        id="profile-name"
        label="Name"
        registration={register("name")}
        error={errors.name?.message}
        autoComplete="name"
        required
      />
      <FormField
        id="profile-age"
        label="Age (optional)"
        registration={register("age")}
        error={errors.age?.message}
        type="number"
        min={0}
        max={130}
        step={1}
      />
      <FormField
        id="profile-email"
        label="Email"
        registration={register("email")}
        error={errors.email?.message}
        type="email"
        autoComplete="email"
        required
      />
      <button type="submit" class="btn btn-primary">
        Save profile
      </button>
    </form>
  );
}
