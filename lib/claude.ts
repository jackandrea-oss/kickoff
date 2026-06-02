import Anthropic from "@anthropic-ai/sdk";

export interface AnalysisResult {
  useCases: string[];
  painPoints: string[];
  goals: string[];
  expansionPotential: string[];
}

interface CallSummary {
  subject: string;
  description: string;
  activity_date: string;
}

export async function analyzeCallsWithClaude(
  calls: CallSummary[],
  customerName: string
): Promise<AnalysisResult> {
  const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

  const callSummaries = calls
    .map(
      (call, i) =>
        `--- Call ${i + 1}: ${call.subject} (${call.activity_date}) ---\n${call.description}`
    )
    .join("\n\n");

  const prompt = `You are analyzing pre-sale Gong call summaries for a BioRender CSM preparing a customer kickoff slide deck.

Customer: ${customerName}
Number of calls: ${calls.length}

Call summaries:
${callSummaries}

Extract the following from these calls as concise, actionable bullet points (5-8 bullets each, be specific and quote concrete details when available):

1. USE_CASES: How does this customer use or plan to use BioRender? (figures for publications, grant submissions, lab presentations, training, etc.)
2. PAIN_POINTS: What frustrations, gaps, or problems did they mention? (current workflow, tool limitations, collaboration issues, etc.)
3. GOALS: What outcomes do they want to achieve? Include any specific metrics, timelines, or success criteria mentioned.
4. EXPANSION_POTENTIAL: What signals suggest growth opportunity? (team size, departments mentioned, budget discussions, additional use cases, other teams interested, etc.)

Return JSON only:
{
  "useCases": ["bullet 1", "bullet 2", ...],
  "painPoints": ["bullet 1", "bullet 2", ...],
  "goals": ["bullet 1", "bullet 2", ...],
  "expansionPotential": ["bullet 1", "bullet 2", ...]
}`;

  const response = await client.messages.create({
    model: "claude-sonnet-4-6",
    max_tokens: 2048,
    messages: [{ role: "user", content: prompt }],
  });

  const content = response.content[0];
  if (content.type !== "text") {
    throw new Error("Unexpected response type from Claude");
  }

  // Extract JSON from the response (may be wrapped in markdown code blocks)
  let jsonText = content.text.trim();
  const jsonMatch = jsonText.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (jsonMatch) {
    jsonText = jsonMatch[1].trim();
  }

  const parsed = JSON.parse(jsonText) as AnalysisResult;
  return parsed;
}
