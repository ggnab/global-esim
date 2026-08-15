import type { Metadata } from "next";
import "../styles/globals.css";
import { SessionProvider } from "@/contexts/session-context";
import { CartProvider } from "@/contexts/cart-context";
import { CartDrawer } from "@/components/features/cart-drawer";

export const metadata: Metadata = { title: "AirLink eSIM", description: "Mua và quản lý eSIM du lịch" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="vi">
      <head>
        {/* Inter nạp qua CDN thay vì next/font để `next build` không cần
            mạng — trong Docker build offline font sẽ fallback sang
            system-ui theo --font-app khai báo ở globals.css. */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400..800&display=swap"
        />
      </head>
      <body>
        <SessionProvider>
          <CartProvider>
            {children}
            <CartDrawer />
          </CartProvider>
        </SessionProvider>
      </body>
    </html>
  );
}
