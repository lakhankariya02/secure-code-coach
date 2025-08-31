import * as vscode from 'vscode';
import { analyzeDocument, incrementFixedCount, loadFunctionDB } from './analyzers/functionAnalyzer';
import { FunctionCodeActionProvider } from './analyzers/functionCodeActionProvider';
import { FunctionHoverProvider } from './analyzers/functionHoverProvider';
import { askAISecureCodeCoach } from './analyzers/aiHelper';
import { SecureFixPreviewPanel } from './ui/SecureFixPreviewPanel';
import { FunctionInlineProvider } from './analyzers/functionInlineProvider';
import { SecureCodingDashboardPanel } from './ui/dashboardProvider';

export function activate(context: vscode.ExtensionContext) {
  const diagnostics = vscode.languages.createDiagnosticCollection('secureCodeCoach');
  context.subscriptions.push(diagnostics);

  // ✅ Load function DB
  const workspaceFolders = vscode.workspace.workspaceFolders;
  if (workspaceFolders && workspaceFolders.length > 0) {
    loadFunctionDB(workspaceFolders[0].uri.fsPath);
  } else {
    vscode.window.showErrorMessage('Secure Code Coach: No workspace detected. Please open a folder.');
  }

  // ✅ Analyze active document if it's C/C++
  const analyze = (doc: vscode.TextDocument) => {
    if (doc.languageId === 'c' || doc.languageId === 'cpp') {
      analyzeDocument(doc, diagnostics);
    }
  };

  if (vscode.window.activeTextEditor) {
    analyze(vscode.window.activeTextEditor.document);
  }

  // ✅ Re-analyze on open/change
  context.subscriptions.push(
    vscode.workspace.onDidOpenTextDocument(analyze),
    vscode.workspace.onDidChangeTextDocument(e => analyze(e.document)),
    vscode.workspace.onDidCloseTextDocument(doc => diagnostics.delete(doc.uri))
  );

  // ✅ Register Code Actions
  context.subscriptions.push(
    vscode.languages.registerCodeActionsProvider(
      ['c', 'cpp'],
      new FunctionCodeActionProvider(),
      { providedCodeActionKinds: FunctionCodeActionProvider.providedCodeActionKinds }
    )
  );

  // ✅ Hover Info
  context.subscriptions.push(
    vscode.languages.registerHoverProvider(['c', 'cpp'], new FunctionHoverProvider())
  );

  // ✅ Inline Ghost Suggestions
  const ghostTextProvider = new FunctionInlineProvider();
  context.subscriptions.push(
    vscode.languages.registerInlineCompletionItemProvider({ language: 'c' }, ghostTextProvider),
    vscode.languages.registerInlineCompletionItemProvider({ language: 'cpp' }, ghostTextProvider)
  );

  // ✅ AI Query Command
  context.subscriptions.push(
    vscode.commands.registerCommand('secureCodeCoach.askAI', async () => {
      const input = await vscode.window.showInputBox({
        prompt: 'Ask Secure Code Coach (e.g., "Why is gets unsafe?")',
        placeHolder: 'e.g., What’s a safe alternative to strcpy?'
      });
      if (input) {
        const answer = await askAISecureCodeCoach(input);
        vscode.window.showInformationMessage(answer, { modal: true });
      }
    })
  );

  // ✅ Explanation popup
  context.subscriptions.push(
    vscode.commands.registerCommand('secureCodeCoach.showExplanation', (message: string) => {
      vscode.window.showInformationMessage(message, { modal: true });
    })
  );

  // ✅ Fix Preview Webview
  context.subscriptions.push(
    vscode.commands.registerCommand('secureCodeCoach.showFixPreview', (funcName: string, suggestion: string) => {
      SecureFixPreviewPanel.show(funcName, suggestion);
    })
  );

  // ✅ Dashboard
  context.subscriptions.push(
    vscode.commands.registerCommand('secureCodeCoach.showDashboard', () => {
      SecureCodingDashboardPanel.show(context.extensionUri);
    })
  );

  // ✅ Track Fix
  context.subscriptions.push(
    vscode.commands.registerCommand('secureCodeCoach.trackFix', () => {
      incrementFixedCount();
    })
  );
}
