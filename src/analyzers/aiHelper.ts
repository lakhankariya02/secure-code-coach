import * as vscode from 'vscode';
import { getFunctionDB } from './functionAnalyzer';

/**
 * Static AI-style explanation used in code actions and hovers.
 */
export function getAIExplanation(funcName: string, description: string, suggestion: string): string {
  return `🔍 The function **${funcName}** is considered unsafe because: _${description}_.

💡 Instead, use **${suggestion}**, which includes proper bounds checking or safer memory handling.`;
}

/**
 * AI-like responder for natural language queries.
 * This mimics AI behavior using the internal database.
 */
export async function askAISecureCodeCoach(query: string): Promise<string> {
  const db = getFunctionDB();
  const lowerQuery = query.toLowerCase();

  for (const funcName of Object.keys(db)) {
    if (lowerQuery.includes(funcName.toLowerCase())) {
      const info = db[funcName];
      const reason = info.description || "No details available.";
      const alt = info.suggestion !== '—' ? info.suggestion : "no known safer alternative";
      return `🚨 **${funcName}** is risky because: ${reason}\n\n✅ Suggested replacement: **${alt}**`;
    }
  }

  return `🤔 Sorry, I couldn’t find a known unsafe function in your query. Try asking about 'strcpy', 'gets', 'sprintf', etc.`;
}

/**
 * Estimates the severity score of a security issue using AI-like logic.
 * The score is between 0 (low) and 100 (critical).
 */
export function estimateSeverity(risk: string, description: string): number {
  const riskMap: Record<string, number> = {
    High: 90,
    Medium: 60,
    Low: 30
  };

  const base = riskMap[risk] || 50;

  // Add bonus points based on critical keywords in the description
  const lowerDesc = description.toLowerCase();
  let bonus = 0;
  if (lowerDesc.includes("buffer overflow")) bonus += 5;
  if (lowerDesc.includes("memory corruption")) bonus += 5;
  if (lowerDesc.includes("remote code execution")) bonus += 10;

  return Math.min(100, base + bonus);
}
