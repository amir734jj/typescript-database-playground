import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import type { RegisterRequest } from "../../../api/generated";
import { registerSchema } from "../../../validation";
import { FormField } from "../../../components";

export function RegisterForm({
  onSubmit,
}: {
  onSubmit: (data: RegisterRequest) => void;
}) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: "", email: "", password: "", confirmPassword: "" },
  });

  return (
    <form noValidate onSubmit={handleSubmit(onSubmit)}>
      <FormField
        id="auth-name"
        label="Name"
        registration={register("name")}
        error={errors.name?.message}
        autoComplete="name"
        required
      />
      <FormField
        id="auth-email"
        label="Email"
        registration={register("email")}
        error={errors.email?.message}
        type="email"
        autoComplete="email"
        required
      />
      <FormField
        id="auth-password"
        label="Password"
        registration={register("password")}
        error={errors.password?.message}
        type="password"
        autoComplete="new-password"
        help="Use at least 10 characters and no more than 72 UTF-8 bytes."
        required
      />
      <FormField
        id="auth-confirm-password"
        label="Confirm password"
        registration={register("confirmPassword")}
        error={errors.confirmPassword?.message}
        type="password"
        autoComplete="new-password"
        required
      />
      <button type="submit" class="btn btn-primary">
        Create account
      </button>
    </form>
  );
}
