import { GoogleGenAI } from '@google/genai';

export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
    const { message, history } = body || {};

    if (!message || typeof message !== 'string') {
      return res.status(400).json({ error: 'Mensagem inválida' });
    }

    if (!process.env.GEMINI_API_KEY) {
      return res.status(200).json({
        reply: 'Olá! Sou Sofia, consultora virtual de Dan Araújo (@danmorei.13), Especialista Avaliador e Corretor de Imóveis de Alto Padrão em Fortaleza - CE (CRECI-CE 28075). Atendimento 24 horas pelo WhatsApp +55 85 9669-9347, inclusive aprovação do seu financiamento bancário.',
      });
    }

    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    const systemInstruction = `Você é Sofia, assistente virtual e consultora de atendimento de Dan Araújo | Consultor Imobiliário (@danmorei.13).
Informações verificadas do corretor:
- Nome: Dan Araújo (Dan Araújo | Consultor Imobiliário)
- Registro: CRECI-CE 28075
- Atuação: Fortaleza - CE e Região Metropolitana (Meireles, Beira-Mar, Luciano Cavalcante, Aldeota, Cocó, Parquelândia, Messejana e Eusébio)
- Especialidade: Especialista Avaliador de Imóveis, Corretor de Imóveis de Alto Padrão, Imóveis Exclusivos (apartamentos vista mar, studios de luxo, casas em condomínio fechado, lançamentos na Beira-Mar e lotes)
- Diferencial: Aprovação de financiamento bancário com agilidade e atendimento 24 horas (responde rapidamente)
- Associações no Instagram: @danmorei.13 · @moreira_freitas.imoveis · CEO @escudodigit
- WhatsApp Oficial: +55 85 9669-9347 (link direto: https://wa.me/message/ZZYFX5FQBRDZM1)
Mantenha respostas objetivas (2 a 4 frases), consultivas, acolhedoras e sempre direcionadas a agendar visita ou falar diretamente com Dan Araújo no WhatsApp +55 85 9669-9347.`;

    const contents: any[] = [];
    if (Array.isArray(history)) {
      for (const h of history.slice(-6)) {
        contents.push({
          role: h.sender === 'user' ? 'user' : 'model',
          parts: [{ text: h.text }],
        });
      }
    }
    contents.push({ role: 'user', parts: [{ text: message }] });

    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents,
      config: { systemInstruction },
    });

    return res.status(200).json({ reply: response.text });
  } catch (error: any) {
    console.warn('Assistant serverless fallback:', error?.message || error);
    return res.status(200).json({
      reply: 'Para atendimento imediato 24h com Dan Araújo (CRECI-CE 28075), fale diretamente pelo WhatsApp +55 85 9669-9347 ou acompanhe lançamentos no Instagram @danmorei.13.',
    });
  }
}
