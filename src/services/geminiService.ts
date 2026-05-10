import { GoogleGenAI, Type } from "@google/genai";
import { DayPlan, UserGoal } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function generateDayPlan(goals: UserGoal[], constraints: string): Promise<DayPlan> {
  const goalText = goals.map(g => `- ${g.text} (Prioritas: ${g.priority})`).join('\n');
  
  const prompt = `
    Sebagai AI Arsitek Kehidupan, buatlah jadwal 24 jam yang sempurna dan dioptimalkan untuk tujuan berikut dalam Bahasa Indonesia:
    ${goalText}

    Kendala/Konteks Tambahan:
    ${constraints}

    Persyaratan:
    1. Jadwal harus mencakup siklus 24 jam penuh.
    2. Harus realistis dan seimbang (termasuk tidur, makan, dan istirahat).
    3. Kategorikan setiap tugas dengan hati-hati.
    4. Berikan ringkasan singkat dalam Bahasa Indonesia yang memberi semangat tentang mengapa jadwal ini cocok untuk tujuan tersebut.

    Kembalikan rencana dalam format JSON yang ketat.
  `;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          date: { type: Type.STRING },
          summary: { type: Type.STRING },
          tasks: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                time: { type: Type.STRING, description: "format HH:mm" },
                title: { type: Type.STRING },
                description: { type: Type.STRING },
                category: { 
                  type: Type.STRING, 
                  enum: ['productivity', 'wellness', 'leisure', 'essential', 'learning'] 
                },
                duration: { type: Type.NUMBER, description: "durasi dalam menit" }
              },
              required: ["id", "time", "title", "description", "category", "duration"]
            }
          }
        },
        required: ["date", "summary", "tasks"]
      }
    }
  });

  return JSON.parse(response.text);
}

export async function adjustDayPlan(currentPlan: DayPlan, feedback: string): Promise<DayPlan> {
  const prompt = `
    Berikut adalah jadwal 24 jam saat ini:
    ${JSON.stringify(currentPlan, null, 2)}

    Pengguna memberikan masukan/perubahan berikut dalam Bahasa Indonesia:
    "${feedback}"

    Harap sesuaikan jadwal tersebut sambil tetap menjaga tujuan keseluruhan untuk kehidupan yang lebih baik. Berikan semua teks dalam Bahasa Indonesia.
    Kembalikan rencana yang diperbarui dalam format JSON yang ketat.
  `;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          date: { type: Type.STRING },
          summary: { type: Type.STRING },
          tasks: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                time: { type: Type.STRING, description: "HH:mm format" },
                title: { type: Type.STRING },
                description: { type: Type.STRING },
                category: { 
                  type: Type.STRING, 
                  enum: ['productivity', 'wellness', 'leisure', 'essential', 'learning'] 
                },
                duration: { type: Type.NUMBER, description: "duration in minutes" }
              },
              required: ["id", "time", "title", "description", "category", "duration"]
            }
          }
        },
        required: ["date", "summary", "tasks"]
      }
    }
  });

  return JSON.parse(response.text);
}
