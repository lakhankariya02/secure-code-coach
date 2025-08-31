import * as vscode from 'vscode';
import { getFunctionDB } from './functionAnalyzer';

export class FunctionInlineProvider implements vscode.InlineCompletionItemProvider {
  provideInlineCompletionItems(
    document: vscode.TextDocument,
    position: vscode.Position,
    _context: vscode.InlineCompletionContext,
    _token: vscode.CancellationToken
  ): vscode.ProviderResult<vscode.InlineCompletionList> {
    const line = document.lineAt(position).text.substring(0, position.character);
    const db = getFunctionDB();
    const suggestions: vscode.InlineCompletionItem[] = [];

    for (const funcName of Object.keys(db)) {
      if (line.endsWith(funcName + '(')) {
        const info = db[funcName];
        const suggestion = info.suggestion || 'safer_alternative';
        const risk = info.risk || 'Medium';
        const complexity = info.complexity || 'Unknown';

        const ghostText = ` // ⚠️ ${funcName} is unsafe! Suggest: ${suggestion} | Risk: ${risk} | Time: ${complexity}`;
        const range = new vscode.Range(position, position);

        suggestions.push(new vscode.InlineCompletionItem(ghostText, range));
        break; // Only one match needed
      }
    }

    return { items: suggestions };
  }
}
