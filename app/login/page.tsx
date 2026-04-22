"use client";

import { useState, useEffect } from "react";
import { supabase } from "../../lib/supabase";
import { useRouter } from "next/navigation";
import { AlertCircle } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(false);

  useEffect(() => {
    // --- 1. DETECTOR DE PASES EN LA URL ---
    // Apenas carga el login, revisa si la URL trae regalos escondidos
    if (typeof window !== 'undefined') {
      const urlParams = new URLSearchParams(window.location.search);
      
      if (urlParams.get('vip') === 'true') {
        localStorage.setItem("ebenezer_crear_clinica", "true");
        // Limpiamos la URL para que se vea bonita
        window.history.replaceState(null, '', '/login'); 
      }
      
      if (urlParams.get('invite')) {
        localStorage.setItem("ebenezer_invite_clinic_id", urlParams.get('invite')!);
        window.history.replaceState(null, '', '/login');
      }
    }

    // --- 2. EL GUARDIA DE SEGURIDAD ---
    const revisarAcceso = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      
      if (session) {
        // Leemos la base de datos para ver si ya tiene consultorio
        const { data: perfil } = await supabase
          .from('perfiles_equipo')
          .select('id_consultorio')
          .eq('id_usuario', session.user.id)
          .single();

        if (perfil) {
          // Ya tiene clínica, ¡adentro!
          router.push("/pacientes");
          return;
        } 

        // Si no tiene clínica, revisamos sus bolsillos (Local Storage)
        const paseVIPFundador = localStorage.getItem("ebenezer_crear_clinica");
        const invitacionPendiente = localStorage.getItem("ebenezer_invite_clinic_id");
        
        if (paseVIPFundador) {
          // ¡Trae Pase VIP! Lo mandamos al Onboarding a fundar su clínica
          router.push("/onboarding");
        } 
        else if (invitacionPendiente) {
          // 1. Destruimos el ticket INMEDIATAMENTE para evitar la doble ejecución "fantasma" de React
          localStorage.removeItem("ebenezer_invite_clinic_id");

          // 2. Intentamos insertarlo en la clínica
          const { error: insertError } = await supabase
            .from('perfiles_equipo')
            .insert([{
              id_usuario: session.user.id,
              id_consultorio: invitacionPendiente,
              rol: 'Terapeuta'
            }]);

          // 3. El código '23505' en Supabase significa "Violación de regla única" (Ya existe).
          // Si el error es ese, lo ignoramos porque significa que ya estaba en la clínica.
          if (insertError && insertError.code !== '23505') {
            console.error("Error uniéndose:", insertError);
            setError("Hubo un problema al procesar tu invitación. Contacta al administrador.");
            await supabase.auth.signOut();
          } else {
            // ¡Éxito! Adentro.
            router.push("/pacientes");
          }
        } 
        else {
          // ¡Curioso detectado! No tiene pase, no tiene invitación. ¡Afuera!
          setError("Tu cuenta no está vinculada a ninguna clínica. Pídele un enlace de invitación a tu administrador.");
          await supabase.auth.signOut();
        }
      }
    };

    revisarAcceso();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "SIGNED_IN" && session) {
        revisarAcceso();
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [router]);

  const handleGoogleLogin = async () => {
    setCargando(true);
    setError("");

    const { error: authError } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/login`, 
      },
    });

    if (authError) {
      setError("Hubo un problema al conectar con Google. Intenta de nuevo.");
      setCargando(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4 relative overflow-hidden">
      <div className="absolute top-[-10%] left-[-10%] w-96 h-96 bg-ebenezer-pastel rounded-full blur-3xl opacity-50"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-96 h-96 bg-violet-100 rounded-full blur-3xl opacity-50"></div>

      <div className="bg-white w-full max-w-md rounded-[2.5rem] p-8 md:p-10 shadow-2xl shadow-violet-100/50 border border-violet-50 relative z-10 text-center">
        
        <div className="mb-10">
          <div className="w-20 h-20 bg-ebenezer-purple rounded-full flex items-center justify-center text-white text-3xl font-extrabold shadow-lg mx-auto mb-5">
            E
          </div>
          <h1 className="text-3xl font-extrabold text-ebenezer-purple tracking-tight">Ebenezer</h1>
          <p className="text-gray-500 font-medium mt-2">Plataforma Clínica Integral</p>
        </div>

        {error && (
          <div className="mb-6 bg-red-50 border border-red-100 text-red-600 px-4 py-3 rounded-2xl text-sm font-medium flex items-center gap-3 justify-center text-left animate-in fade-in slide-in-from-top-2">
            <AlertCircle className="w-6 h-6 shrink-0" />
            <p>{error}</p>
          </div>
        )}

        <div className="pt-4 pb-2">
          <button
            onClick={handleGoogleLogin}
            disabled={cargando}
            className="w-full flex items-center justify-center gap-3 bg-white border-2 border-gray-200 text-gray-700 hover:bg-gray-50 hover:border-violet-200 hover:text-ebenezer-purple px-6 py-4 rounded-2xl font-bold shadow-sm transition-all disabled:opacity-50 text-lg group"
          >
            {cargando ? (
              <div className="w-6 h-6 border-2 border-gray-400 border-t-transparent rounded-full animate-spin"></div>
            ) : (
              <>
                <svg className="w-6 h-6 group-hover:scale-110 transition-transform" viewBox="0 0 24 24">
                  <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                  <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                  <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
                  <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
                </svg>
                Ingresar con Google
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}