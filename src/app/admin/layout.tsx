import "./staff.css";
import type { Metadata } from "next";
export const metadata: Metadata = {
  title: "Portal Pustakawan",
  robots: { index: false, follow: false },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return <div className="staff">{children}</div>;
}
