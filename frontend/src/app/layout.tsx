import type { Metadata } from "next";
import "./globals.css";
import { Toaster } from "react-hot-toast";

export const metadata: Metadata = {
  title: "InterviewIQ — AI-Powered Mock Interview Coach",
  description: "Practice interviews with AI. Get real-time feedback on your answers, body language, and confidence.",
  keywords: "mock interview, AI interview coach, interview practice, job interview prep",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </head>
      <body className="noise-overlay">
        {children}
        <Toaster
          position="bottom-right"
          toastOptions={{
            style: {
              background: '#1a1a28',
              color: '#e8e8f0',
              border: '1px solid #252535',
              fontFamily: 'Space Grotesk, sans-serif',
            },
          }}
        />
      </body>
    </html>
  );
}
