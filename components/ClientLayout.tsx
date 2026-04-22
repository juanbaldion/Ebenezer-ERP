"use client";

import { usePathname } from "next/navigation";
import Sidebar from "./Sidebar";

export default function ClientLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  
  // Detectamos si la ruta actual es el login
  const isLoginPage = pathname === "/login";

  // Si estamos en el Login, devolvemos la pantalla limpia, sin menús ni márgenes
  if (isLoginPage) {
    return (
      <main className="w-full min-h-screen bg-gray-50">
        {children}
      </main>
    );
  }

  // Si estamos en cualquier otra página, devolvemos el diseño normal del CRM
  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <main className="flex-1 w-full p-4 md:p-8 pt-20 md:pt-8 transition-all duration-300">
        {children}
      </main>
    </div>
  );
}