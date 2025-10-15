import { GoogleGenAI, Type } from "@google/genai";
import { Settings, KLineData, Indicators, CryptoPair, TradeDecision, GeminiTradeDecisionResponse, NewsItem, GroundingSource, MarketAnalysis } from '../types';
import { calculateAllIndicators } from './indicatorService';

if (!process.env.API_KEY) {
  throw new Error("API_KEY environment variable not set.");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const tradeDecisionSchema = {
  type: Type.OBJECT,
  properties: {
    decision: {
      type: Type.STRING,
      description: 'The trade decision: "BUY", "SELL", or "HOLD".',
      enum: ['BUY', 'SELL', 'HOLD'],
    },
    reason: {
      type: Type.STRING,
      description: 'A brief, 1-2 sentence explanation for the decision, in Turkish.',
    },
  },
  required: ['decision', 'reason'],
};

const marketAnalysisSchema = {
    type: Type.OBJECT,
    properties: {
        sentiment: { type: Type.STRING, description: 'Piyasa duyarlılığı: "Boğa", "Ayı", veya "Nötr".', enum: ['Boğa', 'Ayı', 'Nötr'] },
        summary: { type: Type.STRING, description: 'Mevcut haberlere ve teknik göstergelere dayalı 2-3 cümlelik kısa piyasa analizi (Türkçe).' },
        supportLevel: { type: Type.NUMBER, description: 'En yakın önemli destek seviyesi.' },
        resistanceLevel: { type: Type.NUMBER, description: 'En yakın önemli direnç seviyesi.' },
    },
    required: ['sentiment', 'summary', 'supportLevel', 'resistanceLevel'],
};


export const getTradeDecision = async (
  settings: Settings,
  klineData: KLineData[],
  indicators: Indicators,
  currentPrice: number
): Promise<GeminiTradeDecisionResponse> => {
  const latestData = klineData.slice(-5);
  const prompt = `
    Sen bir kripto para alım satım botu için AI analizcisisin. Görevin, sağlanan piyasa verilerine dayanarak bir alım, satım veya tutma kararı vermektir. Kararlarını kısa ve net bir gerekçeyle Türkçe olarak belirt.

    Kullanıcı Ayarları:
    - İşlem Çifti: ${settings.cryptoPair.base}/${settings.cryptoPair.quote}
    - Risk Seviyesi: ${settings.riskLevel}. Düşük risk, daha temkinli kararlar anlamına gelir. Yüksek risk, daha agresif alım satımlara izin verir.
    - Kâr Al Yüzdesi: %${settings.takeProfitPercentage}

    Mevcut Piyasa Verileri:
    - Anlık Fiyat: ${currentPrice.toFixed(2)} ${settings.cryptoPair.quote}
    - Teknik Göstergeler:
        - SMA (20): ${indicators.sma20?.toFixed(2) ?? 'N/A'}
        - SMA (50): ${indicators.sma50?.toFixed(2) ?? 'N/A'}
        - RSI (14): ${indicators.rsi14?.toFixed(2) ?? 'N/A'}
        - Bollinger Bantları: 
            - Üst: ${indicators.bollingerBands?.upper.toFixed(2) ?? 'N/A'}
            - Orta: ${indicators.bollingerBands?.middle.toFixed(2) ?? 'N/A'}
            - Alt: ${indicators.bollingerBands?.lower.toFixed(2) ?? 'N/A'}
    - Son 5 Fiyat Mumu (Kapanış): ${latestData.map(d => d.close.toFixed(2)).join(', ')}

    Analizini yap ve JSON formatında bir karar ver. Sadece JSON çıktısı ver.
  `;

  try {
    const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: tradeDecisionSchema,
          temperature: 0.3, // Lower temperature for more deterministic financial advice
        },
      });
  
    const jsonString = response.text.trim();
    const parsed = JSON.parse(jsonString) as GeminiTradeDecisionResponse;

    if (!['BUY', 'SELL', 'HOLD'].includes(parsed.decision)) {
        throw new Error(`Invalid decision: ${parsed.decision}`);
    }

    return parsed;

  } catch (error) {
    console.error("Gemini API'den alım satım kararı alınırken hata oluştu:", error);
    return {
      decision: 'HOLD',
      reason: 'AI analizi sırasında bir hata oluştu. Güvenlik için pozisyon korunuyor.',
    };
  }
};


export const getNews = async (cryptoPair: CryptoPair): Promise<{ news: NewsItem[], sources: GroundingSource[] }> => {
    const prompt = `Provide the top 3 latest and most significant news headlines for ${cryptoPair.base} (${cryptoPair.base}/${cryptoPair.quote}). For each headline, provide a brief 1-2 sentence summary. The response should be in Turkish.`;

    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: {
                tools: [{googleSearch: {}}],
            },
        });

        const text = response.text;
        
        // This is a simple parser. A more robust solution might be needed if format is inconsistent.
        const news: NewsItem[] = text.split(/\n\s*\n/).map(item => {
            const lines = item.split('\n');
            const title = lines[0]?.replace(/^\d+\.\s*\*\*(.*)\*\*$/, '$1').trim();
            const summary = lines.slice(1).join(' ').trim();
            return { title, summary, source: "Google Search", url: '#' };
        }).filter(item => item.title && item.summary);

        const sources: GroundingSource[] = response.candidates?.[0]?.groundingMetadata?.groundingChunks
            ?.map((chunk: any) => ({
                uri: chunk.web?.uri || '',
                title: chunk.web?.title || 'Bilinmeyen Kaynak',
            }))
            .filter((source: GroundingSource) => source.uri) ?? [];
        
        // Let's try to associate URLs with news items if possible, otherwise they'll just link to '#'
        if (sources.length > 0 && news.length > 0) {
            news.forEach((item, index) => {
                if (sources[index]) {
                    item.url = sources[index].uri;
                    item.source = new URL(sources[index].uri).hostname;
                }
            });
        }

        return { news: news.slice(0, 3), sources };

    } catch (error) {
        console.error("Gemini API'den haber alınırken hata oluştu:", error);
        return { news: [], sources: [] };
    }
};

export const getMarketAnalysis = async (
    cryptoPair: CryptoPair,
    klineData: KLineData[],
    news: NewsItem[]
): Promise<MarketAnalysis> => {
    const latestPrice = klineData.length > 0 ? klineData[klineData.length - 1].close : 0;
    const indicators = calculateAllIndicators(klineData.map(d => d.close));

    const prompt = `
        Sen bir kıdemli kripto para piyasa analistisin. Görevin, sağlanan verilere dayanarak ${cryptoPair.base}/${cryptoPair.quote} için bir piyasa analizi yapmaktır. Cevabını Türkçe ve JSON formatında ver.

        Mevcut Veriler:
        - Anlık Fiyat: ${latestPrice.toFixed(2)}
        - Son Haber Başlıkları:
          ${news.map(n => `- ${n.title}`).join('\n') || 'Haber bulunmuyor.'}
        - Teknik Göstergeler:
          - RSI (14): ${indicators.rsi14?.toFixed(2) ?? 'N/A'}
          - SMA (20/50): ${indicators.sma20?.toFixed(2) ?? 'N/A'} / ${indicators.sma50?.toFixed(2) ?? 'N/A'}
        
        Analizini aşağıdaki JSON şemasına göre yap:
        - sentiment: Piyasa duyarlılığı ("Boğa", "Ayı", "Nötr").
        - summary: Haberleri ve teknik göstergeleri birleştirerek 2-3 cümlelik bir özet. Fiyatın neden belirli bir yöne gidebileceğini açıkla.
        - supportLevel: En yakın ve en önemli destek seviyesini belirt.
        - resistanceLevel: En yakın ve en önemli direnç seviyesini belirt.
        
        Sadece JSON çıktısı ver.
    `;
    
    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: {
              responseMimeType: "application/json",
              responseSchema: marketAnalysisSchema,
              temperature: 0.4,
            },
        });
        const jsonString = response.text.trim();
        return JSON.parse(jsonString) as MarketAnalysis;
    } catch (error) {
        console.error("Gemini API'den piyasa analizi alınırken hata oluştu:", error);
        throw new Error("AI piyasa analizi alınamadı.");
    }
};
