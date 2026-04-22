import { GoogleGenerativeAI } from "@google/generative-ai";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    // 1. Recibimos el audio desde el navegador de Vale
    const formData = await req.formData();
    const audioBlob = formData.get("audio") as Blob;
    
    if (!audioBlob) {
      return NextResponse.json({ error: "No se recibió ningún audio" }, { status: 400 });
    }

    // 2. Convertimos el audio a un formato que Gemini entienda (Base64)
    const arrayBuffer = await audioBlob.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const base64Audio = buffer.toString("base64");

    // 3. Despertamos a Gemini usando tu llave secreta
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

    // 4. El Prompt maestro: Le decimos a la IA cómo actuar
    const prompt = `
      Eres un asistente clínico experto en psicología. 
      Escucha este archivo de audio (que puede ser una sesión en vivo o un dictado del terapeuta) y extrae la siguiente información.
      
      Devuelve ÚNICAMENTE un objeto JSON válido con esta estructura exacta (sin texto adicional ni formato markdown extra):
      {
        "resumen": "Aquí el resumen clínico y evolución del paciente escrito de forma profesional",
        "tareas": "Aquí las tareas asignadas (si no hay, escribe 'Ninguna tarea asignada')",
        "riesgo": "Bajo" // Solo puede ser: "Bajo", "Medio" o "Alto"
      }
    `;

    // 5. Enviamos el audio y el prompt a Google
    const result = await model.generateContent([
      prompt,
      {
        inlineData: {
          mimeType: audioBlob.type || "audio/webm",
          data: base64Audio
        }
      }
    ]);

    // 6. Recibimos la respuesta y se la devolvemos a la página web
    const textResponse = result.response.text();
    
    // Limpiamos la respuesta por si Gemini le puso las comillas de código (```json)
    const jsonLimpio = textResponse.replace(/```json/g, "").replace(/```/g, "").trim();
    
    return NextResponse.json(JSON.parse(jsonLimpio));

  } catch (error) {
    console.error("Error en el servidor de IA:", error);
    return NextResponse.json({ error: "Fallo la conexión con la Inteligencia Artificial" }, { status: 500 });
  }
}