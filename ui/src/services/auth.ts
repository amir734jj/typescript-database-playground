import { DateTime } from "luxon";
import {
  authControllerLogin,
  authControllerLogout,
  authControllerRefresh,
  authControllerRegister,
  usersControllerDelete,
  usersControllerMe,
  usersControllerUpdate,
} from "../api/generated.ts";
import type {
  LoginRequest,
  RegisterRequest,
  UpdateUserRequest,
} from "../api/generated.ts";
import { readStoredToken, useAuthStore } from "../state/auth.ts";

let refreshInFlight: Promise<void> | undefined;
let endingSession = false;

async function login(credentials: LoginRequest, signal?: AbortSignal) {
  const token = await authControllerLogin(credentials, { signal });
  const user = await usersControllerMe({
    headers: { Authorization: `Bearer ${token.accessToken}` },
    signal,
  });
  signal?.throwIfAborted();
  useAuthStore.getState().setSession({ token, user });
}

export async function initializeSession(signal?: AbortSignal) {
  const token = readStoredToken();
  const { setSession } = useAuthStore.getState();
  if (token) {
    if (DateTime.fromISO(token.expiresAt) <= DateTime.now()) {
      setSession(null);
      throw new Error("Your session expired. Please sign in again.");
    }
    const user = await usersControllerMe({
      headers: { Authorization: `Bearer ${token.accessToken}` },
      signal,
    });
    signal?.throwIfAborted();
    setSession({ token, user });
  }
}

export function signIn(credentials: LoginRequest, signal?: AbortSignal) {
  return login(credentials, signal);
}

export async function register(data: RegisterRequest, signal?: AbortSignal) {
  await authControllerRegister(data, { signal });
}

export async function saveProfile(
  data: UpdateUserRequest,
  signal?: AbortSignal,
) {
  await usersControllerUpdate(data, { signal });
  // PATCH does not hydrate role associations.
  const user = await usersControllerMe({ signal });
  signal?.throwIfAborted();
  const { session, setSession } = useAuthStore.getState();
  if (!session) throw new Error("Your session ended. Please sign in again.");
  setSession({ ...session, user });
}

export async function refreshSession(signal?: AbortSignal) {
  signal?.throwIfAborted();
  if (endingSession) throw new Error("Your session is ending.");
  if (refreshInFlight) {
    await refreshInFlight;
    signal?.throwIfAborted();
    return;
  }

  const { session } = useAuthStore.getState();
  if (!session?.user)
    throw new Error("Your session ended. Please sign in again.");

  const refresh = (async () => {
    const token = await authControllerRefresh({
      headers: { Authorization: `Bearer ${session.token.accessToken}` },
    });
    const current = useAuthStore.getState().session;
    if (current?.token.accessToken !== session.token.accessToken) {
      throw new Error("Your session changed. Please try again.");
    }
    useAuthStore.getState().setSession({ ...current, token });
  })();
  refreshInFlight = refresh;
  try {
    await refresh;
  } finally {
    if (refreshInFlight === refresh) refreshInFlight = undefined;
  }
  signal?.throwIfAborted();
}

export async function signOut(signal?: AbortSignal) {
  if (endingSession) throw new Error("Your session is already ending.");
  endingSession = true;
  try {
    if (refreshInFlight) await refreshInFlight;
    signal?.throwIfAborted();
    if (!useAuthStore.getState().session?.user) {
      throw new Error("You must be signed in to sign out.");
    }
    await authControllerLogout({ signal });
    signal?.throwIfAborted();
    useAuthStore.getState().setSession(null);
  } finally {
    endingSession = false;
  }
}

export async function deleteAccount(signal?: AbortSignal) {
  if (endingSession) throw new Error("Your session is already ending.");
  endingSession = true;
  try {
    if (refreshInFlight) await refreshInFlight;
    signal?.throwIfAborted();
    await usersControllerDelete({ signal });
    signal?.throwIfAborted();
    useAuthStore.getState().setSession(null);
  } finally {
    endingSession = false;
  }
}
