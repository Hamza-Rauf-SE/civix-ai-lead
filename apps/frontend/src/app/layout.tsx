import "./globals.css";
import type { Metadata } from "next";
import { Providers } from "@/redux/provider";
import { jakartaSans } from "@/utils/constants";
import ThemeRegistry from "@/styles/ThemeRegistry";
import PrimaryLayout from "@/components/PrimaryLayout";
import { AppRouterCacheProvider } from "@mui/material-nextjs/v13-appRouter";

export const metadata: Metadata = {
  title: "Civix",
  description: "",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <meta
          name="robots"
          content="noindex, nofollow"
        />
      </head>
      <body className={jakartaSans.className}>
        <AppRouterCacheProvider>
          <ThemeRegistry>
            <Providers>
              <PrimaryLayout>{children}</PrimaryLayout>
            </Providers>
          </ThemeRegistry>
        </AppRouterCacheProvider>
      </body>
    </html>
  );
}
