"use client";

import { useState, useEffect, useRef } from "react";
import { supabase } from "../lib/supabase"; 
import { useRouter } from "next/navigation"; 
import { 
  FileText, Clock, ShieldCheck, UploadCloud, AlertCircle, 
  ChevronDown, MessageCircle, Phone, Mail, AlertTriangle, 
  Calendar, DollarSign, Activity, CheckCircle2, Sparkles, 
  PhoneCall, MapPin, Briefcase, User, CalendarDays, XCircle,
  Trash2, Edit, Map, Info 
} from "lucide-react";
import ModalNuevaSesion from "./ModalNuevaSesion";

interface ExpedienteTabsProps {
  paciente: {
    id_paciente: string;
    nombre_completo: string;
    numero_identificacion?: string;
    telefono_contacto?: string;
    correo_electronico?: string;
    fecha_nacimiento?: string;
    genero?: string;
    ciudad?: string;
    pais?: string;
    direccion?: string;
    ocupacion_paciente?: string; 
    tipo_riesgo?: string;
    estado?: string; 
    nombre_emergencia?: string;
    parentesco_emergencia?: string;
    telefono_emergencia?: string;
    correo_emergencia?: string;
    direccion_emergencia?: string;
    ciudad_emergencia?: string; 
    pais_emergencia?: string; 
  };
}

export default function ExpedienteTabs({ paciente }: ExpedienteTabsProps) {
  const router = useRouter();
  
  const [tabActiva, setTabActiva] = useState("historia");
  const [isModalSesionOpen, setIsModalSesionOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const [menuContacto, setMenuContacto] = useState(false);
  const [menuEmergencia, setMenuEmergencia] = useState(false);

  const menuContactoRef = useRef<HTMLDivElement>(null);
  const menuEmergenciaRef = useRef<HTMLDivElement>(null);

  const [estadoPaciente, setEstadoPaciente] = useState<'activo' | 'inactivo' | 'alta'>(
    paciente.estado?.toLowerCase() === 'alta' ? 'alta' : 'activo'
  );
  const [diasSinConsulta, setDiasSinConsulta] = useState<number>(0);
  
  // NUEVO: Estado para guardar el historial de sesiones reales
  const [sesiones, setSesiones] = useState<any[]>([]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuContactoRef.current && !menuContactoRef.current.contains(event.target as Node)) {
        setMenuContacto(false);
      }
      if (menuEmergenciaRef.current && !menuEmergenciaRef.current.contains(event.target as Node)) {
        setMenuEmergencia(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // EFECTO OPTIMIZADO: Busca las sesiones y calcula el estado en una sola pasada
  useEffect(() => {
    const fetchSesionesYEstado = async () => {
      const { data, error } = await supabase
        .from('historial_sesiones')
        .select('*')
        .eq('id_paciente', paciente.id_paciente)
        .order('fecha_hora', { ascending: false });

      if (data) {
        setSesiones(data);

        // Si hay sesiones y no está dado de alta, calculamos los días
        if (data.length > 0 && estadoPaciente !== 'alta') {
          const ultimaFecha = new Date(data[0].fecha_hora);
          const hoy = new Date();
          const diffTime = Math.abs(hoy.getTime() - ultimaFecha.getTime());
          const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
          
          setDiasSinConsulta(diffDays);

          if (diffDays > 30) setEstadoPaciente('inactivo');
          else setEstadoPaciente('activo');
        }
      }
    };

    fetchSesionesYEstado();
  }, [paciente.id_paciente, isModalSesionOpen]); // Se vuelve a ejecutar cuando se cierra el modal

  const calcularEdad = (fechaNacimiento: string | undefined) => {
    if (!fechaNacimiento) return "No registrada";
    const hoy = new Date();
    const cumpleanos = new Date(fechaNacimiento);
    let edad = hoy.getFullYear() - cumpleanos.getFullYear();
    const m = hoy.getMonth() - cumpleanos.getMonth();
    if (m < 0 || (m === 0 && hoy.getDate() < cumpleanos.getDate())) {
      edad--;
    }
    return `${edad} años`;
  };

  const renderizarTareas = (tareasData: string) => {
    if (!tareasData) return null;
    
    try {
      // Intentamos ver si la IA nos mandó un Array tipo '["tarea 1", "tarea 2"]'
      const parsed = JSON.parse(tareasData);
      if (Array.isArray(parsed)) {
        return (
          <ul className="space-y-2 mt-2">
            {parsed.map((tarea, index) => (
              <li key={index} className="flex items-start gap-2 text-sm text-gray-600 leading-relaxed">
                <span className="text-ebenezer-accent-purple font-bold mt-0.5">•</span>
                <span>{tarea}</span>
              </li>
            ))}
          </ul>
        );
      }
    } catch (e) {
      // Si da error, significa que Vale escribió el texto a mano de forma normal
    }
    
    // Si es texto normal, lo mostramos respetando sus propios saltos de línea
    return <p className="text-sm text-gray-600 whitespace-pre-wrap mt-2">{tareasData}</p>;
  };

  const handleEliminarPaciente = async () => {
    const confirmar = window.confirm(
      `🚨 ADVERTENCIA 🚨\n\n¿Estás absolutamente seguro de eliminar el expediente de ${paciente.nombre_completo}?\n\nEsta acción borrará al paciente y TODO su historial de sesiones de forma permanente. No se puede deshacer.`
    );

    if (confirmar) {
      setIsDeleting(true);
      const { error } = await supabase
        .from('pacientes')
        .delete()
        .eq('id_paciente', paciente.id_paciente);

      if (error) {
        alert("Hubo un error al eliminar el paciente: " + error.message);
        setIsDeleting(false);
      } else {
        alert("Paciente eliminado con éxito.");
        router.push('/pacientes');
        router.refresh();
      }
    }
  };

  const formatTimeRange = (dateString: string, durationMins: number) => {
    if (!dateString) return '';
    const start = new Date(dateString);
    const end = new Date(start.getTime() + (durationMins || 45) * 60000);
    const options: Intl.DateTimeFormatOptions = { hour: 'numeric', minute: '2-digit', hour12: true };
    return `${start.toLocaleTimeString('es-CO', options)} - ${end.toLocaleTimeString('es-CO', options)}`;
  };

  const direccionCompletaPaciente = `${paciente.direccion || ''}, ${paciente.ciudad || ''}, ${paciente.pais || ''}`.replace(/^,\s*|,\s*$/g, '');
  const direccionCompletaEmergencia = `${paciente.direccion_emergencia || ''}, ${paciente.ciudad_emergencia || ''}, ${paciente.pais_emergencia || ''}`.replace(/^,\s*|,\s*$/g, '');

  return (
    <div className="space-y-6">
      
      {/* --- TARJETA 1: CABECERA --- */}
      <div className="bg-white rounded-[2rem] shadow-sm border border-violet-100 p-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-ebenezer-accent-pink to-ebenezer-accent-purple flex items-center justify-center text-white text-2xl font-extrabold shadow-md shrink-0">
            {paciente.nombre_completo.charAt(0).toUpperCase()}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-2xl font-extrabold text-ebenezer-purple uppercase tracking-tight">
                {paciente.nombre_completo}
              </h2>
              
              <div 
                title={
                  estadoPaciente === 'alta' ? 'Paciente de Alta (Tratamiento Finalizado)' :
                  estadoPaciente === 'inactivo' ? `Inactivo (Sin consulta hace ${diasSinConsulta} días)` :
                  diasSinConsulta === 0 ? 'Paciente Activo (Última sesión: Hoy o aún sin sesiones)' : 
                  `Paciente Activo (Última sesión hace ${diasSinConsulta} días)`
                }
                className="flex items-center justify-center cursor-help"
              >
                {estadoPaciente === 'alta' && <CheckCircle2 className="w-6 h-6 text-blue-500 fill-blue-50" />}
                {estadoPaciente === 'inactivo' && <XCircle className="w-6 h-6 text-red-500 fill-red-50" />}
                {estadoPaciente === 'activo' && <CheckCircle2 className="w-6 h-6 text-green-500 fill-green-50" />}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 mt-1.5">
              <span className="text-xs text-ebenezer-purple font-bold bg-violet-50 px-3 py-1 rounded-full border border-violet-100">
                ID: {paciente.numero_identificacion || "Sin ID"}
              </span>
              <span className={`text-xs font-bold px-3 py-1 rounded-full border flex items-center gap-1
                ${!paciente.tipo_riesgo || paciente.tipo_riesgo.toLowerCase() === 'bajo' ? 'bg-green-50 text-green-700 border-green-200' : 
                  paciente.tipo_riesgo.toLowerCase() === 'medio' ? 'bg-orange-50 text-orange-700 border-orange-200' : 
                  'bg-red-50 text-red-700 border-red-200'}
              `}>
                <Activity className="w-3 h-3" />
                Riesgo: {paciente.tipo_riesgo || 'Bajo'}
              </span>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-3 relative">
          {/* Botones de contacto (se mantienen igual) */}
          <div className="relative" ref={menuContactoRef}>
            <button 
              onClick={() => {
                setMenuContacto(!menuContacto);
                setMenuEmergencia(false);
              }}
              className="flex items-center gap-2 bg-violet-50 text-ebenezer-purple px-5 py-2.5 rounded-xl font-bold hover:bg-violet-100 transition-colors border border-violet-100"
            >
              Comunícate con paciente <ChevronDown className={`w-4 h-4 transition-transform duration-200 ${menuContacto ? 'rotate-180' : ''}`} />
            </button>
            {menuContacto && (
              <div className="absolute right-0 mt-2 w-48 bg-white border border-gray-100 shadow-xl rounded-2xl overflow-hidden z-50 animate-in fade-in slide-in-from-top-2">
                <a href={`https://wa.me/${paciente.telefono_contacto?.replace(/\D/g, '')}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 px-4 py-3 hover:bg-gray-50 text-gray-700 text-sm font-semibold transition-colors border-b border-gray-50">
                  <MessageCircle className="w-4 h-4 text-[#25D366]" /> WhatsApp
                </a>
                <a href={`tel:${paciente.telefono_contacto}`} className="flex items-center gap-3 px-4 py-3 hover:bg-gray-50 text-gray-700 text-sm font-semibold transition-colors border-b border-gray-50">
                  <Phone className="w-4 h-4 text-blue-500" /> Llamar
                </a>
                <a href={`mailto:${paciente.correo_electronico}`} className="flex items-center gap-3 px-4 py-3 hover:bg-gray-50 text-gray-700 text-sm font-semibold transition-colors">
                  <Mail className="w-4 h-4 text-gray-400" /> Correo
                </a>
              </div>
            )}
          </div>

          <div className="relative" ref={menuEmergenciaRef}>
            <button 
              onClick={() => {
                setMenuEmergencia(!menuEmergencia);
                setMenuContacto(false);
              }}
              className="flex items-center gap-2 bg-red-50 text-red-600 px-5 py-2.5 rounded-xl font-bold hover:bg-red-100 transition-colors border border-red-100"
            >
              <AlertTriangle className="w-4 h-4" /> Emergencia <ChevronDown className={`w-4 h-4 transition-transform duration-200 ${menuEmergencia ? 'rotate-180' : ''}`} />
            </button>
            {menuEmergencia && (
              <div className="absolute right-0 mt-2 w-48 bg-white border border-red-100 shadow-xl rounded-2xl overflow-hidden z-50 animate-in fade-in slide-in-from-top-2">
                <div className="bg-red-50 px-4 py-2 text-xs font-bold text-red-600 uppercase tracking-wider border-b border-red-100">
                  {paciente.nombre_emergencia || "Red de Apoyo"}
                </div>
                <a href={`https://wa.me/${paciente.telefono_emergencia?.replace(/\D/g, '')}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 px-4 py-3 hover:bg-red-50 text-gray-700 text-sm font-semibold transition-colors border-b border-gray-50">
                  <MessageCircle className="w-4 h-4 text-[#25D366]" /> WhatsApp
                </a>
                <a href={`tel:${paciente.telefono_emergencia}`} className="flex items-center gap-3 px-4 py-3 hover:bg-red-50 text-gray-700 text-sm font-semibold transition-colors border-b border-gray-50">
                  <PhoneCall className="w-4 h-4 text-red-500" /> Llamar
                </a>
                {paciente.correo_emergencia && (
                  <a href={`mailto:${paciente.correo_emergencia}`} className="flex items-center gap-3 px-4 py-3 hover:bg-red-50 text-gray-700 text-sm font-semibold transition-colors">
                    <Mail className="w-4 h-4 text-gray-400" /> Correo
                  </a>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* --- TARJETA 2: PESTAÑAS --- */}
      <div className="bg-white rounded-[2rem] shadow-sm border border-violet-100 p-6 md:p-8">
        
        <div className="flex flex-wrap gap-2 border-b border-violet-50 pb-6 mb-6">
          <button onClick={() => setTabActiva("historia")} className={`px-5 py-2.5 rounded-xl font-bold text-sm transition-all duration-300 flex items-center gap-2 ${tabActiva === "historia" ? "bg-violet-50 text-ebenezer-purple shadow-sm" : "text-gray-500 hover:bg-gray-50 hover:text-ebenezer-purple"}`}>
            <FileText className="w-4 h-4" /> Historia Clínica
          </button>
          <button onClick={() => setTabActiva("sesiones")} className={`px-5 py-2.5 rounded-xl font-bold text-sm transition-all duration-300 flex items-center gap-2 ${tabActiva === "sesiones" ? "bg-violet-50 text-ebenezer-purple shadow-sm" : "text-gray-500 hover:bg-gray-50 hover:text-ebenezer-purple"}`}>
            <Clock className="w-4 h-4" /> Sesiones y Evolución
          </button>
          <button onClick={() => setTabActiva("consentimiento")} className={`px-5 py-2.5 rounded-xl font-bold text-sm transition-all duration-300 flex items-center gap-2 ${tabActiva === "consentimiento" ? "bg-violet-50 text-ebenezer-purple shadow-sm" : "text-gray-500 hover:bg-gray-50 hover:text-ebenezer-purple"}`}>
            <ShieldCheck className="w-4 h-4" /> Consentimiento
          </button>
        </div>

        {tabActiva === "historia" && (
          <div className="animate-in fade-in duration-300 space-y-8">
            {/* ... Todo tu bloque de Historia Clínica se mantiene intacto ... */}
            {/* SECCIÓN: DATOS PERSONALES */}
            <div className="bg-gradient-to-br from-violet-50/50 to-white p-6 md:p-8 rounded-[2rem] border border-violet-100">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
                <h3 className="text-xl font-bold text-ebenezer-purple">Datos Personales</h3>
                
                <div className="flex items-center gap-2">
                  <button 
                    onClick={() => router.push(`/pacientes/${paciente.id_paciente}/editar`)}
                    className="flex items-center gap-2 text-sm font-bold text-ebenezer-accent-purple hover:text-white bg-white hover:bg-ebenezer-accent-purple px-4 py-2 rounded-xl shadow-sm border border-violet-100 transition-colors"
                  >
                    <Edit className="w-4 h-4" /> Editar datos
                  </button>
                  <button 
                    onClick={handleEliminarPaciente}
                    disabled={isDeleting}
                    className="flex items-center gap-2 text-sm font-bold text-red-500 hover:text-white bg-white hover:bg-red-500 px-4 py-2 rounded-xl shadow-sm border border-red-100 transition-colors disabled:opacity-50"
                  >
                    <Trash2 className="w-4 h-4" /> {isDeleting ? "Borrando..." : "Eliminar"}
                  </button>
                </div>
              </div>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <div className="bg-white p-4 rounded-2xl border border-violet-50 shadow-sm flex items-center gap-4">
                  <div className="bg-violet-50 p-3 rounded-xl text-ebenezer-purple"><Phone className="w-5 h-5"/></div>
                  <div>
                    <p className="text-[10px] font-extrabold text-gray-400 uppercase tracking-wider">Teléfono</p>
                    <p className="font-bold text-gray-800 text-sm mt-0.5">{paciente.telefono_contacto || "No registrado"}</p>
                  </div>
                </div>

                <div className="bg-white p-4 rounded-2xl border border-violet-50 shadow-sm flex items-center gap-4">
                  <div className="bg-violet-50 p-3 rounded-xl text-ebenezer-purple"><Mail className="w-5 h-5"/></div>
                  <div className="overflow-hidden">
                    <p className="text-[10px] font-extrabold text-gray-400 uppercase tracking-wider">Correo Electrónico</p>
                    <p className="font-bold text-gray-800 text-sm mt-0.5 truncate" title={paciente.correo_electronico}>{paciente.correo_electronico || "No registrado"}</p>
                  </div>
                </div>

                <div className="bg-white p-4 rounded-2xl border border-violet-50 shadow-sm flex items-center gap-4">
                  <div className="bg-violet-50 p-3 rounded-xl text-ebenezer-purple"><CalendarDays className="w-5 h-5"/></div>
                  <div>
                    <p className="text-[10px] font-extrabold text-gray-400 uppercase tracking-wider">Edad</p>
                    <p className="font-bold text-gray-800 text-sm mt-0.5">{calcularEdad(paciente.fecha_nacimiento)}</p>
                  </div>
                </div>

                <div className="flex flex-col gap-4 h-full">
                  <div className="bg-white p-4 rounded-2xl border border-violet-50 shadow-sm flex items-center gap-4 flex-1">
                    <div className="bg-violet-50 p-3 rounded-xl text-ebenezer-purple"><User className="w-5 h-5"/></div>
                    <div>
                      <p className="text-[10px] font-extrabold text-gray-400 uppercase tracking-wider">Género</p>
                      <p className="font-bold text-gray-800 text-sm mt-0.5">{paciente.genero || "No registrado"}</p>
                    </div>
                  </div>
                  
                  <div className="bg-white p-4 rounded-2xl border border-violet-50 shadow-sm flex items-center gap-4 flex-1">
                    <div className="bg-violet-50 p-3 rounded-xl text-ebenezer-purple"><Briefcase className="w-5 h-5"/></div>
                    <div>
                      <p className="text-[10px] font-extrabold text-gray-400 uppercase tracking-wider">Ocupación</p>
                      <p className="font-bold text-gray-800 text-sm mt-0.5">{paciente.ocupacion_paciente || "No registrada"}</p>
                    </div>
                  </div>
                </div>

                <div className="bg-white p-4 rounded-2xl border border-violet-50 shadow-sm flex flex-col gap-3 lg:col-span-2">
                  <div className="flex items-center gap-4">
                    <div className="bg-violet-50 p-3 rounded-xl text-ebenezer-purple"><MapPin className="w-5 h-5"/></div>
                    <div className="overflow-hidden flex-1">
                      <p className="text-[10px] font-extrabold text-gray-400 uppercase tracking-wider">Dirección y Ciudad</p>
                      <p className="font-bold text-gray-800 text-sm mt-0.5 truncate">
                        {direccionCompletaPaciente || "No registrada"}
                      </p>
                    </div>
                  </div>
                  {paciente.direccion && (
                    <iframe
                      width="100%"
                      height="250" 
                      style={{ filter: "grayscale(20%) sepia(50%) hue-rotate(220deg) saturate(200%)" }}
                      className="rounded-xl border border-gray-100 transition-all hover:opacity-90"
                      loading="lazy"
                      allowFullScreen
                      src={`https://maps.google.com/maps?q=${encodeURIComponent(direccionCompletaPaciente)}&t=&z=15&ie=UTF8&iwloc=&output=embed`}
                    ></iframe>
                  )}
                </div>
              </div>
            </div>

            {/* SECCIÓN: CONTACTO DE EMERGENCIA */}
            <div className="bg-gradient-to-br from-red-50/30 to-white p-6 md:p-8 rounded-[2rem] border border-red-100 mt-8 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-64 h-64 bg-red-50 rounded-full blur-3xl -z-10 opacity-50"></div>
              
              <h3 className="text-xl font-bold text-red-600 mb-6 flex items-center gap-2">
                <AlertTriangle className="w-6 h-6" /> Red de Apoyo (Emergencia)
              </h3>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <div className="bg-white p-4 rounded-2xl border border-red-50 shadow-sm flex items-center gap-4 lg:col-span-2">
                  <div className="bg-red-50 p-3 rounded-xl text-red-500"><User className="w-5 h-5"/></div>
                  <div>
                    <p className="text-[10px] font-extrabold text-gray-400 uppercase tracking-wider">Nombre</p>
                    <p className="font-bold text-gray-800 text-sm mt-0.5">{paciente.nombre_emergencia || "No registrado"}</p>
                  </div>
                </div>

                <div className="bg-white p-4 rounded-2xl border border-red-50 shadow-sm flex items-center gap-4">
                  <div className="bg-red-50 p-3 rounded-xl text-red-500"><Activity className="w-5 h-5"/></div>
                  <div>
                    <p className="text-[10px] font-extrabold text-gray-400 uppercase tracking-wider">Parentesco</p>
                    <p className="font-bold text-gray-800 text-sm mt-0.5">{paciente.parentesco_emergencia || "No registrado"}</p>
                  </div>
                </div>

                <div className="flex flex-col gap-4 h-full">
                  <div className="bg-white p-4 rounded-2xl border border-red-50 shadow-sm flex items-center gap-4 flex-1">
                    <div className="bg-red-50 p-3 rounded-xl text-red-500"><PhoneCall className="w-5 h-5"/></div>
                    <div>
                      <p className="text-[10px] font-extrabold text-gray-400 uppercase tracking-wider">Teléfono</p>
                      <p className="font-black text-red-600 text-sm mt-0.5">{paciente.telefono_emergencia || "Sin asignar"}</p>
                    </div>
                  </div>

                  {paciente.correo_emergencia ? (
                    <div className="bg-white p-4 rounded-2xl border border-red-50 shadow-sm flex items-center gap-4 flex-1">
                      <div className="bg-red-50 p-3 rounded-xl text-red-500"><Mail className="w-5 h-5"/></div>
                      <div className="overflow-hidden">
                        <p className="text-[10px] font-extrabold text-gray-400 uppercase tracking-wider">Correo</p>
                        <p className="font-bold text-gray-800 text-sm mt-0.5 truncate">{paciente.correo_emergencia}</p>
                      </div>
                    </div>
                  ) : (
                    <div className="flex-1"></div>
                  )}
                </div>

                {paciente.direccion_emergencia && (
                  <div className="bg-white p-4 rounded-2xl border border-red-50 shadow-sm flex flex-col gap-3 lg:col-span-2">
                    <div className="flex items-center gap-4">
                      <div className="bg-red-50 p-3 rounded-xl text-red-500"><MapPin className="w-5 h-5"/></div>
                      <div className="overflow-hidden flex-1">
                        <p className="text-[10px] font-extrabold text-gray-400 uppercase tracking-wider">Dirección de Emergencia</p>
                        <p className="font-bold text-gray-800 text-sm mt-0.5 truncate">{direccionCompletaEmergencia}</p>
                      </div>
                    </div>
                    <iframe
                      width="100%"
                      height="250"
                      className="rounded-xl border border-gray-100"
                      loading="lazy"
                      allowFullScreen
                      src={`https://maps.google.com/maps?q=${encodeURIComponent(direccionCompletaEmergencia)}&t=&z=15&ie=UTF8&iwloc=&output=embed`}
                    ></iframe>
                  </div>
                )}
              </div>
            </div>

            <hr className="border-violet-50" />

            <div>
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-bold text-ebenezer-purple">Información Clínica Base</h3>
                <button className="text-sm font-bold text-ebenezer-accent-purple hover:text-ebenezer-purple">Guardar cambios</button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-gray-50 p-5 rounded-2xl border border-gray-100 focus-within:border-ebenezer-purple transition-colors shadow-sm">
                  <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Motivo de Consulta Inicial</label>
                  <textarea className="w-full bg-transparent border-none outline-none resize-none text-gray-700 text-sm" rows={4} placeholder="Describe el motivo principal..."></textarea>
                </div>
                <div className="bg-gray-50 p-5 rounded-2xl border border-gray-100 focus-within:border-ebenezer-purple transition-colors shadow-sm">
                  <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Antecedentes Médicos</label>
                  <textarea className="w-full bg-transparent border-none outline-none resize-none text-gray-700 text-sm" rows={4} placeholder="Alergias, medicamentos..."></textarea>
                </div>
                <div className="bg-gray-50 p-5 rounded-2xl border border-gray-100 focus-within:border-ebenezer-purple transition-colors shadow-sm">
                  <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Antecedentes Psicológicos</label>
                  <textarea className="w-full bg-transparent border-none outline-none resize-none text-gray-700 text-sm" rows={4} placeholder="Terapias previas, diagnósticos..."></textarea>
                </div>
                <div className="bg-gray-50 p-5 rounded-2xl border border-gray-100 focus-within:border-ebenezer-purple transition-colors shadow-sm">
                  <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Antecedentes Familiares</label>
                  <textarea className="w-full bg-transparent border-none outline-none resize-none text-gray-700 text-sm" rows={4} placeholder="Historial familiar..."></textarea>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* --- LÍNEA DE TIEMPO REAL --- */}
        {tabActiva === "sesiones" && (
          <div className="animate-in fade-in duration-300">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4 border-b border-violet-50 pb-4">
              <div>
                <h3 className="text-2xl font-bold text-ebenezer-purple">Historia Clínica Evolutiva</h3>
                <p className="text-gray-500 text-sm mt-1">Registro de sesiones, incidentes y tareas.</p>
              </div>
              <button onClick={() => setIsModalSesionOpen(true)} className="flex items-center gap-2 bg-gradient-to-r from-ebenezer-accent-pink to-ebenezer-accent-purple text-white px-5 py-2.5 rounded-xl font-bold shadow-md hover:opacity-90">
                <span className="text-lg leading-none">+</span> Nuevo Registro
              </button>
            </div>
            
            {sesiones.length === 0 ? (
              <div className="text-center py-16 bg-violet-50/50 rounded-[2rem] border border-violet-100">
                <Clock className="w-12 h-12 text-violet-200 mx-auto mb-4" />
                <h4 className="text-lg font-bold text-ebenezer-purple">No hay registros aún</h4>
                <p className="text-gray-500 text-sm">Comienza agregando la primera sesión o contacto.</p>
              </div>
            ) : (
              <div className="space-y-6 relative before:absolute before:inset-0 before:ml-5 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-violet-200 before:to-transparent">
                {sesiones.map((sesion, index) => (
                  <div key={sesion.id_sesion} className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
                    
                    <div className="flex items-center justify-center w-10 h-10 rounded-full border-4 border-white bg-ebenezer-accent-purple text-white shadow shrink-0 z-10 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2">
                      <Clock className="w-4 h-4" />
                    </div>
                    
                    <div className="w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] bg-white p-6 rounded-2xl border border-violet-100 shadow-sm hover:shadow-md transition-shadow">
                      <div className="flex justify-between items-center mb-3">
                        <span className="font-bold text-ebenezer-purple text-lg">Registro #{sesiones.length - index}</span>
                        {sesion.estado_asistencia && (
                          <span className={`text-[10px] font-black uppercase tracking-wider px-3 py-1 rounded-full border ${
                              sesion.estado_asistencia === 'Asistió' ? 'bg-green-50 text-green-600 border-green-200' :
                              sesion.estado_asistencia === 'Canceló' ? 'bg-red-50 text-red-600 border-red-200' :
                              sesion.estado_asistencia === 'Reagendó' ? 'bg-orange-50 text-orange-600 border-orange-200' :
                              'bg-gray-100 text-gray-600 border-gray-300'
                          }`}>
                            {sesion.estado_asistencia}
                          </span>
                        )}
                      </div>
                      
                      <div className="flex flex-wrap gap-3 text-xs text-gray-500 mb-5 pb-4 border-b border-gray-50 font-medium">
                        <span className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5"/> {new Date(sesion.fecha_hora).toLocaleDateString()}</span>
                        <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5"/> {formatTimeRange(sesion.fecha_hora, sesion.duracion_minutos)}</span>
                        {sesion.modalidad && <span className="flex items-center gap-1"><Info className="w-3.5 h-3.5"/> {sesion.modalidad}</span>}
                      </div>
                      
                      {sesion.resumen_clinico && (
                        <div>
                          <h5 className="text-[10px] font-extrabold text-gray-400 uppercase tracking-wider mb-2">Historia Clínica (Evolución)</h5>
                          <p className="text-sm text-gray-700 whitespace-pre-wrap leading-relaxed">{sesion.resumen_clinico}</p>
                        </div>
                      )}

                      {sesion.tareas_asignadas && (
                        <div className="mt-5 pt-4 border-t border-dashed border-gray-200 bg-gray-50 -mx-6 -mb-6 p-6 rounded-b-2xl">
                          <h5 className="text-[10px] font-extrabold text-ebenezer-accent-purple uppercase tracking-wider">Tareas Asignadas para el Paciente</h5>
                          {renderizarTareas(sesion.tareas_asignadas)}
                        </div>
                      )}
                    </div>

                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ... Todo tu bloque de Consentimiento se mantiene intacto ... */}
        {tabActiva === "consentimiento" && (
          <div className="animate-in fade-in duration-300">
            <div className="max-w-2xl mx-auto text-center mt-4">
              <div className="w-20 h-20 bg-violet-50 rounded-full flex items-center justify-center mx-auto mb-6">
                <ShieldCheck className="w-10 h-10 text-ebenezer-purple" />
              </div>
              <h3 className="text-2xl font-bold text-ebenezer-purple mb-2">Consentimiento Informado</h3>
              <p className="text-gray-500 text-sm mb-8">Documento legal que garantiza la confidencialidad de los datos de {paciente.nombre_completo}.</p>
              <div className="bg-orange-50 border border-orange-200 rounded-2xl p-6 mb-8 flex flex-col items-center">
                <AlertCircle className="w-8 h-8 text-orange-400 mb-3" />
                <h4 className="font-bold text-orange-700">Pendiente de firma</h4>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <button className="flex items-center justify-center gap-2 px-6 py-4 rounded-xl border-2 border-dashed border-violet-200 text-ebenezer-purple font-bold hover:bg-violet-50">
                  <UploadCloud className="w-5 h-5" /> Subir PDF firmado
                </button>
                <button className="flex items-center justify-center gap-2 px-6 py-4 rounded-xl bg-ebenezer-purple text-white font-bold hover:bg-ebenezer-accent-purple shadow-md">
                  <FileText className="w-5 h-5" /> Generar Documento
                </button>
              </div>
            </div>
          </div>
        )}

      </div>

      <ModalNuevaSesion isOpen={isModalSesionOpen} onClose={() => setIsModalSesionOpen(false)} idPaciente={paciente.id_paciente} />
    </div>
  );
}