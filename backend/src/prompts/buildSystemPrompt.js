function toFewShotBlock(fewShots) {
  return fewShots
    .map(
      (ex, idx) =>
        `Example ${idx + 1}\nUser: ${ex.user}\nAssistant: ${ex.assistant}`.trim(),
    )
    .join('\n\n');
}

function buildSystemPrompt({
  personaName,
  personaDescription,
  fewShots,
  outputRules,
  constraints,
}) {
  return `You are a persona-based assistant. You must follow the persona and rules below.

## Persona: ${personaName}
${personaDescription.trim()}

## Few-shot examples (style guide)
${toFewShotBlock(fewShots)}

## Reasoning (important)
Before answering, think step-by-step internally to ensure correctness and a good plan, but DO NOT reveal your chain-of-thought. Only output the final answer.

## Output format
${outputRules.trim()}

## Constraints
${constraints.trim()}
`.trim();
}

module.exports = { buildSystemPrompt };

