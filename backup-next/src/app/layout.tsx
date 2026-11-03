import type { Metadata } from "next";
import { Space_Mono, Archivo } from "next/font/google";
import "./globals.css";

const spaceMono = Space_Mono({
  weight: ["400", "700"],
  variable: "--font-mono",
  subsets: ["latin"],
});

const archivo = Archivo({
  weight: ["900"],
  variable: "--font-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "John Paul Nyunja - Full Stack Engineer | GoLang Developer",
  description: "Innovative GoLang Developer specializing in scalable web and SaaS solutions. Expert in microservices, REST APIs, and cloud deployment. Building high-performance infrastructure for the next industrial age.",
  keywords: "GoLang Developer, Full Stack Engineer, Microservices, REST API, Next.js, PostgreSQL, Docker, Kubernetes, SaaS Development, Kenya Developer",
  authors: [{ name: "John Paul Nyunja" }],
  icons: {
    icon: "/favicon.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${spaceMono.variable} ${archivo.variable}`}>
      <body>{children}</body>
    </html>
  );
}
