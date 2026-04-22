"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation"; 
import { supabase } from "../lib/supabase"; 
import { X, Mic, StopCircle, Info, Sparkles, AlertTriangle, Calendar, Clock, DollarSign, Loader2, UserCheck } from "lucide-react";

interface ModalNuevaSesionProps {
  isOpen: boolean;
  onClose: () => void;
  idPaciente: string;
}

export default function ModalNuevaSesion({ isOpen, onClose, idPaciente }: ModalNuevaSesionProps) {
  const router = useRouter(); 

  // Estados para la IA y el formulario
  const [consentimiento, setConsentimiento] = useState(false);
  const [fechaHora, setFechaHora] = useState("");
  const [duracion, setDuracion] = useState("45");
  const [modalidad, setModalidad] = useState("Online");
  const [precio, setPrecio] = useState("");
  const [estadoAsistencia, setEstadoAsistencia] = useState("Asistió"); // <-- NUEVO ESTADO
  const [resumen, setResumen] = useState("");
  const [tareas, setTareas] = useState("");
  const [nivelRiesgo, setNivelRiesgo] = useState("Bajo");

  const [cargandoGuardado, setCargandoGuardado] = useState(false);

  // --- LÓGICA DE GRABACIÓN DE AUDIO E IA ---
  const [grabando, setGrabando] = useState(false);
  const [procesandoIA, setProcesandoIA] = useState(false); 
  const [audioUrl, setAudioUrl] = useState<string | null>(null); 
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<BlobPart[]>([]);

  const iniciarGrabacion = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = []; 

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) audioChunksRef.current.push(event.data);
      };

      mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        const url = URL.createObjectURL(audioBlob);
        setAudioUrl(url);
        
        setProcesandoIA(true); 
        try {
          const formData = new FormData();
          formData.append("audio", audioBlob, "sesion.webm");

          const response = await fetch("/api/procesar-audio", {
            method: "POST",
            body: formData,
          });

          if (!response.ok) throw new Error("Error en la API de Gemini");

          const data = await response.json();
          
          if (data.resumen) setResumen(data.resumen);
          if (data.tareas) setTareas(data.tareas);
          if (data.riesgo) {
            const riesgoFormateado = data.riesgo.charAt(0).toUpperCase() + data.riesgo.slice(1).toLowerCase();
            if (['Bajo', 'Medio', 'Alto'].includes(riesgoFormateado)) {
              setNivelRiesgo(riesgoFormateado);
            }
          }
        } catch (error) {
          console.error("Error conectando con Gemini:", error);
          alert("Hubo un error al procesar el audio. Puedes escribir las notas manualmente.");
        } finally {
          setProcesandoIA(false); 
        }
      };

      mediaRecorder.start();
      setGrabando(true);
      setAudioUrl(null); 
      setResumen(""); 
      setTareas("");

    } catch (error) {
      console.error("Error al acceder al micrófono:", error);
      alert("No pudimos acceder al micrófono. Por favor verifica los permisos.");
    }
  };

  const detenerGrabacion = () => {
    if (mediaRecorderRef.current && grabando) {
      mediaRecorderRef.current.stop();
      setGrabando(false);
      mediaRecorderRef.current.stream.getTracks().forEach(track => track.stop());
    }
  };

  const toggleGrabacion = () => {
    if (grabando) detenerGrabacion();
    else iniciarGrabacion();
  };

  // --- LÓGICA PARA GUARDAR EN BASE DE DATOS ---
  const handleGuardarSesion = async () => {
    // Si asisten, exijimos la historia clínica. Si cancelan/no asisten, puede ir vacío o con una nota breve.
    if (estadoAsistencia === "Asistió" && !resumen.trim()) {
      alert("La historia clínica no puede estar vacía si el paciente asistió.");
      return;
    }

    setCargandoGuardado(true);

    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) throw new Error("No hay sesión activa.");

      const nuevaSesion = {
        id_paciente: idPaciente,
        fecha_hora: fechaHora ? new Date(fechaHora).toISOString() : new Date().toISOString(),
        duracion_minutos: duracion ? parseInt(duracion) : null,
        modalidad: modalidad,
        precio_consulta: precio ? parseFloat(precio) : null,
        resumen_clinico: resumen, // Mantenemos el nombre de la columna en BD
        tareas_asignadas: tareas,
        nivel_riesgo_actual: nivelRiesgo,
        estado_asistencia: estadoAsistencia, // <-- EL NUEVO DATO ENVIADO A BD
        id_profesional: session.user.id
      };

      const { error: errorSesion } = await supabase.from("historial_sesiones").insert([nuevaSesion]);
      if (errorSesion) throw new Error("Error al guardar la sesión: " + errorSesion.message);

      if (nivelRiesgo && estadoAsistencia === "Asistió") {
        const { error: errorPaciente } = await supabase
          .from("pacientes")
          .update({ tipo_riesgo: nivelRiesgo })
          .eq("id_paciente", idPaciente);

        if (errorPaciente) console.error("No se pudo actualizar el riesgo", errorPaciente);
      }

      alert("¡Registro guardado exitosamente!");
      onClose(); 
      router.refresh(); 

    } catch (error: any) {
      console.error(error);
      alert(error.message || "Ocurrió un error inesperado al guardar.");
    } finally {
      setCargandoGuardado(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6">
      <div className="absolute inset-0 bg-ebenezer-purple/40 backdrop-blur-sm transition-opacity" onClick={onClose}></div>

      <div className="bg-white rounded-[2rem] shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto relative z-10 flex flex-col animate-in zoom-in-95 duration-200">
        
        {/* Cabecera */}
        <div className="flex items-center justify-between p-6 border-b border-violet-50 sticky top-0 bg-white/90 backdrop-blur-md z-20">
          <div>
            <h2 className="text-2xl font-bold text-ebenezer-purple">Registrar Sesión / Contacto</h2>
            <p className="text-sm text-gray-500 mt-1">Generación de historia clínica e incidentes</p>
          </div>
          <button onClick={onClose} className="p-2 bg-gray-50 text-gray-400 hover:text-ebenezer-purple hover:bg-violet-50 rounded-full transition-colors">
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="p-6 md:p-8 space-y-8">
          
          {/* ZONA MÁGICA DE IA */}
          <div className="bg-gradient-to-br from-violet-50 to-ebenezer-pastel/30 p-6 rounded-3xl border border-violet-100 relative overflow-hidden">
            <Sparkles className="absolute top-4 right-4 w-24 h-24 text-white opacity-40 rotate-12 pointer-events-none" />
            
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 relative z-10">
              <div className="flex-1 space-y-4">
                <div className="flex items-center gap-2">
                  <div className="bg-white p-2 rounded-xl shadow-sm text-ebenezer-accent-purple">
                    <Mic className="w-5 h-5" />
                  </div>
                  <h3 className="font-bold text-gray-800 text-lg">Asistente Clínico IA</h3>
                </div>
                
                <div className="flex items-center gap-3 bg-white/60 p-3 rounded-2xl border border-white">
                  <button onClick={() => setConsentimiento(!consentimiento)} className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${consentimiento ? 'bg-green-500' : 'bg-gray-300'}`}>
                    <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${consentimiento ? 'translate-x-6' : 'translate-x-1'}`} />
                  </button>
                  <div className="text-sm">
                    <span className="font-semibold text-gray-700">Consentimiento del paciente: </span>
                    <span className={consentimiento ? "text-green-600 font-bold" : "text-gray-500"}>
                      {consentimiento ? "Sí, grabar sesión en vivo" : "No, grabar dictado post-sesión"}
                    </span>
                  </div>
                </div>
              </div>

              <div className="relative">
                <button 
                  onClick={toggleGrabacion}
                  disabled={procesandoIA || cargandoGuardado}
                  className={`flex flex-col items-center justify-center shrink-0 w-32 h-32 rounded-full border-4 shadow-xl transition-all duration-300 hover:scale-105 active:scale-95 group
                    ${grabando ? 'bg-red-50 border-red-100 hover:bg-red-100 animate-pulse' : 'bg-white border-violet-100 hover:border-ebenezer-accent-purple'}
                    ${procesandoIA || cargandoGuardado ? 'opacity-50 cursor-not-allowed' : ''}
                  `}
                >
                  {grabando ? (
                    <>
                      <StopCircle className="w-12 h-12 text-red-500 mb-2" />
                      <span className="font-bold text-red-600 text-sm text-center">Detener y<br/>Analizar</span>
                    </>
                  ) : procesandoIA ? (
                    <>
                      <Loader2 className="w-10 h-10 text-ebenezer-accent-purple animate-spin mb-2" />
                      <span className="font-bold text-ebenezer-purple text-xs text-center">Procesando...</span>
                    </>
                  ) : (
                    <>
                      <Mic className={`w-12 h-12 mb-2 transition-colors ${consentimiento ? 'text-green-500' : 'text-ebenezer-accent-purple'}`} />
                      <span className="font-bold text-gray-700 text-sm text-center group-hover:text-ebenezer-purple">Iniciar<br/>Grabación</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>

          <hr className="border-violet-50" />

          {/* DATOS ADMINISTRATIVOS CON EL NUEVO SELECTOR */}
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5 flex items-center gap-1"><Calendar className="w-3 h-3"/> Fecha / Hora</label>
              <input type="datetime-local" value={fechaHora} onChange={(e) => setFechaHora(e.target.value)} className="w-full p-3 rounded-xl border border-gray-200 focus:border-ebenezer-purple outline-none bg-gray-50 focus:bg-white text-sm" />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5 flex items-center gap-1"><Clock className="w-3 h-3"/> Minutos</label>
              <input type="number" value={duracion} onChange={(e) => setDuracion(e.target.value)} className="w-full p-3 rounded-xl border border-gray-200 focus:border-ebenezer-purple outline-none bg-gray-50 focus:bg-white text-sm" />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5 flex items-center gap-1"><Info className="w-3 h-3"/> Modalidad</label>
              <select value={modalidad} onChange={(e) => setModalidad(e.target.value)} className="w-full p-3 rounded-xl border border-gray-200 focus:border-ebenezer-purple outline-none bg-gray-50 focus:bg-white text-sm">
                <option>Online</option>
                <option>Presencial</option>
                <option>Llamada telefónica</option>
                <option>WhatsApp</option>
              </select>
            </div>
            {/* NUEVO CAMPO DE ASISTENCIA */}
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5 flex items-center gap-1"><UserCheck className="w-3 h-3"/> Asistencia</label>
              <select value={estadoAsistencia} onChange={(e) => setEstadoAsistencia(e.target.value)} className="w-full p-3 rounded-xl border border-gray-200 focus:border-ebenezer-purple outline-none bg-gray-50 focus:bg-white text-sm font-semibold">
                <option value="Asistió">✅ Asistió</option>
                <option value="Canceló">❌ Canceló</option>
                <option value="Reagendó">🔄 Reagendó</option>
                <option value="No asistió">👻 No asistió</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5 flex items-center gap-1"><DollarSign className="w-3 h-3"/> Precio ($)</label>
              <input type="number" placeholder="Ej: 120000" value={precio} onChange={(e) => setPrecio(e.target.value)} className="w-full p-3 rounded-xl border border-gray-200 focus:border-ebenezer-purple outline-none bg-gray-50 focus:bg-white text-sm" />
            </div>
          </div>

          {/* NOTAS CLÍNICAS (TEXTOS ACTUALIZADOS) */}
          <div className="space-y-6 relative">
            {procesandoIA && (
              <div className="absolute inset-0 bg-white/60 backdrop-blur-[2px] z-10 flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-ebenezer-accent-purple">
                <Sparkles className="w-8 h-8 text-ebenezer-accent-purple animate-pulse mb-2" />
                <p className="font-bold text-ebenezer-purple">La IA está redactando la historia clínica...</p>
              </div>
            )}

            <div>
              <div className="flex justify-between items-end mb-1.5">
                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider">Historia Clínica (Evolución)</label>
                <span className="text-[10px] bg-violet-100 text-ebenezer-purple px-2 py-0.5 rounded-full font-bold flex items-center gap-1"><Sparkles className="w-3 h-3"/> Autocompletado por IA</span>
              </div>
              <textarea 
                rows={4} 
                placeholder="La IA escribirá la historia clínica aquí después de procesar el audio... (o escribe manualmente si el paciente canceló/no asistió)" 
                value={resumen} 
                onChange={(e) => setResumen(e.target.value)} 
                className="w-full p-4 rounded-xl border border-gray-200 focus:border-ebenezer-purple outline-none bg-gray-50 focus:bg-white text-sm resize-none" 
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">Tareas Asignadas</label>
                <textarea 
                  rows={3} 
                  value={tareas} 
                  onChange={(e) => setTareas(e.target.value)} 
                  className="w-full p-4 rounded-xl border border-gray-200 focus:border-ebenezer-purple outline-none bg-gray-50 focus:bg-white text-sm resize-none" 
                />
              </div>
              
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5 flex items-center gap-1"><AlertTriangle className="w-3 h-3"/> Nivel de Riesgo Actual</label>
                <div className="flex gap-2 p-1 bg-gray-100 rounded-xl">
                  {['Bajo', 'Medio', 'Alto'].map((nivel) => (
                    <button
                      type="button"
                      key={nivel}
                      onClick={() => setNivelRiesgo(nivel)}
                      className={`flex-1 py-2 text-sm font-bold rounded-lg transition-all ${
                        nivelRiesgo === nivel 
                          ? nivel === 'Alto' ? 'bg-red-500 text-white shadow-md' 
                            : nivel === 'Medio' ? 'bg-orange-400 text-white shadow-md'
                            : 'bg-green-500 text-white shadow-md'
                          : 'text-gray-500 hover:bg-gray-200'
                      }`}
                    >
                      {nivel}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

        </div>

        <div className="p-6 border-t border-gray-100 bg-gray-50 rounded-b-[2rem] flex justify-end gap-3">
          <button onClick={onClose} disabled={cargandoGuardado || procesandoIA} className="px-6 py-3 rounded-xl font-bold text-gray-600 hover:bg-gray-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
            Cancelar
          </button>
          
          <button 
            onClick={handleGuardarSesion}
            disabled={cargandoGuardado || procesandoIA}
            className="px-8 py-3 rounded-xl font-bold text-white bg-ebenezer-purple hover:bg-ebenezer-accent-purple shadow-lg transition-colors flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {cargandoGuardado ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Guardando...
              </>
            ) : "Guardar Registro"}
          </button>
        </div>

      </div>
    </div>
  );
}