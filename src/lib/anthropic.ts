import Anthropic from '@anthropic-ai/sdk';

let client: Anthropic | null = null;

function getClient(): Anthropic {
  if (client) return client;
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) throw new Error('ANTHROPIC_API_KEY não configurada');
  client = new Anthropic({ apiKey });
  return client;
}

export interface VisionVerdict {
  success: boolean;
  feedback: string;
}

type MediaType = 'image/jpeg' | 'image/png' | 'image/webp';

function parseDataUrl(dataUrl: string): { mediaType: MediaType; base64: string } {
  const match = /^data:(image\/(?:jpeg|png|webp));base64,(.+)$/.exec(dataUrl);
  if (!match) {
    throw new Error('Formato de imagem inválido, esperado um data URL base64 de imagem');
  }
  return { mediaType: match[1] as MediaType, base64: match[2] };
}

function parseVerdict(raw: string): VisionVerdict {
  const jsonMatch = raw.match(/\{[\s\S]*\}/);
  if (jsonMatch) {
    try {
      const parsed = JSON.parse(jsonMatch[0]);
      if (typeof parsed.success === 'boolean' && typeof parsed.feedback === 'string') {
        return { success: parsed.success, feedback: parsed.feedback };
      }
    } catch {
      // cai no fallback abaixo
    }
  }
  return {
    success: false,
    feedback: 'Não consegui analisar a foto agora. Tente enviar novamente.',
  };
}

export async function verifyTaskPhoto(params: {
  taskTitle: string;
  taskDescription: string;
  aiCriteria: string;
  photoDataUrl: string;
}): Promise<VisionVerdict> {
  const { taskTitle, taskDescription, aiCriteria, photoDataUrl } = params;
  const { mediaType, base64 } = parseDataUrl(photoDataUrl);
  const model = process.env.ANTHROPIC_MODEL || 'claude-sonnet-5';

  const message = await getClient().messages.create({
    model,
    max_tokens: 300,
    system:
      'Você é o juiz de uma gincana/caça ao tesouro chamada "Missões da Lovey Lovey". ' +
      'Analise a foto enviada como prova de conclusão de uma tarefa e responda ' +
      'APENAS com um JSON estrito no formato {"success": boolean, "feedback": "string"}, ' +
      'sem nenhum texto antes ou depois, sem markdown. O feedback deve ter 1-2 frases, em ' +
      'português do Brasil, com tom divertido e encorajador, dirigido diretamente à jogadora. ' +
      'Seja razoavelmente flexível: aprove fotos que atendam ao critério de forma plausível, ' +
      'mesmo que não sejam perfeitas. Só reprove se a foto claramente não corresponder à tarefa.',
    messages: [
      {
        role: 'user',
        content: [
          {
            type: 'image',
            source: { type: 'base64', media_type: mediaType, data: base64 },
          },
          {
            type: 'text',
            text:
              `Tarefa: ${taskTitle}\n` +
              `Instrução dada à jogadora: ${taskDescription}\n` +
              `Critério de aprovação: ${aiCriteria}\n\n` +
              'A foto acima comprova a conclusão desta tarefa? Responda somente com o JSON pedido.',
          },
        ],
      },
    ],
  });

  const textBlock = message.content.find((block) => block.type === 'text');
  const raw = textBlock && 'text' in textBlock ? textBlock.text : '';
  return parseVerdict(raw);
}
