"use client";

import { useEffect, useState } from "react";
import { supabase } from "../../lib/supabase";
import Link from "next/link";
import PacientesList from "../../components/PacientesList";
import { LoaderCircle } from "lucide-react";

export default function PacientesPage() {
  // Estados para guardar los datos localmente
  const [pacientes, setPacientes] = useState<any[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // El "Cerebro" ahora funciona en el navegador de Vale (donde está su llave de Google)
  useEffect(() => {
    const fetchPacientes = async () => {
      const { data, error } = await supabase
        .from("pacientes")
        .select("*")
        .order("nombre_completo", { ascending: true });

      if (error) {
        setError(error.message);
      } else {
        setPacientes(data || []);
      }
      setCargando(false);
    };

    fetchPacientes();
  }, []);

  if (error) {
    return (
      <div className="bg-red-50 p-6 rounded-2xl border border-red-200">
        <h2 className="text-red-700 font-bold text-xl mb-2">Error de conexión 🚨</h2>
        <p className="text-red-600">{error}</p>
      </div>
    );
  }

  return (
    <div className="bg-white p-4 md:p-8 rounded-2xl shadow-sm border border-violet-100 min-h-[60vh]">
      
      {/* Cabecera (Título y Botón Nuevo Paciente) */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <h1 className="text-2xl md:text-3xl font-bold text-ebenezer-purple">
          Directorio de Pacientes
        </h1>
        <Link href="/pacientes/nuevo" className="w-full md:w-auto text-center bg-gradient-to-r from-ebenezer-accent-pink to-ebenezer-accent-purple text-white px-6 py-3 md:py-2 rounded-full font-semibold shadow-md hover:opacity-90 transition-opacity">
          + Nuevo Paciente
        </Link>
      </div>

      {/* La Vista: Mostramos un loader mientras busca, o la lista cuando ya los tiene */}
      {cargando ? (
        <div className="flex flex-col items-center justify-center py-20 text-ebenezer-purple/50">
          <LoaderCircle className="w-10 h-10 animate-spin mb-4" />
          <p>Desencriptando expedientes...</p>
        </div>
      ) : (
        <PacientesList pacientes={pacientes} />
      )}
      
    </div>
  );
}