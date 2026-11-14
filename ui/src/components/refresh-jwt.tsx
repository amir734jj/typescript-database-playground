import once from "lodash/once.js";
import { DateTime } from "luxon";
import { useEffect, useMemo, useState } from "preact/hooks";
import { useRequest } from "../hooks/use-request";
import { refreshSession } from "../services/auth";
import { useAuthStore } from "../state/auth";
import { RequestStatus } from "./request-status";

const refreshBeforeExpiryMs = 60_000;
const retryIntervalMs = 15_000;

export function RefreshJwt() {
  const token = useAuthStore((state) => state.session?.token);
  const refreshOnLoad = useMemo(
    () => once((refresh: () => void) => refresh()),
    [],
  );
  const [expired, setExpired] = useState(false);
  const { error, runRequest, clearError } = useRequest();

  useEffect(() => {
    if (!token) {
      refreshOnLoad(() => {});
      return;
    }
    setExpired(false);
    clearError();
    const expiresAt = DateTime.fromISO(token.expiresAt);
    let active = true;
    let timer: ReturnType<typeof setTimeout>;

    const refresh = async () => {
      const current = useAuthStore.getState().session?.token;
      if (!active || current?.accessToken !== token.accessToken) return;
      if (DateTime.now() >= expiresAt) {
        useAuthStore.getState().setSession(null);
        setExpired(true);
        return;
      }

      const succeeded = await runRequest(refreshSession);
      if (
        active &&
        !succeeded &&
        useAuthStore.getState().session?.token.accessToken === token.accessToken
      ) {
        timer = setTimeout(
          refresh,
          Math.min(retryIntervalMs, expiresAt.diffNow().as("milliseconds")),
        );
      }
    };

    timer = setTimeout(
      refresh,
      Math.max(
        0,
        expiresAt.diffNow().as("milliseconds") - refreshBeforeExpiryMs,
      ),
    );
    refreshOnLoad(() => {
      clearTimeout(timer);
      void refresh();
    });
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [
    token?.accessToken,
    token?.expiresAt,
    runRequest,
    clearError,
    refreshOnLoad,
  ]);

  return (
    <RequestStatus
      busy={false}
      error={expired ? "Your session expired. Please sign in again." : error}
      notice=""
    />
  );
}
