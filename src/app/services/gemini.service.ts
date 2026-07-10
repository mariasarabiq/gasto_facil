import { Injectable } from '@angular/core';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class GeminiService {
  
  constructor() {}
  async analizarTicket(imagenBase64: string): Promise<any> {
    try {
      // Limpiamos la imagen por si trae el encabezado de datos
      const base64Data = imagenBase64.split(',')[1] || imagenBase64;
      const apiKey = environment.GEMINI_API_KEY;
      // Construimos la URL exacta 
      const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent?key=${apiKey}`;
        
      const prompt = `
        Analiza este ticket o recibo de compra. Extrae la información y devuélvela ÚNICAMENTE en formato JSON válido.
        No incluyas formato markdown ni texto adicional.
        Estructura requerida:
        {
          "establecimiento": "Nombre del lugar o comercio",
          "concepto": "Resumen corto de lo que se compró",
          "monto": 0.00,
          "fecha": "YYYY-MM-DD",
          "categoria_sugerida": "Comida"
        }
      `;

      // Formato exacto que exige la documentación oficial de Google
      const requestBody = {
        contents: [
          {
            parts: [
              { text: prompt },
              {
                inline_data: {
                  mime_type: 'image/jpeg',
                  data: base64Data
                }
              }
            ]
          }
        ]
      };

      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(requestBody)
      });

      if (!response.ok) {
        const errorData = await response.json();
        console.error('Respuesta de error del servidor de Google:', errorData);
        throw new Error(`El servidor respondió con código ${response.status}`);
      }
      const data = await response.json();
      const textRespuesta = data.candidates[0].content.parts[0].text;
      const cleanJson = textRespuesta.replace(/```json/g, '').replace(/```/g, '').trim();
      return JSON.parse(cleanJson);

    } catch (error) {
      console.error('Error al analizar el ticket mediante fetch:', error);
      throw new Error('No se pudo analizar el ticket. Intenta de nuevo.');
    }
  }
}