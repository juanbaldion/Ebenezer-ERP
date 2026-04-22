import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
// 1. Importamos nuestro nuevo envoltorio inteligente
import ClientLayout from "../components/ClientLayout"; 

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "CRM Ebenezer Salud Mental",
  description: "Plataforma integral de gestión",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <body className={`${inter.className} bg-gray-50`}>
        {/* 2. Envolvemos la app con el interruptor */}
        <ClientLayout>
          {children}
        </ClientLayout>
      </body>
    </html>
  );
}