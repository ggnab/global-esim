const ACCESS_KEY = "airlink:access-token";
const REFRESH_KEY = "airlink:refresh-token";

const storage = () => (typeof window === "undefined" ? undefined : window.localStorage);

export const tokenStore = {
  getAccessToken: () => storage()?.getItem(ACCESS_KEY) ?? null,
  setAccessToken: (token: string) => storage()?.setItem(ACCESS_KEY, token),
  getRefreshToken: () => storage()?.getItem(REFRESH_KEY) ?? null,
  setRefreshToken: (token: string) => storage()?.setItem(REFRESH_KEY, token),
  clear: () => {
    storage()?.removeItem(ACCESS_KEY);
    storage()?.removeItem(REFRESH_KEY);
  },
};

export type TokenStore = typeof tokenStore;
