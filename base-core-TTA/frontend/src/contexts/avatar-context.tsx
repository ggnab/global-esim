"use client";

import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { useSession } from "./session-context";

const STORAGE_PREFIX = "airlink:avatar:";

export type AvatarValue = {
  avatarUrl: string | null;
  setAvatar: (dataUrl: string) => void;
  clearAvatar: () => void;
};

const AvatarContext = createContext<AvatarValue | null>(null);

/**
 * Ảnh đại diện chỉ lưu ở trình duyệt theo id user. Trường `avatar` thật ở
 * backend giới hạn 500 ký tự (xem user.validation.js) nên không chứa nổi một
 * ảnh thật — vì vậy giữ ở đây thay vì gọi userApi.updateMe.
 */
export function AvatarProvider({ children }: { children: ReactNode }) {
  const session = useSession();
  const userId = session.user?.id ?? null;
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);

  useEffect(() => {
    setAvatarUrl(userId ? window.localStorage.getItem(STORAGE_PREFIX + userId) : null);
  }, [userId]);

  const value = useMemo<AvatarValue>(
    () => ({
      avatarUrl,
      setAvatar: (dataUrl: string) => {
        if (!userId) return;
        window.localStorage.setItem(STORAGE_PREFIX + userId, dataUrl);
        setAvatarUrl(dataUrl);
      },
      clearAvatar: () => {
        if (!userId) return;
        window.localStorage.removeItem(STORAGE_PREFIX + userId);
        setAvatarUrl(null);
      },
    }),
    [avatarUrl, userId],
  );

  return <AvatarContext.Provider value={value}>{children}</AvatarContext.Provider>;
}

export function useAvatar() {
  const value = useContext(AvatarContext);
  if (!value) throw new Error("useAvatar must be used inside AvatarProvider");
  return value;
}
