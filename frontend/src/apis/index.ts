import { createApiClient } from "./client";
import { tokenStore } from "./token-store";

// Plain client, only used to call /auth/refresh from inside the main
// client's own refresh handler (avoids a circular reference).
const refreshClient = createApiClient({ tokenStore });
const refresh = async () => {
  const refreshToken = tokenStore.getRefreshToken();
  if (!refreshToken) throw new Error("No refresh token");
  const session = await refreshClient.post<{ accessToken: string; refreshToken: string }>("/api/v1/auth/refresh", {
    refreshToken,
  });
  tokenStore.setAccessToken(session.accessToken);
  tokenStore.setRefreshToken(session.refreshToken);
  return session;
};

export const api = createApiClient({
  tokenStore,
  refreshAccessToken: refresh,
  onUnauthorized: () => {
    if (typeof window !== "undefined") window.location.href = "/login";
  },
});

// Registering a new account (customer self-serve, or an admin creating
// another admin) must never touch the CURRENT user's session tokens — this
// client has no token store, so login/register responses are never persisted.
export const accountCreationApi = createApiClient();

export { tokenStore };
export { ApiError } from "./client";
