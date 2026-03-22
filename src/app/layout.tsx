import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "EmployeesAI - מערכת גיוס חכמה",
  description: "מערכת AI לניהול גיוס עובדים מקצה לקצה",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
