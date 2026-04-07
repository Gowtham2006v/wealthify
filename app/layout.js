import { Inter } from "next/font/google";
import "./globals.css";
import Header from "@/components/header";
import { ClerkProvider } from "@clerk/nextjs";
import { Toaster } from "sonner";
import { ThemeProvider } from "@/components/theme-provider";
import { ServiceWorkerRegistration } from "@/components/sw-register";

const inter = Inter({ subsets: ["latin"] });

export const metadata = {
  title: "Wealthify",
  description: "One stop Finance Platform — AI-powered financial management",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Wealthify",
  },
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0f172a" },
  ],
};

export default function RootLayout({ children }) {
  return (
    <ClerkProvider>
      <html lang="en" suppressHydrationWarning>
        <head>
          <link rel="icon" href="/logo-sm.png" sizes="any" />
          <link rel="apple-touch-icon" href="/icons/icon-192.png" />
          <meta name="apple-mobile-web-app-capable" content="yes" />
        </head>
        <body className={`${inter.className}`}>
          <ThemeProvider
            attribute="class"
            defaultTheme="light"
            enableSystem
            disableTransitionOnChange={false}
          >
            <Header />
            <main className="min-h-screen">{children}</main>
            <Toaster richColors />
            <ServiceWorkerRegistration />

            <footer className="bg-white dark:bg-gray-900 py-10 border-t dark:border-gray-800 transition-colors duration-300">
              <div className="container mx-auto px-4">
                <div className="flex flex-col md:flex-row justify-between items-center gap-4">
                  <div className="text-lg font-bold tracking-tighter text-blue-600 dark:text-blue-400">
                    WEALTHIFY
                  </div>
                  <div className="flex gap-6 text-sm text-gray-500 dark:text-gray-400">
                    <span className="hover:text-gray-700 dark:hover:text-gray-300 cursor-pointer transition-colors">Privacy Policy</span>
                    <span className="hover:text-gray-700 dark:hover:text-gray-300 cursor-pointer transition-colors">Terms of Service</span>
                    <span className="hover:text-gray-700 dark:hover:text-gray-300 cursor-pointer transition-colors">Contact Support</span>
                  </div>
                  <div className="text-sm text-gray-400 dark:text-gray-500">
                    © 2026 Wealthify Inc.
                  </div>
                </div>
              </div>
            </footer>
          </ThemeProvider>
        </body>
      </html>
    </ClerkProvider>
  );
}