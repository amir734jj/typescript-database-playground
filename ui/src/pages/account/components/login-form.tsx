import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import type { LoginRequest } from "../../../api/generated";
import { loginSchema } from "../../../validation";
import { FormField } from "../../../components";

export function LoginForm({
  onSubmit,
}: {
  onSubmit: (data: LoginRequest) => void;
}) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  return (
    <form noValidate onSubmit={handleSubmit(onSubmit)}>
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
        autoComplete="current-password"
        help="Use at least 10 characters and no more than 72 UTF-8 bytes."
        required
      />
      <button type="submit" class="btn btn-primary">
        Sign in
      </button>
    </form>
  );
}
