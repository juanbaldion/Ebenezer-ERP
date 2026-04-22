"use client";

import { useState, useEffect } from "react";
import { supabase } from "../../lib/supabase";
import { useRouter } from "next/navigation";
import { Building2, Sparkles, ArrowRight, Loader2 } from "lucide-react";

export default function OnboardingPage() {
  const router = useRouter();
  const [nombreClinica, setNombreClinica] = useState("");
  const [cargando, setCargando] = useState(false);
  const [user, setUser] = useState<any>(null);

  // Verificamos quién está logueado apenas carga la página
  useEffect(() => {
    const fetchUser = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (session) {
        setUser(session.user);
      } else {
        router.push("/login"); // Si no está logueado, pa' fuera
      }
    };
    fetchUser();
  }, [router]);

  const handleCrearConsultorio = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nombreClinica.trim() || !user) return;

    setCargando(true);

    try {
      // 1. Crear el Consultorio en la tabla madre
      const { data: consultorioNuevo, error: errorConsultorio } = await supabase
        .from('consultorios')
        .insert([{ nombre_clinica: nombreClinica }])
        .select()
        .single();

      if (errorConsultorio) throw errorConsultorio;

      // 2. Darle el poder de 'Admin' al usuario que lo acaba de crear
      const { error: errorPerfil } = await supabase
        .from('perfiles_equipo')
        .insert([{
          id_usuario: user.id,
          id_consultorio: consultorioNuevo.id_consultorio,
          rol: 'Admin'
        }]);

      if (errorPerfil) throw errorPerfil;

      // Rompemos el ticket VIP porque ya creó su clínica
      localStorage.removeItem("ebenezer_crear_clinica");

      // 3. ¡Éxito! Lo mandamos a su nuevo panel de control
      router.push("/pacientes");

    } catch (error) {
      console.error("Error al crear el consultorio:", error);
      alert("Hubo un error al configurar tu espacio. Intenta de nuevo.");
      setCargando(false);
    }
  };

  return (
    <div className="min-h-screen bg-ebenezer-pastel flex items-center justify-center p-4 relative overflow-hidden">
      
      {/* Decoración de fondo */}
      <div className="absolute top-[-10%] left-[-10%] w-96 h-96 bg-white rounded-full blur-3xl opacity-60 pointer-events-none"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-96 h-96 bg-violet-200 rounded-full blur-3xl opacity-40 pointer-events-none"></div>

      <div className="bg-white w-full max-w-lg rounded-[2.5rem] p-8 md:p-10 shadow-2xl shadow-violet-100/50 border border-violet-50 relative z-10 animate-in zoom-in-95 duration-500">
        
        {/* Cabecera */}
        <div className="text-center mb-8">
          <div className="w-20 h-20 bg-gradient-to-br from-ebenezer-accent-pink to-ebenezer-accent-purple rounded-3xl flex items-center justify-center text-white shadow-lg mx-auto mb-6 rotate-3">
            <Building2 className="w-10 h-10" />
          </div>
          <h1 className="text-3xl font-extrabold text-ebenezer-purple tracking-tight mb-2">
            Bienvenido a tu nuevo espacio
          </h1>
          <p className="text-gray-500 font-medium">
            Vamos a configurar tu clínica para que la IA empiece a trabajar por ti.
          </p>
        </div>

        {/* Formulario */}
        <form onSubmit={handleCrearConsultorio} className="space-y-6">
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2 flex items-center gap-2">
              ¿Cómo se llama tu consultorio o marca?
            </label>
            <div className="relative">
              <input 
                type="text" 
                value={nombreClinica}
                onChange={(e) => setNombreClinica(e.target.value)}
                placeholder="Ej. Consultorio Ebenezer" 
                className="w-full p-4 pl-5 rounded-2xl border-2 border-violet-100 focus:border-ebenezer-accent-purple outline-none bg-gray-50 focus:bg-white text-lg font-medium transition-all"
                required
                disabled={cargando}
              />
              <Sparkles className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-300" />
            </div>
          </div>

          <button
            type="submit"
            disabled={cargando || !nombreClinica.trim()}
            className="w-full flex items-center justify-center gap-3 bg-ebenezer-purple text-white px-6 py-4 rounded-2xl font-bold shadow-lg hover:bg-ebenezer-accent-purple transition-all disabled:opacity-50 text-lg group"
          >
            {cargando ? (
              <>
                <Loader2 className="w-6 h-6 animate-spin" />
                Construyendo clínica...
              </>
            ) : (
              <>
                Crear mi espacio de trabajo
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </>
            )}
          </button>
        </form>

        <p className="text-center text-xs text-gray-400 mt-8 font-medium">
          Podrás invitar a otros psicólogos a tu equipo más adelante.
        </p>

      </div>
    </div>
  );
}