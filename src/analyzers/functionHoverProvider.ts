import * as vscode from 'vscode';
import { getFunctionDB } from './functionAnalyzer';
import { getAIExplanation } from './aiHelper';

export class FunctionHoverProvider implements vscode.HoverProvider {
  provideHover(
    document: vscode.TextDocument,
    position: vscode.Position,
    _token: vscode.CancellationToken
  ): vscode.ProviderResult<vscode.Hover> {
    const range = document.getWordRangeAtPosition(position);
    if (!range) return;

    const word = document.getText(range);
    const funcInfo = getFunctionDB()[word];
    if (!funcInfo) return;

    const markdown = new vscode.MarkdownString();
    markdown.isTrusted = true;

    //  Details
    markdown.appendMarkdown(`### 🚨 ${word}()\n`);
    markdown.appendMarkdown(`**Risk Level:** ${funcInfo.risk || 'Unknown'}\n\n`);
    markdown.appendMarkdown(`**Time Complexity:** ${funcInfo.complexity || 'N/A'}\n\n`);
    markdown.appendMarkdown(`**Space Complexity:** ${funcInfo.spaceComplexity || 'N/A'}\n\n`);
    markdown.appendMarkdown(`**Description:** ${funcInfo.description || 'No description.'}\n\n`);

    if (funcInfo.suggestion && funcInfo.suggestion !== '—') {
      markdown.appendMarkdown(`**✅ Suggested Alternative:** \`${funcInfo.suggestion}\`\n\n`);
    }

    //  AI Explanation
    const aiExplanation = getAIExplanation(word, funcInfo.description ?? '', funcInfo.suggestion ?? '');
    markdown.appendMarkdown(`---\n${aiExplanation}\n\n`);

    //  Link
    if (funcInfo.docsLink) {
      markdown.appendMarkdown(`[📘 Learn More](${funcInfo.docsLink})`);
    }

    return new vscode.Hover(markdown, range);
  }
}
