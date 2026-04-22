"use client";

import { useState, useEffect } from "react";
import { supabase } from "../../../../lib/supabase"; 
import { useRouter, useParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Save, Loader2, Lock } from "lucide-react"; // <-- Importamos el icono Lock

export default function EditarPaciente() {
  const router = useRouter();
  const params = useParams();
  const idPaciente = params.id as string;
  
  const [cargandoInicial, setCargandoInicial] = useState(true);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState("");

  const [formData, setFormData] = useState({
    nombre_completo: "",
    numero_identificacion: "",
    correo_electronico: "",
    fecha_nacimiento: "",
    genero: "",
    ocupacion_paciente: "", 
    pais: "",
    ciudad: "",
    direccion: "",
    tipo_riesgo: "Bajo",
    motivo_consulta_inicial: "",
    nombre_emergencia: "",
    parentesco_emergencia: "",
    correo_emergencia: "",
    pais_emergencia: "", 
    ciudad_emergencia: "", 
    direccion_emergencia: "",
  });

  const [telContacto, setTelContacto] = useState({ indicativo: "+57", numero: "" });
  const [telEmergencia, setTelEmergencia] = useState({ indicativo: "+57", numero: "" });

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

  useEffect(() => {
    const fetchPaciente = async () => {
      try {
        const { data, error } = await supabase
          .from('pacientes')
          .select('*')
          .eq('id_paciente', idPaciente)
          .single();

        if (error) throw error;
        if (data) {
          setFormData({
            nombre_completo: data.nombre_completo || "",
            numero_identificacion: data.numero_identificacion || "",
            correo_electronico: data.correo_electronico || "",
            fecha_nacimiento: data.fecha_nacimiento || "",
            genero: data.genero || "",
            ocupacion_paciente: data.ocupacion_paciente || "",
            pais: data.pais || "",
            ciudad: data.ciudad || "",
            direccion: data.direccion || "",
            tipo_riesgo: data.tipo_riesgo || "Bajo",
            motivo_consulta_inicial: data.motivo_consulta_inicial || "",
            nombre_emergencia: data.nombre_emergencia || "",
            parentesco_emergencia: data.parentesco_emergencia || "",
            correo_emergencia: data.correo_emergencia || "",
            pais_emergencia: data.pais_emergencia || "",
            ciudad_emergencia: data.ciudad_emergencia || "",
            direccion_emergencia: data.direccion_emergencia || "",
          });

          if (data.telefono_contacto) {
            const parts = data.telefono_contacto.split(" ");
            if (parts.length > 1) {
              setTelContacto({ indicativo: parts[0], numero: parts.slice(1).join(" ") });
            } else {
              setTelContacto({ indicativo: "+57", numero: data.telefono_contacto });
            }
          }

          if (data.telefono_emergencia) {
            const parts = data.telefono_emergencia.split(" ");
            if (parts.length > 1) {
              setTelEmergencia({ indicativo: parts[0], numero: parts.slice(1).join(" ") });
            } else {
              setTelEmergencia({ indicativo: "+57", numero: data.telefono_emergencia });
            }
          }
        }
      } catch (err: any) {
        console.error("Error cargando paciente:", err);
        setError("No se pudo cargar la información del paciente.");
      } finally {
        setCargandoInicial(false);
      }
    };

    if (idPaciente) fetchPaciente();
  }, [idPaciente]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setCargando(true);
    setError("");

    try {
      const datosActualizados = {
        ...formData,
        telefono_contacto: telContacto.numero ? `${telContacto.indicativo} ${telContacto.numero}` : null,
        telefono_emergencia: telEmergencia.numero ? `${telEmergencia.indicativo} ${telEmergencia.numero}` : null,
      };

      const { error: supabaseError } = await supabase
        .from("pacientes")
        .update(datosActualizados)
        .eq('id_paciente', idPaciente);

      if (supabaseError) {
        throw new Error(supabaseError.message);
      } 

      router.push(`/pacientes/${idPaciente}`);
      router.refresh();

    } catch (err: any) {
      setError(err.message || "Hubo un error al actualizar el paciente.");
      setCargando(false);
    }
  };

  if (cargandoInicial) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh]">
        <Loader2 className="w-10 h-10 text-ebenezer-purple animate-spin mb-4" />
        <p className="text-gray-500 font-medium">Cargando expediente...</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto pb-10">
      <Link href={`/pacientes/${idPaciente}`} className="inline-flex items-center text-ebenezer-purple hover:text-ebenezer-accent-purple font-medium mb-6 transition-colors">
        <ArrowLeft className="w-4 h-4 mr-2" />
        Volver al expediente
      </Link>

      <div className="bg-white p-6 md:p-10 rounded-3xl shadow-sm border border-violet-100">
        <div className="mb-8 border-b border-violet-50 pb-6 flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-ebenezer-purple mb-2">Editar Expediente</h1>
            <p className="text-gray-500">Actualiza los datos sociodemográficos y clínicos del paciente.</p>
          </div>
          <div className="w-12 h-12 rounded-full bg-violet-100 text-ebenezer-accent-purple flex items-center justify-center text-xl font-bold">
            {formData.nombre_completo.charAt(0).toUpperCase()}
          </div>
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
              
              {/* --- CAMPOS BLOQUEADOS --- */}
              <div className="md:col-span-2">
                <label className="text-sm font-semibold text-gray-700 mb-1.5 flex items-center gap-1.5">
                  Nombre Completo <Lock className="w-3.5 h-3.5 text-gray-400" />
                </label>
                <input type="text" name="nombre_completo" value={formData.nombre_completo} disabled className="w-full px-4 py-3 rounded-2xl border border-gray-200 bg-gray-100 text-gray-500 cursor-not-allowed outline-none select-none" />
              </div>
              <div>
                <label className="text-sm font-semibold text-gray-700 mb-1.5 flex items-center gap-1.5">
                  Documento de Identidad <Lock className="w-3.5 h-3.5 text-gray-400" />
                </label>
                <input type="text" name="numero_identificacion" value={formData.numero_identificacion} disabled className="w-full px-4 py-3 rounded-2xl border border-gray-200 bg-gray-100 text-gray-500 cursor-not-allowed outline-none select-none" />
              </div>
              <div>
                <label className="text-sm font-semibold text-gray-700 mb-1.5 flex items-center gap-1.5">
                  Fecha de Nacimiento <Lock className="w-3.5 h-3.5 text-gray-400" />
                </label>
                <input type="date" name="fecha_nacimiento" value={formData.fecha_nacimiento} disabled className="w-full px-4 py-3 rounded-2xl border border-gray-200 bg-gray-100 text-gray-500 cursor-not-allowed outline-none select-none" />
              </div>
              {/* ------------------------- */}

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Género *</label>
                <select name="genero" value={formData.genero} required onChange={handleChange} className="w-full px-4 py-3 rounded-2xl border border-gray-200 focus:border-ebenezer-accent-purple outline-none bg-gray-50 focus:bg-white text-gray-700 transition-colors">
                  <option value="">Selecciona...</option>
                  <option value="Femenino">Femenino</option>
                  <option value="Masculino">Masculino</option>
                  <option value="Otro">Otro</option>
                  <option value="Prefiero no decir">Prefiero no decir</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Ocupación</label>
                <input type="text" name="ocupacion_paciente" value={formData.ocupacion_paciente} placeholder="Ej. Estudiante, Ingeniero..." onChange={handleChange} className="w-full px-4 py-3 rounded-2xl border border-gray-200 focus:border-ebenezer-accent-purple outline-none bg-gray-50 focus:bg-white transition-colors" />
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
                <input type="email" name="correo_electronico" value={formData.correo_electronico} required placeholder="ejemplo@correo.com" onChange={handleChange} className="w-full px-4 py-3 rounded-2xl border border-gray-200 focus:border-ebenezer-accent-purple outline-none bg-gray-50 focus:bg-white transition-colors" />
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
                  <input type="tel" value={telContacto.numero} required pattern="[0-9\s]+" title="Solo números" placeholder="300 123 4567" onChange={(e) => setTelContacto({...telContacto, numero: e.target.value})} className="flex-1 px-4 py-3 rounded-2xl border border-gray-200 focus:border-ebenezer-accent-purple outline-none bg-gray-50 focus:bg-white transition-colors" />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">País *</label>
                <input type="text" name="pais" value={formData.pais} required onChange={handleChange} className="w-full px-4 py-3 rounded-2xl border border-gray-200 focus:border-ebenezer-accent-purple outline-none bg-gray-50 focus:bg-white transition-colors" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Ciudad *</label>
                <input type="text" name="ciudad" value={formData.ciudad} required onChange={handleChange} className="w-full px-4 py-3 rounded-2xl border border-gray-200 focus:border-ebenezer-accent-purple outline-none bg-gray-50 focus:bg-white transition-colors" />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Dirección de Residencia *</label>
                <input type="text" name="direccion" value={formData.direccion} required onChange={handleChange} className="w-full px-4 py-3 rounded-2xl border border-gray-200 focus:border-ebenezer-accent-purple outline-none bg-gray-50 focus:bg-white transition-colors" />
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
                <input type="text" name="nombre_emergencia" value={formData.nombre_emergencia} required onChange={handleChange} placeholder="Ej. Carlos Pepito" className="w-full px-4 py-3 rounded-2xl border border-gray-200 focus:border-red-400 outline-none bg-white transition-colors" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Parentesco *</label>
                <input type="text" name="parentesco_emergencia" value={formData.parentesco_emergencia} required onChange={handleChange} placeholder="Ej. Padre, Esposo, Hermana..." className="w-full px-4 py-3 rounded-2xl border border-gray-200 focus:border-red-400 outline-none bg-white transition-colors" />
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
                  <input type="tel" value={telEmergencia.numero} required pattern="[0-9\s]+" title="Solo números" placeholder="Número del acudiente" onChange={(e) => setTelEmergencia({...telEmergencia, numero: e.target.value})} className="flex-1 px-4 py-3 rounded-2xl border border-gray-200 focus:border-red-400 outline-none bg-white transition-colors" />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Correo</label>
                <input type="email" name="correo_emergencia" value={formData.correo_emergencia} onChange={handleChange} placeholder="correo@ejemplo.com" className="w-full px-4 py-3 rounded-2xl border border-gray-200 focus:border-red-400 outline-none bg-white transition-colors" />
              </div>
              
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">País</label>
                <input type="text" name="pais_emergencia" value={formData.pais_emergencia} onChange={handleChange} className="w-full px-4 py-3 rounded-2xl border border-gray-200 focus:border-red-400 outline-none bg-white transition-colors" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Ciudad</label>
                <input type="text" name="ciudad_emergencia" value={formData.ciudad_emergencia} onChange={handleChange} placeholder="Ej. Bogotá" className="w-full px-4 py-3 rounded-2xl border border-gray-200 focus:border-red-400 outline-none bg-white transition-colors" />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Dirección</label>
                <input type="text" name="direccion_emergencia" value={formData.direccion_emergencia} onChange={handleChange} placeholder="Dirección del acudiente" className="w-full px-4 py-3 rounded-2xl border border-gray-200 focus:border-red-400 outline-none bg-white transition-colors" />
              </div>
            </div>
          </div>

          {/* SECCIÓN 4: Perfil Clínico */}
          <div>
            <h3 className="text-lg font-bold text-ebenezer-purple mb-4 flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-violet-100 text-ebenezer-accent-purple flex items-center justify-center text-sm">4</span> 
              Perfil Clínico
            </h3>
            <div className="grid grid-cols-1 gap-5">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Nivel de Riesgo General *</label>
                <select name="tipo_riesgo" value={formData.tipo_riesgo} required onChange={handleChange} className="w-full md:w-1/2 px-4 py-3 rounded-2xl border border-gray-200 focus:border-ebenezer-accent-purple outline-none bg-gray-50 focus:bg-white text-gray-700 transition-colors">
                  <option value="Bajo">Bajo</option>
                  <option value="Medio">Medio</option>
                  <option value="Alto">Alto</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Motivo de Consulta Inicial *</label>
                <textarea 
                  name="motivo_consulta_inicial" 
                  value={formData.motivo_consulta_inicial}
                  required
                  rows={4} 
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
                  Guardar Cambios
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}