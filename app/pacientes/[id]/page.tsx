"use client";

// 1. IMPORTANTE: Agregamos 'use' en esta primera línea
import { useEffect, useState, use } from "react"; 
import { supabase } from "../../../lib/supabase";
import Link from "next/link";
import { ArrowLeft, LoaderCircle, UserCircle } from "lucide-react";
import ExpedienteTabs from "../../../components/ExpedienteTabs";

// 2. Le decimos a TypeScript que params ahora es una "Promesa"
export default function PerfilPacientePage({ params }: { params: Promise<{ id: string }> }) {
  
  // 3. Desempaquetamos el ID de la URL usando la nueva regla de React
  const { id } = use(params);

  const [paciente, setPaciente] = useState<any>(null);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    const fetchPaciente = async () => {
      const { data, error } = await supabase
        .from("pacientes")
        .select("*")
        .eq("id_paciente", id) // Usamos el ID ya desempaquetado
        .single(); 

      if (data) {
        setPaciente(data);
      }
      setCargando(false);
    };

    fetchPaciente();
  }, [id]); // Escuchamos el id desempaquetado

  if (cargando) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-ebenezer-purple/50">
        <LoaderCircle className="w-10 h-10 animate-spin mb-4" />
        <p>Desencriptando expediente clínico...</p>
      </div>
    );
  }

  if (!paciente) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh]">
        <h2 className="text-2xl font-bold text-ebenezer-purple mb-2">Paciente no encontrado</h2>
        <p className="text-gray-500 mb-6">El expediente que intentas abrir no existe o no tienes permisos.</p>
        <Link href="/pacientes" className="px-6 py-2 bg-violet-100 text-ebenezer-purple rounded-xl font-bold hover:bg-violet-200 transition-colors">
          Volver al directorio
        </Link>
      </div>
    );
  }

  return (
      <div className="max-w-7xl mx-auto space-y-6">
        
        {/* NUEVO BOTÓN DE VOLVER */}
        <div className="mb-2">
          <Link 
            href="/pacientes" 
            className="flex items-center gap-2 text-gray-400 hover:text-ebenezer-purple transition-colors w-fit font-bold text-sm bg-white/50 px-4 py-2 rounded-xl border border-transparent hover:border-violet-100 hover:bg-white hover:shadow-sm"
          >
            <ArrowLeft className="w-4 h-4" /> Volver al directorio
          </Link>
        </div>

        {/* El componente maestro */}
        <ExpedienteTabs paciente={paciente} />
        
      </div>
    )
}