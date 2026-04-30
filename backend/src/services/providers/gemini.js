function requireEnv(name) {
  const v = process.env[name];
  if (!v) {
    // eslint-disable-next-line no-console
    console.error(`[gemini] ${name} missing (value is falsy)`);
    throw new Error(`Missing env var: ${name}`);
  }
  
  return v;
}

function pickModel() {
  return process.env.GEMINI_MODEL || 'gemini-2.5-flash';
}

function toGeminiContents(messages) {
  // Gemini expects { role: 'user'|'model', parts:[{text}] }
  return messages.map((m) => ({
    role: m.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: m.content }],
  }));
}

function createGeminiProvider() {
  return {
    name: 'gemini',
    /**
     * @param {{ systemPrompt: string, messages: Array<{role:'user'|'assistant', content:string}> }} params
     */
    async chat({ systemPrompt, messages }) {
      const apiKey = requireEnv('GEMINI_API_KEY');
      const model = pickModel();

      const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
        model,
      )}:generateContent?key=${encodeURIComponent(apiKey)}`;

      const resp = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          system_instruction: { parts: [{ text: systemPrompt }] },
          contents: toGeminiContents(messages),
          generationConfig: {
            temperature: process.env.TEMPERATURE ? Number(process.env.TEMPERATURE) : 0.7,
          },
        }),
      });

      if (!resp.ok) {
        const text = await resp.text().catch(() => '');
        throw new Error(`Gemini error: ${resp.status} ${text}`);
      }

      /**
       * @type {{
       *  candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>
       * }}
       */
      const data = await resp.json();
      const content = data?.candidates?.[0]?.content?.parts?.map((p) => p.text || '').join('');
      if (!content) throw new Error('Gemini: empty response');
      return content.trim();
    },
  };
}

module.exports = { createGeminiProvider };

