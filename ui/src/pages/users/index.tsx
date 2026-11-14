import { useCallback, useEffect, useState } from "preact/hooks";
import type { UserResponse } from "../../api/generated";
import { RequestStatus } from "../../components";
import { SignInRequired } from "../../components";
import { useRequest } from "../../hooks/use-request";
import * as userService from "../../services/users";
import { selectIsAdmin, useAuthStore } from "../../state/auth";

export function UsersPage() {
  const [users, setUsers] = useState<UserResponse[] | null>(null);
  const request = useRequest();
  const { runRequest } = request;
  const user = useAuthStore((state) => state.session?.user);
  const isAdmin = useAuthStore(selectIsAdmin);

  const loadUsers = useCallback(
    () =>
      runRequest(async (signal) => {
        setUsers(await userService.loadUsers(signal));
      }),
    [runRequest],
  );

  useEffect(() => {
    if (isAdmin) void loadUsers();
  }, [isAdmin, loadUsers]);

  if (!user) return <SignInRequired />;
  if (!isAdmin) {
    return (
      <section class="alert alert-warning" role="alert">
        Administrator access required.
      </section>
    );
  }

  return (
    <section class="card" aria-label="User management">
      <div class="card-body">
        <RequestStatus {...request} />
        <fieldset disabled={request.busy} class="border-0 p-0 m-0">
          <legend class="visually-hidden">User management actions</legend>
          <div class="d-flex justify-content-between align-items-center gap-2 mb-3">
            <h2 class="h5 mb-0">User management</h2>
            <button
              type="button"
              class="btn btn-outline-primary btn-sm"
              onClick={() => void loadUsers()}
            >
              Reload users
            </button>
          </div>
          {users === null ? (
            <p class="text-body-secondary mb-0">
              Reload users to manage their roles.
            </p>
          ) : (
            <div class="table-responsive">
              <table class="table table-striped align-middle mb-0">
                <caption>
                  Registered users. The last administrator cannot be demoted or
                  deleted.
                </caption>
                <thead>
                  <tr>
                    <th scope="col">Name</th>
                    <th scope="col">Email</th>
                    <th scope="col">Roles</th>
                    <th scope="col">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((user) => (
                    <tr key={user.id}>
                      <td class="text-break">{user.name}</td>
                      <td class="text-break">{user.email}</td>
                      <td>{user.roles.join(", ")}</td>
                      <td>
                        <button
                          type="button"
                          class="btn btn-outline-secondary btn-sm"
                          aria-label={`Change role for ${user.email}`}
                          onClick={() =>
                            void runRequest(async (signal) => {
                              const updated = await userService.changeRole(
                                user.id,
                                user.roles.includes("admin")
                                  ? "basic"
                                  : "admin",
                                signal,
                              );
                              setUsers(
                                (users) =>
                                  users?.map((user) =>
                                    user.id === updated.id ? updated : user,
                                  ) ?? null,
                              );
                            }, "Role updated.")
                          }
                        >
                          Make{" "}
                          {user.roles.includes("admin") ? "basic" : "admin"}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </fieldset>
      </div>
    </section>
  );
}
