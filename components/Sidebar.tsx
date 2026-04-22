"use client";

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image'; // 1. IMPORTANTE: Importamos el componente Image de Next.js
import { usePathname, useRouter } from 'next/navigation';
import { supabase } from "../lib/supabase";
import { LayoutDashboard, Users, CalendarDays, BarChart3, Settings, LogOut, Menu, X, ChevronLeft, ChevronRight, LoaderCircle, CheckCircle2 } from 'lucide-react';

const menuItems = [
  { name: 'Dashboard', icon: LayoutDashboard, href: '/' }, 
  { name: 'Pacientes', icon: Users, href: '/pacientes' },
  { name: 'Calendario', icon: CalendarDays, href: '/calendario' },
  { name: 'Indicadores', icon: BarChart3, href: '/indicadores' },
  { name: 'Configuración', icon: Settings, href: '/configuracion' },
];

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [isCollapsed, setIsCollapsed] = useState(false); 
  const [isMobileOpen, setIsMobileOpen] = useState(false); 
  
  const [user, setUser] = useState<any>(null);
  const [loadingUser, setLoadingUser] = useState(true);

  const closeMobileMenu = () => {
    setIsMobileOpen(false);
  };

  useEffect(() => {
    const fetchUser = async () => {
      setLoadingUser(true);
      const { data } = await supabase.auth.getSession();
      if (data?.session) {
        setUser(data.session.user);
      } else {
        router.push("/login");
      }
      setLoadingUser(false);
    };
    fetchUser();
  }, [router]);

  const handleLogOut = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) {
      console.error("Error signing out:", error);
    } else {
      router.push("/login"); 
    }
  };

  return (
    <>
      {/* 🧠🌸 CABECERA INTEGRADA PARA MÓVIL 🧠🌸 */}
      <header className="md:hidden fixed top-0 left-0 right-0 h-16 bg-white border-b border-violet-100 z-40 flex items-center justify-between px-4">
        <div className="flex items-center gap-2">
          <button 
            onClick={() => setIsMobileOpen(true)}
            className="p-1.5 bg-violet-50 text-ebenezer-purple rounded-lg hover:bg-violet-100 transition-colors"
          >
            <Menu className="w-6 h-6" />
          </button>
          
          <div className="flex items-center gap-1.5 ml-1">
            <div className="w-7 h-7 bg-ebenezer-purple rounded-full flex items-center justify-center text-white text-sm font-bold shadow-sm">
              E
            </div>
            <h1 className="text-lg font-extrabold text-ebenezer-purple">
              Ebenezer
            </h1>
          </div>
        </div>

        {/* Foto de Perfil Móvil (Arreglada) */}
        {loadingUser ? (
          <div className="w-8 h-8 flex items-center justify-center">
            <LoaderCircle className="w-5 h-5 animate-spin text-ebenezer-purple/50" />
          </div>
        ) : user?.user_metadata?.avatar_url || user?.user_metadata?.picture ? (
          <Image // Usamos Image
            src={user.user_metadata.avatar_url || user.user_metadata.picture} 
            alt="User avatar mobile" 
            width={32} // Ancho y alto obligatorios para Image
            height={32}
            className="w-8 h-8 rounded-full shadow-sm object-cover"
          />
        ) : (
          <div className="w-8 h-8 bg-gradient-to-r from-ebenezer-accent-pink to-ebenezer-accent-purple rounded-full flex items-center justify-center text-white font-bold text-xs shadow-sm">
            {user?.user_metadata?.full_name?.charAt(0) || user?.email?.charAt(0) || "U"}
          </div>
        )}
      </header>

      {/* Fondo oscuro desenfocado (Overlay) */}
      {isMobileOpen && (
        <div 
          className="md:hidden fixed inset-0 bg-ebenezer-purple/30 backdrop-blur-sm z-40 transition-opacity duration-300" 
          onClick={closeMobileMenu}
        />
      )}

      {/* La Barra Lateral Deslizable (Sidebar) */}
      <aside className={`
        fixed top-0 left-0 z-50 h-screen bg-ebenezer-pastel border-r border-violet-100 flex flex-col justify-between transition-all duration-300 ease-in-out
        ${isMobileOpen ? 'translate-x-0' : '-translate-x-full'}
        md:sticky md:translate-x-0 
        ${isCollapsed ? 'md:w-20' : 'md:w-64'} 
        w-[85vw] 
      `}>
        
        {/* Botón flotante para colapsar en PC */}
        <button 
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="hidden md:flex absolute -right-3 top-10 bg-white border border-violet-100 rounded-full p-1.5 text-ebenezer-purple shadow-sm hover:bg-violet-50 transition-colors z-50"
        >
          {isCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </button>

        <div>
          {/* Cabecera de la Sidebar en PC */}
          <div className={`flex items-center mb-8 p-4 ${isCollapsed ? 'justify-center' : 'justify-between'}`}>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 min-w-[40px] bg-ebenezer-purple rounded-full flex items-center justify-center text-white font-bold shadow-md">
                E
              </div>
              {!isCollapsed && (
                <h1 className="text-xl font-extrabold text-ebenezer-purple whitespace-nowrap">
                  Ebenezer
                </h1>
              )}
            </div>

            {/* Botón X para cerrar en móvil */}
            <button onClick={closeMobileMenu} className="md:hidden text-gray-500 hover:text-ebenezer-purple">
              <X className="w-6 h-6" />
            </button>
          </div>

          {/* Menú de Navegación Inteligente */}
          <nav className="space-y-3 px-3">
            {menuItems.map((item) => {
              const isActive = item.href === '/' ? pathname === '/' : pathname.startsWith(item.href);

              return (
                <Link
                  key={item.name}
                  href={item.href}
                  onClick={closeMobileMenu} 
                  className={`flex items-center p-3 rounded-2xl transition-all duration-200 
                    ${isCollapsed ? 'md:justify-center' : 'gap-4'}
                    ${isActive 
                      ? 'bg-white shadow-sm font-semibold border border-violet-100 text-ebenezer-purple' 
                      : 'text-gray-500 hover:bg-white hover:shadow-sm hover:text-ebenezer-purple'}`}
                  title={isCollapsed ? item.name : ""}
                >
                  <item.icon className={`w-5 h-5 min-w-[20px] ${isActive ? 'text-ebenezer-accent-purple' : ''}`} />
                  {(!isCollapsed || isMobileOpen) && <span className="whitespace-nowrap">{item.name}</span>}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Sección inferior del Perfil y Cerrar Sesión (Log Out) */}
        <div className="border-t border-violet-200 pt-4 pb-6 space-y-4 px-3 relative z-30 bg-ebenezer-pastel md:bg-transparent">
          
          {/* BOTÓN DE LOG OUT */}
          <button 
            onClick={handleLogOut}
            className={`flex items-center p-3 rounded-2xl transition-all duration-200 text-gray-500 hover:bg-white hover:shadow-sm hover:text-red-500 w-full
              ${isCollapsed ? 'md:justify-center' : 'gap-4'}
            `}
          >
            <LogOut className="w-5 h-5 min-w-[20px]" />
            {(!isCollapsed || isMobileOpen) && <span className="whitespace-nowrap">Cerrar Sesión</span>}
          </button>
          
          {/* TARJETA DEL PERFIL REAL (Arreglada con Image y Fallback de inicial) */}
          <div className={`flex items-center p-2 bg-white rounded-2xl shadow-sm border border-violet-100 ${isCollapsed ? 'md:justify-center' : 'gap-4'}`}>
            
            {loadingUser ? (
              <div className="w-10 h-10 min-w-[40px] rounded-full flex items-center justify-center bg-violet-50">
                <LoaderCircle className="w-5 h-5 animate-spin text-ebenezer-purple/50" />
              </div>
            ) : user?.user_metadata?.avatar_url || user?.user_metadata?.picture ? (
              <Image // Usamos Image
                src={user.user_metadata.avatar_url || user.user_metadata.picture} 
                alt="User Avatar" 
                width={40} // Ancho y alto obligatorios para Image
                height={40}
                className="w-10 h-10 min-w-[40px] rounded-full object-cover" 
              />
            ) : (
              // Si no hay foto en absoluto, mostramos el fallback de la inicial
              <div className="w-10 h-10 min-w-[40px] bg-gradient-to-r from-ebenezer-accent-pink to-ebenezer-accent-purple rounded-full flex items-center justify-center text-white font-bold">
                {user?.user_metadata?.full_name?.charAt(0) || user?.email?.charAt(0) || "U"}
              </div>
            )}

            {(!isCollapsed || isMobileOpen) && (
              <div className="whitespace-nowrap overflow-hidden">
                <p className="font-semibold text-ebenezer-purple text-sm">
                  {user?.user_metadata?.full_name || user?.email || "Cargando..."}
                </p>
                <p className="text-xs text-gray-500">
                  {user?.email || "Cargando..."}
                </p>
              </div>
            )}
          </div>
        </div>
      </aside>
    </>
  );
}