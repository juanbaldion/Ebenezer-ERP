"use client";

import { useState, useRef, useEffect } from "react";
import { Phone, Mail, MessageCircle, AlertCircle, ChevronDown, PhoneCall } from "lucide-react";

type ContactosProps = {
  nombre: string;
  telefonoContacto: string | null;
  correo: string | null;
  telefonoEmergencia: string | null;
};

export default function ContactosPaciente({ nombre, telefonoContacto, correo, telefonoEmergencia }: ContactosProps) {
  const [menuPrincipal, setMenuPrincipal] = useState(false);
  const [menuEmergencia, setMenuEmergencia] = useState(false);
  
  // NUEVO: Referencia para saber dónde está nuestro contenedor
  const menuRef = useRef<HTMLDivElement>(null);

  // NUEVO: Efecto que escucha los clics en toda la pantalla
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      // Si hicimos clic, y el clic NO fue dentro de nuestro contenedor (menuRef), cerramos todo
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuPrincipal(false);
        setMenuEmergencia(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const primerNombre = nombre.split(' ')[0];
  const msgWpp = encodeURIComponent(`Hola ${primerNombre}, te escribo del consultorio Ebenezer...`);
  const numContactoLimpio = telefonoContacto?.replace(/\s+/g, '') || "";
  const numEmergenciaLimpio = telefonoEmergencia?.replace(/\s+/g, '') || "";

  return (
    // Agregamos ref={menuRef} al contenedor principal
    <div ref={menuRef} className="flex flex-col sm:flex-row gap-3 w-full md:w-auto mt-4 md:mt-0 relative">
      
      {/* BOTÓN CONTACTO PRINCIPAL */}
      <div className="relative">
        <button 
          onClick={() => { setMenuPrincipal(!menuPrincipal); setMenuEmergencia(false); }}
          className="w-full flex items-center justify-between md:justify-center gap-2 bg-violet-50 text-ebenezer-purple hover:bg-violet-100 px-5 py-3 rounded-2xl font-bold transition-colors border border-violet-200"
        >
          <div className="flex items-center gap-2">
            <MessageCircle className="w-5 h-5" />
            Contactar Paciente
          </div>
          <ChevronDown className={`w-4 h-4 transition-transform ${menuPrincipal ? "rotate-180" : ""}`} />
        </button>

        {menuPrincipal && (
          <div className="absolute top-full right-0 mt-2 w-full md:w-56 bg-white rounded-2xl shadow-xl border border-violet-100 overflow-hidden z-50 animate-in fade-in slide-in-from-top-2">
            <a href={`https://wa.me/${numContactoLimpio}?text=${msgWpp}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 px-4 py-3 hover:bg-violet-50 text-gray-700 transition-colors border-b border-gray-50">
              <div className="bg-[#25D366]/10 p-2 rounded-full text-[#25D366]"><MessageCircle className="w-4 h-4" /></div>
              <span className="font-medium text-sm">WhatsApp</span>
            </a>
            <a href={`tel:${numContactoLimpio}`} className="flex items-center gap-3 px-4 py-3 hover:bg-violet-50 text-gray-700 transition-colors border-b border-gray-50">
              <div className="bg-blue-50 p-2 rounded-full text-blue-500"><PhoneCall className="w-4 h-4" /></div>
              <span className="font-medium text-sm">Llamada</span>
            </a>
            {correo && (
              <a href={`mailto:${correo}`} className="flex items-center gap-3 px-4 py-3 hover:bg-violet-50 text-gray-700 transition-colors">
                <div className="bg-gray-100 p-2 rounded-full text-gray-600"><Mail className="w-4 h-4" /></div>
                <span className="font-medium text-sm">Enviar Correo</span>
              </a>
            )}
          </div>
        )}
      </div>

      {/* BOTÓN CONTACTO EMERGENCIA */}
      {telefonoEmergencia && (
        <div className="relative">
          <button 
            onClick={() => { setMenuEmergencia(!menuEmergencia); setMenuPrincipal(false); }}
            className="w-full flex items-center justify-between md:justify-center gap-2 bg-red-50 text-red-600 hover:bg-red-100 px-5 py-3 rounded-2xl font-bold transition-colors border border-red-200"
          >
            <div className="flex items-center gap-2">
              <AlertCircle className="w-5 h-5" />
              Emergencia
            </div>
            <ChevronDown className={`w-4 h-4 transition-transform ${menuEmergencia ? "rotate-180" : ""}`} />
          </button>

          {menuEmergencia && (
            <div className="absolute top-full right-0 mt-2 w-full md:w-56 bg-white rounded-2xl shadow-xl border border-red-100 overflow-hidden z-50 animate-in fade-in slide-in-from-top-2">
              <div className="px-4 py-2 bg-red-50 text-xs font-bold text-red-600 uppercase tracking-wider">
                Avisar a contacto
              </div>
              <a href={`https://wa.me/${numEmergenciaLimpio}?text=Hola, somos de Ebenezer Psicología, nos comunicamos por una emergencia con ${primerNombre}.`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 px-4 py-3 hover:bg-red-50 text-gray-700 transition-colors border-b border-gray-50">
                <div className="bg-[#25D366]/10 p-2 rounded-full text-[#25D366]"><MessageCircle className="w-4 h-4" /></div>
                <span className="font-medium text-sm">WhatsApp Urgente</span>
              </a>
              <a href={`tel:${numEmergenciaLimpio}`} className="flex items-center gap-3 px-4 py-3 hover:bg-red-50 text-gray-700 transition-colors">
                <div className="bg-red-100 p-2 rounded-full text-red-600"><PhoneCall className="w-4 h-4" /></div>
                <span className="font-medium text-sm">Llamar Ahora</span>
              </a>
            </div>
          )}
        </div>
      )}
    </div>
  );
}