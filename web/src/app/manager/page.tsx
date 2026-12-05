import type { Metadata } from "next";
import ManagerClient from "./ManagerClient";

export const metadata: Metadata = {
  title: "Painel Administrativo",
  robots: {
    index: false,
    follow: false,
    googleBot: {
      index: false,
      follow: false,
    },
  },
};

export default function ManagerPage() {
  return <ManagerClient />;
}
