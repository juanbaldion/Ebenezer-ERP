"use client";

import { useState } from "react";
import { supabase } from "../../../lib/supabase"; 
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Save } from "lucide-react";

export default function NuevoPaciente() {
  const router = useRouter();
  
  const [formData, setFormData] = useState({
    nombre_completo: "",
    numero_identificacion: "",
    correo_electronico: "",
    fecha_nacimiento: "",
    genero: "",
    ocupacion_paciente: "", // <-- NUEVO CAMPO
    pais: "Colombia",
    ciudad: "",
    direccion: "",
    tipo_riesgo: "Bajo",
    motivo_consulta_inicial: "",
    nombre_emergencia: "",
    parentesco_emergencia: "",
    correo_emergencia: "",
    pais_emergencia: "Colombia", // <-- NUEVO CAMPO
    ciudad_emergencia: "", // <-- NUEVO CAMPO
    direccion_emergencia: "",
  });

  const [telContacto, setTelContacto] = useState({ indicativo: "+57", numero: "" });
  const [telEmergencia, setTelEmergencia] = useState({ indicativo: "+57", numero: "" });

  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setCargando(true);
    setError("");

    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) throw new Error("No hay sesión activa. Por favor, inicia sesión de nuevo.");

      const { data: perfil, error: errorPerfil } = await supabase
        .from('perfiles_equipo')
        .select('id_consultorio')
        .eq('id_usuario', session.user.id)
        .single();

      if (errorPerfil || !perfil) {
        throw new Error("No tienes una clínica asignada para registrar pacientes.");
      }

      const pacienteAEnviar = {
        ...formData,
        telefono_contacto: telContacto.numero ? `${telContacto.indicativo} ${telContacto.numero}` : null,
        telefono_emergencia: telEmergencia.numero ? `${telEmergencia.indicativo} ${telEmergencia.numero}` : null,
        id_consultorio: perfil.id_consultorio 
      };

      const { error: supabaseError } = await supabase
        .from("pacientes")
        .insert([pacienteAEnviar]);

      if (supabaseError) {
        throw new Error(supabaseError.message);
      } 

      router.push("/pacientes");
      router.refresh();

    } catch (err: any) {
      setError(err.message || "Hubo un error al guardar el paciente.");
      setCargando(false);
    }
  };

  const indicativos = [
    { code: "+57", label: "🇨🇴 +57" },
    { code: "+52", label: "🇲🇽 +52" },
    { code: "+1",  label: "🇺🇸/🇨🇦 +1" },
    { code: "+54", label: "🇦🇷 +54" },
    { code: "+56", label: "🇨🇱 +56" },
    { code: "+34", label: "🇪🇸 +34" },
    { code: "+51", label: "🇵🇪 +51" },
    { code: "+593", label: "🇪🇨 +593" },
  ];

  return (
    <div className="max-w-4xl mx-auto pb-10">
      <Link href="/pacientes" className="inline-flex items-center text-ebenezer-purple hover:text-ebenezer-accent-purple font-medium mb-6 transition-colors">
        <ArrowLeft className="w-4 h-4 mr-2" />
        Volver al directorio
      </Link>

      <div className="bg-white p-6 md:p-10 rounded-3xl shadow-sm border border-violet-100">
        <div className="mb-8 border-b border-violet-50 pb-6">
          <h1 className="text-3xl font-bold text-ebenezer-purple mb-2">Apertura de Expediente</h1>
          <p className="text-gray-500">Ingresa los datos sociodemográficos y clínicos iniciales del paciente. Todos los campos son obligatorios.</p>
        </div>

        {error && (
          <div className="bg-red-50 text-red-600 p-4 rounded-xl mb-6 border border-red-100 font-medium">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-8">
          
          {/* SECCIÓN 1: Datos Personales */}
          <div>
            <h3 className="text-lg font-bold text-ebenezer-purple mb-4 flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-violet-100 text-ebenezer-accent-purple flex items-center justify-center text-sm">1</span> 
              Datos Personales
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="md:col-span-2">
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Nombre Completo *</label>
                <input type="text" name="nombre_completo" required minLength={3} pattern="^[A-Za-záéíóúÁÉÍÓÚñÑ\s]+$" title="Solo se permiten letras y espacios" onChange={handleChange} className="w-full px-4 py-3 rounded-2xl border border-gray-200 focus:border-ebenezer-accent-purple outline-none bg-gray-50 focus:bg-white transition-colors" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Documento de Identidad *</label>
                <input type="text" name="numero_identificacion" required pattern="^[A-Za-z0-9\-]+$" title="Permite números y letras" onChange={handleChange} className="w-full px-4 py-3 rounded-2xl border border-gray-200 focus:border-ebenezer-accent-purple outline-none bg-gray-50 focus:bg-white transition-colors" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Fecha de Nacimiento *</label>
                <input type="date" name="fecha_nacimiento" required onChange={handleChange} className="w-full px-4 py-3 rounded-2xl border border-gray-200 focus:border-ebenezer-accent-purple outline-none bg-gray-50 focus:bg-white text-gray-700 transition-colors" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Género *</label>
                <select name="genero" required onChange={handleChange} className="w-full px-4 py-3 rounded-2xl border border-gray-200 focus:border-ebenezer-accent-purple outline-none bg-gray-50 focus:bg-white text-gray-700 transition-colors">
                  <option value="">Selecciona...</option>
                  <option value="Femenino">Femenino</option>
                  <option value="Masculino">Masculino</option>
                  <option value="Otro">Otro</option>
                  <option value="Prefiero no decir">Prefiero no decir</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Ocupación (Opcional)</label>
                <input type="text" name="ocupacion_paciente" placeholder="Ej. Estudiante, Ingeniero..." onChange={handleChange} className="w-full px-4 py-3 rounded-2xl border border-gray-200 focus:border-ebenezer-accent-purple outline-none bg-gray-50 focus:bg-white transition-colors" />
              </div>
            </div>
          </div>

          {/* SECCIÓN 2: Contacto y Ubicación */}
          <div>
            <h3 className="text-lg font-bold text-ebenezer-purple mb-4 flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-violet-100 text-ebenezer-accent-purple flex items-center justify-center text-sm">2</span> 
              Contacto y Ubicación
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="md:col-span-2">
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Correo Electrónico *</label>
                <input type="email" name="correo_electronico" required placeholder="ejemplo@correo.com" onChange={handleChange} className="w-full px-4 py-3 rounded-2xl border border-gray-200 focus:border-ebenezer-accent-purple outline-none bg-gray-50 focus:bg-white transition-colors" />
              </div>
              
              <div className="md:col-span-2">
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Teléfono Celular *</label>
                <div className="flex gap-2">
                  <select 
                    value={telContacto.indicativo} 
                    onChange={(e) => setTelContacto({...telContacto, indicativo: e.target.value})}
                    className="w-28 px-2 py-3 rounded-2xl border border-gray-200 focus:border-ebenezer-accent-purple outline-none bg-gray-50 focus:bg-white text-gray-700"
                  >
                    {indicativos.map(ind => <option key={ind.code} value={ind.code}>{ind.label}</option>)}
                  </select>
                  <input type="tel" required pattern="[0-9\s]+" title="Solo números" placeholder="300 123 4567" onChange={(e) => setTelContacto({...telContacto, numero: e.target.value})} className="flex-1 px-4 py-3 rounded-2xl border border-gray-200 focus:border-ebenezer-accent-purple outline-none bg-gray-50 focus:bg-white transition-colors" />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">País *</label>
                <input type="text" name="pais" required defaultValue="Colombia" onChange={handleChange} className="w-full px-4 py-3 rounded-2xl border border-gray-200 focus:border-ebenezer-accent-purple outline-none bg-gray-50 focus:bg-white transition-colors" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Ciudad *</label>
                <input type="text" name="ciudad" required onChange={handleChange} className="w-full px-4 py-3 rounded-2xl border border-gray-200 focus:border-ebenezer-accent-purple outline-none bg-gray-50 focus:bg-white transition-colors" />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Dirección de Residencia *</label>
                <input type="text" name="direccion" required onChange={handleChange} className="w-full px-4 py-3 rounded-2xl border border-gray-200 focus:border-ebenezer-accent-purple outline-none bg-gray-50 focus:bg-white transition-colors" />
              </div>
            </div>
          </div>

          {/* SECCIÓN 3: Contacto de Emergencia */}
          <div>
            <h3 className="text-lg font-bold text-red-600 mb-4 flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-red-100 text-red-600 flex items-center justify-center text-sm">3</span> 
              Red de Apoyo (Emergencia)
            </h3>
            <div className="bg-red-50/50 p-6 rounded-2xl border border-red-100 grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Nombre del Contacto *</label>
                <input type="text" name="nombre_emergencia" required onChange={handleChange} placeholder="Ej. Carlos Pepito" className="w-full px-4 py-3 rounded-2xl border border-gray-200 focus:border-red-400 outline-none bg-white transition-colors" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Parentesco *</label>
                <input type="text" name="parentesco_emergencia" required onChange={handleChange} placeholder="Ej. Padre, Esposo, Hermana..." className="w-full px-4 py-3 rounded-2xl border border-gray-200 focus:border-red-400 outline-none bg-white transition-colors" />
              </div>
              
              <div className="md:col-span-2">
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Teléfono de Emergencia *</label>
                <div className="flex gap-2">
                  <select 
                    value={telEmergencia.indicativo} 
                    onChange={(e) => setTelEmergencia({...telEmergencia, indicativo: e.target.value})}
                    className="w-28 px-2 py-3 rounded-2xl border border-gray-200 focus:border-red-400 outline-none bg-white text-gray-700"
                  >
                    {indicativos.map(ind => <option key={ind.code} value={ind.code}>{ind.label}</option>)}
                  </select>
                  <input type="tel" required pattern="[0-9\s]+" title="Solo números" placeholder="Número del acudiente" onChange={(e) => setTelEmergencia({...telEmergencia, numero: e.target.value})} className="flex-1 px-4 py-3 rounded-2xl border border-gray-200 focus:border-red-400 outline-none bg-white transition-colors" />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Correo (Opcional)</label>
                <input type="email" name="correo_emergencia" onChange={handleChange} placeholder="correo@ejemplo.com" className="w-full px-4 py-3 rounded-2xl border border-gray-200 focus:border-red-400 outline-none bg-white transition-colors" />
              </div>
              
              {/* NUEVOS CAMPOS DE UBICACIÓN EMERGENCIA */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">País (Opcional)</label>
                <input type="text" name="pais_emergencia" defaultValue="Colombia" onChange={handleChange} className="w-full px-4 py-3 rounded-2xl border border-gray-200 focus:border-red-400 outline-none bg-white transition-colors" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Ciudad (Opcional)</label>
                <input type="text" name="ciudad_emergencia" onChange={handleChange} placeholder="Ej. Bogotá" className="w-full px-4 py-3 rounded-2xl border border-gray-200 focus:border-red-400 outline-none bg-white transition-colors" />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Dirección (Opcional)</label>
                <input type="text" name="direccion_emergencia" onChange={handleChange} placeholder="Dirección del acudiente" className="w-full px-4 py-3 rounded-2xl border border-gray-200 focus:border-red-400 outline-none bg-white transition-colors" />
              </div>
            </div>
          </div>

          {/* SECCIÓN 4: Perfil Clínico */}
          <div>
            <h3 className="text-lg font-bold text-ebenezer-purple mb-4 flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-violet-100 text-ebenezer-accent-purple flex items-center justify-center text-sm">4</span> 
              Perfil Clínico Inicial
            </h3>
            <div className="grid grid-cols-1 gap-5">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Nivel de Riesgo Inicial *</label>
                <select name="tipo_riesgo" required onChange={handleChange} className="w-full md:w-1/2 px-4 py-3 rounded-2xl border border-gray-200 focus:border-ebenezer-accent-purple outline-none bg-gray-50 focus:bg-white text-gray-700 transition-colors">
                  <option value="Bajo">Bajo (Consulta general)</option>
                  <option value="Medio">Medio (Requiere seguimiento cercano)</option>
                  <option value="Alto">Alto (Riesgo inminente / Crisis)</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Motivo de Consulta Inicial *</label>
                <textarea 
                  name="motivo_consulta_inicial" 
                  required
                  rows={4} 
                  placeholder="Describe brevemente la razón por la que el paciente busca terapia..."
                  onChange={handleChange} 
                  className="w-full px-4 py-3 rounded-2xl border border-gray-200 focus:border-ebenezer-accent-purple outline-none bg-gray-50 focus:bg-white transition-colors resize-none" 
                />
              </div>
            </div>
          </div>

          <div className="pt-8 border-t border-violet-50 flex justify-end">
            <button 
              type="submit" 
              disabled={cargando}
              className="flex items-center gap-2 bg-gradient-to-r from-ebenezer-accent-pink to-ebenezer-accent-purple text-white px-8 py-4 rounded-full font-bold shadow-lg hover:opacity-90 transition-opacity disabled:opacity-50 text-lg"
            >
              {cargando ? "Guardando..." : (
                <>
                  <Save className="w-6 h-6" />
                  Crear Expediente Clínico
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}