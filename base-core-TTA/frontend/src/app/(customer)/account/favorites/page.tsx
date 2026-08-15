"use client";

import { useState } from "react";
import { Heart, Trash2 } from "lucide-react";
import { useSession } from "@/contexts/session-context";
import { userApi } from "@/apis/user.api";
import { Button, Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui";

export default function FavoritesPage() {
  const session = useSession();
  const user = session.user!;
  const [error, setError] = useState("");

  const removeFavorite = async (productId: string) => {
    setError("");
    try {
      await userApi.deleteFavorite(productId);
      session.reload();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Không thể xoá mục yêu thích.");
    }
  };

  return (
    <>
      <div className="mb-6">
        <h1 className="text-[28px] font-extrabold text-ink">Yêu thích</h1>
        <p className="mt-1.5 text-sm text-slate-ink">Gói eSIM bạn đã lưu để xem sau.</p>
      </div>

      {error && (
        <div role="alert" className="mb-4 rounded-[12px] border border-[#fbd5dc] bg-[#feecef] px-3.5 py-3 text-[13px] text-[#9f1239]">
          {error}
        </div>
      )}

      <Card>
        <CardHeader>
          <div>
            <CardTitle>Gói đã lưu</CardTitle>
            <CardDescription>{user.favoriteProductIds.length} gói eSIM trong danh sách yêu thích.</CardDescription>
          </div>
        </CardHeader>
        <CardContent>
          {user.favoriteProductIds.length === 0 ? (
            <div className="flex flex-col items-center gap-2 py-8 text-center">
              <Heart className="h-6 w-6 text-slate-mute" aria-hidden="true" />
              <p className="text-[13px] text-slate-mute">Bạn chưa lưu gói eSIM nào.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {user.favoriteProductIds.map((productId) => (
                <div
                  key={productId}
                  className="flex items-center justify-between gap-3 rounded-lg border border-line bg-surface p-4 shadow-e1"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-[11px] bg-[#feecef] text-[#be123c]">
                      <Heart className="h-4 w-4 fill-current" aria-hidden="true" />
                    </span>
                    <strong className="truncate text-[13.5px] font-semibold text-ink">{productId}</strong>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => removeFavorite(productId)}
                    aria-label="Xoá yêu thích"
                    className="shrink-0 text-[#be123c] hover:bg-[#feecef] hover:text-[#9f1239]"
                  >
                    <Trash2 size={16} aria-hidden="true" />
                  </Button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </>
  );
}
