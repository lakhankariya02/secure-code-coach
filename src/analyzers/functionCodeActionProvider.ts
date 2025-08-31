import * as vscode from 'vscode';
import { getFunctionDB } from './functionAnalyzer';
import { getAIExplanation } from './aiHelper';

export class FunctionCodeActionProvider implements vscode.CodeActionProvider {
  public static readonly providedCodeActionKinds = [vscode.CodeActionKind.QuickFix];

  provideCodeActions(
    document: vscode.TextDocument,
    _range: vscode.Range,
    context: vscode.CodeActionContext,
    _token: vscode.CancellationToken
  ): vscode.ProviderResult<vscode.CodeAction[]> {
    const actions: vscode.CodeAction[] = [];
    const db = getFunctionDB();

    for (const diagnostic of context.diagnostics) {
      if (!diagnostic.code || typeof diagnostic.code !== 'string' || !diagnostic.code.startsWith('secure-code-')) {
        continue;
      }

      const funcName = diagnostic.code.replace('secure-code-', '');
      const info = db[funcName];
      if (!info) continue;

      //  Quick Fix Action
      const fixTitle = `🔁 Replace '${funcName}' with '${info.suggestion}'`;
      const fixAction = new vscode.CodeAction(fixTitle, vscode.CodeActionKind.QuickFix);
      fixAction.diagnostics = [diagnostic];
      fixAction.isPreferred = true;

      const edit = new vscode.WorkspaceEdit();
      edit.replace(document.uri, diagnostic.range, info.suggestion);
      fixAction.edit = edit;

      // Track fix in dashboard
      fixAction.command = {
        title: 'Track Fix',
        command: 'secureCodeCoach.trackFix'
      };

      actions.push(fixAction);

      //  AI Explanation
      const explainTitle = `💡 Why is '${funcName}' unsafe?`;
      const explanation = getAIExplanation(funcName, info.description ?? '', info.suggestion ?? '');
      const explainAction = new vscode.CodeAction(explainTitle, vscode.CodeActionKind.QuickFix);
      explainAction.diagnostics = [diagnostic];
      explainAction.command = {
        title: explainTitle,
        command: 'secureCodeCoach.showExplanation',
        arguments: [explanation]
      };
      actions.push(explainAction);

      //  Preview Fix
      const previewTitle = `👁️ Preview secure fix for '${funcName}'`;
      const previewAction = new vscode.CodeAction(previewTitle, vscode.CodeActionKind.QuickFix);
      previewAction.diagnostics = [diagnostic];
      previewAction.command = {
        title: previewTitle,
        command: 'secureCodeCoach.showFixPreview',
        arguments: [funcName, info.suggestion]
      };
      actions.push(previewAction);
    }

    return actions;
  }
}
