const { createGeminiProvider } = require('./providers/gemini');

/**
 * @param {{ personaSystemPrompt: string, messages: Array<{role:'user'|'assistant', content:string}> }} params
 */
async function chat({ personaSystemPrompt, messages }) {
  const provider = createGeminiProvider();
  const text = await provider.chat({
    systemPrompt: personaSystemPrompt,
    messages,
  });
  return text;
}

module.exports = { chat };

