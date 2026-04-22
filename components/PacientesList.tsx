"use client";

import { useState } from "react";
import { User, X, ChevronRight, Search, Filter } from "lucide-react";
import Link from "next/link";

type Paciente = {
  id_paciente: string;
  nombre_completo: string;
  numero_identificacion: string;
  ciudad: string | null;
  genero: string | null;
};

export default function PacientesList({ pacientes }: { pacientes: Paciente[] }) {
  const [selectedPaciente, setSelectedPaciente] = useState<Paciente | null>(null);
  
  // NUEVOS ESTADOS PARA LA BÚSQUEDA
  const [busqueda, setBusqueda] = useState("");
  const [filtro, setFiltro] = useState("nombre"); // Por defecto busca por nombre

  // LÓGICA DE FILTRADO EN TIEMPO REAL
  const pacientesFiltrados = pacientes.filter((paciente) => {
    if (!busqueda) return true; // Si no hay búsqueda, muestra todos
    
    const termino = busqueda.toLowerCase();
    
    if (filtro === "nombre") {
      return paciente.nombre_completo.toLowerCase().includes(termino);
    } else {
      // Usamos el ? por si algún paciente antiguo no tiene cédula registrada
      return paciente.numero_identificacion?.toLowerCase().includes(termino);
    }
  });

  return (
    <>
      {/* 🔍 LA BARRA DE BÚSQUEDA 🔍 */}
      <div className="mb-6 flex flex-col md:flex-row gap-4">
        
        {/* Input de Búsqueda */}
        <div className="relative flex-1">
          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
            <Search className="w-5 h-5 text-gray-400" />
          </div>
          <input
            type="text"
            placeholder={filtro === 'nombre' ? "Buscar por nombre del paciente..." : "Buscar por número de cédula..."}
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            className="w-full pl-11 pr-4 py-3 rounded-2xl border border-violet-100 focus:border-ebenezer-accent-purple focus:ring-2 focus:ring-ebenezer-pastel outline-none transition-all bg-gray-50 focus:bg-white text-gray-700"
          />
        </div>

        {/* Selector de Filtro (Nombre o Cédula) */}
        <div className="md:w-56 relative">
          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
            <Filter className="w-4 h-4 text-gray-400" />
          </div>
          <select
            value={filtro}
            onChange={(e) => setFiltro(e.target.value)}
            className="w-full pl-10 pr-4 py-3 rounded-2xl border border-violet-100 focus:border-ebenezer-accent-purple focus:ring-2 focus:ring-ebenezer-pastel outline-none transition-all bg-gray-50 focus:bg-white text-gray-700 appearance-none cursor-pointer"
          >
            <option value="nombre">Por Nombre</option>
            <option value="identificacion">Por Cédula</option>
          </select>
          {/* Flechita personalizada para el select */}
          <div className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none">
             <ChevronRight className="w-4 h-4 text-gray-400 rotate-90" />
          </div>
        </div>
      </div>

      {/* 1. VISTA MÓVIL: Tarjetas */}
      <div className="grid grid-cols-1 gap-3 md:hidden">
        {pacientesFiltrados.map((paciente) => (
          <div 
            key={paciente.id_paciente} 
            onClick={() => setSelectedPaciente(paciente)}
            className="bg-white p-4 rounded-2xl border border-violet-100 shadow-sm flex items-center justify-between cursor-pointer hover:border-ebenezer-accent-purple transition-colors"
          >
            <div className="flex items-center gap-3">
              <div className="bg-ebenezer-pastel p-2 rounded-full text-ebenezer-purple">
                <User className="w-5 h-5" />
              </div>
              <div>
                <p className="font-bold text-gray-800 text-sm">{paciente.nombre_completo}</p>
                <p className="text-xs text-gray-500">{paciente.numero_identificacion}</p>
              </div>
            </div>
            <ChevronRight className="w-5 h-5 text-gray-400" />
          </div>
        ))}
        {/* Mensaje si la búsqueda no encuentra nada */}
        {pacientesFiltrados.length === 0 && (
          <div className="text-center py-10 bg-gray-50 rounded-2xl border border-dashed border-gray-200">
            <p className="text-gray-500 font-medium">No se encontraron pacientes.</p>
            <p className="text-xs text-gray-400 mt-1">Intenta con otro término de búsqueda.</p>
          </div>
        )}
      </div>

      {/* 2. VISTA PC: Tabla clásica */}
      <div className="hidden md:block overflow-x-auto pb-4">
        <table className="w-full text-left border-collapse min-w-[600px]">
          <thead>
            <tr className="border-b-2 border-ebenezer-pastel text-ebenezer-purple">
              <th className="p-4 font-semibold">Nombre</th>
              <th className="p-4 font-semibold">Identificación</th>
              <th className="p-4 font-semibold">Ciudad</th>
              <th className="p-4 font-semibold">Género</th>
            </tr>
          </thead>
          <tbody>
            {pacientesFiltrados.map((paciente) => (
              <tr 
                key={paciente.id_paciente} 
                onClick={() => setSelectedPaciente(paciente)}
                className="border-b border-gray-100 hover:bg-ebenezer-pastel transition-colors cursor-pointer"
              >
                <td className="p-4 font-medium text-gray-800">{paciente.nombre_completo}</td>
                <td className="p-4 text-gray-600">{paciente.numero_identificacion}</td>
                <td className="p-4 text-gray-600">{paciente.ciudad || "No registrada"}</td>
                <td className="p-4 text-gray-600">{paciente.genero || "No registrado"}</td>
              </tr>
            ))}
          </tbody>
        </table>
        
        {/* Mensaje si la búsqueda no encuentra nada en PC */}
        {pacientesFiltrados.length === 0 && (
          <div className="text-center py-12 bg-gray-50 rounded-b-2xl border-t border-dashed border-gray-200">
            <p className="text-gray-500 font-medium">No se encontraron pacientes con esa información.</p>
          </div>
        )}
      </div>

      {/* 3. LA VENTANA EMERGENTE (MODAL) - Permanece Intacta */}
      {selectedPaciente && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div 
            className="absolute inset-0 bg-ebenezer-purple/20 backdrop-blur-sm transition-opacity"
            onClick={() => setSelectedPaciente(null)}
          ></div>
          
          <div className="bg-white rounded-[2rem] p-6 md:p-8 w-full max-w-md relative shadow-2xl z-10 animate-in fade-in zoom-in duration-200">
            <button 
              onClick={() => setSelectedPaciente(null)} 
              className="absolute top-4 right-4 p-2 bg-gray-50 rounded-full text-gray-400 hover:text-ebenezer-purple hover:bg-violet-50 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-4 mb-6">
              <div className="w-16 h-16 bg-ebenezer-pastel rounded-full flex items-center justify-center text-ebenezer-purple shrink-0">
                <User className="w-8 h-8" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-ebenezer-purple leading-tight">{selectedPaciente.nombre_completo}</h2>
                <p className="text-sm text-gray-500 mt-1">C.C. {selectedPaciente.numero_identificacion}</p>
              </div>
            </div>

            <div className="space-y-4 border-t border-violet-50 pt-5">
              <div>
                <p className="text-xs font-bold text-ebenezer-accent-purple uppercase tracking-wider mb-1">Ciudad de Residencia</p>
                <p className="font-medium text-gray-800">{selectedPaciente.ciudad || "No registrada"}</p>
              </div>
              <div>
                <p className="text-xs font-bold text-ebenezer-accent-purple uppercase tracking-wider mb-1">Género</p>
                <p className="font-medium text-gray-800">{selectedPaciente.genero || "No registrado"}</p>
              </div>
            </div>
            
            <Link 
              href={`/pacientes/${selectedPaciente.id_paciente}`}
              className="w-full mt-8 flex items-center justify-center bg-violet-50 text-ebenezer-purple font-semibold py-3 rounded-xl hover:bg-violet-100 transition-colors"
            >
              Abrir Historia Clínica
            </Link>
          </div>
        </div>
      )}
    </>
  );
}