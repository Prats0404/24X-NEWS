import { GoogleGenAI, Modality } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export interface NewsItem {
  headline: string;
  content: string;
  source: string;
  timestamp: string;
}

export interface StockUpdate {
  symbol: string;
  price: string;
  change: string;
  isPositive: boolean;
}

export async function fetchTrendingNews(): Promise<NewsItem[]> {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: "Get the latest 5 trending news headlines from social media (Twitter, Instagram trends) for today. Format as a JSON array of objects with headline, content (short summary), and source fields.",
      config: {
        tools: [{ googleSearch: {} }],
        responseMimeType: "application/json",
      },
    });

    const text = response.text || "[]";
    return JSON.parse(text);
  } catch (error) {
    console.error("Error fetching news:", error);
    return [
      {
        headline: "Welcome to 24X-News",
        content: "Your source for real-time AI-powered news updates.",
        source: "Internal",
        timestamp: new Date().toISOString(),
      },
    ];
  }
}

export async function fetchStockUpdates(): Promise<StockUpdate[]> {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: "Provide current stock market updates for major indices (S&P 500, NASDAQ, Dow Jones, BTC, ETH). Format as a JSON array of objects with symbol, price, change (percentage), and isPositive (boolean) fields.",
      config: {
        tools: [{ googleSearch: {} }],
        responseMimeType: "application/json",
      },
    });

    const text = response.text || "[]";
    return JSON.parse(text);
  } catch (error) {
    console.error("Error fetching stocks:", error);
    return [
      { symbol: "S&P 500", price: "5,000.00", change: "+0.5%", isPositive: true },
      { symbol: "NASDAQ", price: "16,000.00", change: "-0.2%", isPositive: false },
      { symbol: "BTC", price: "65,000.00", change: "+1.2%", isPositive: true },
    ];
  }
}

function pcmToWav(base64Pcm: string): string {
  const pcmData = Uint8Array.from(atob(base64Pcm), c => c.charCodeAt(0));
  const numChannels = 1;
  const sampleRate = 24000;
  const bitsPerSample = 16;
  const byteRate = (sampleRate * numChannels * bitsPerSample) / 8;
  const blockAlign = (numChannels * bitsPerSample) / 8;
  const dataSize = pcmData.length;
  const chunkSize = 36 + dataSize;

  const header = new ArrayBuffer(44);
  const view = new DataView(header);

  // RIFF identifier
  view.setUint32(0, 0x52494646, false); // "RIFF"
  view.setUint32(4, chunkSize, true);
  // WAVE identifier
  view.setUint32(8, 0x57415645, false); // "WAVE"
  // fmt chunk identifier
  view.setUint32(12, 0x666d7420, false); // "fmt "
  view.setUint32(16, 16, true); // format chunk size
  view.setUint16(20, 1, true); // sample format (PCM)
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, byteRate, true);
  view.setUint16(32, blockAlign, true);
  view.setUint16(34, bitsPerSample, true);
  // data chunk identifier
  view.setUint32(36, 0x64617461, false); // "data"
  view.setUint32(40, dataSize, true);

  const wavBuffer = new Uint8Array(header.byteLength + pcmData.byteLength);
  wavBuffer.set(new Uint8Array(header), 0);
  wavBuffer.set(pcmData, header.byteLength);

  const binary = Array.from(wavBuffer).map(b => String.fromCharCode(b)).join('');
  return `data:audio/wav;base64,${btoa(binary)}`;
}

export async function generateNewsSpeech(text: string): Promise<string | null> {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-preview-tts",
      contents: [{ parts: [{ text: `You are a professional news anchor for 24X-News. Read the following news report with a clear, authoritative, and fluent tone. Use appropriate pauses for headlines and transitions. Report: ${text}` }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: 'Zephyr' },
          },
        },
      },
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (base64Audio) {
      return pcmToWav(base64Audio);
    }
    return null;
  } catch (error) {
    console.error("Error generating speech:", error);
    return null;
  }
}
