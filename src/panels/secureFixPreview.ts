import * as vscode from 'vscode';

export class SecureFixPreviewPanel {
  public static currentPanel: SecureFixPreviewPanel | undefined;
  private readonly panel: vscode.WebviewPanel;
  private readonly extensionUri: vscode.Uri;

  private constructor(panel: vscode.WebviewPanel, extensionUri: vscode.Uri, htmlContent: string) {
    this.panel = panel;
    this.extensionUri = extensionUri;

    this.panel.webview.html = htmlContent;

    this.panel.onDidDispose(() => {
      SecureFixPreviewPanel.currentPanel = undefined;
    });
  }

  public static show(extensionUri: vscode.Uri, funcName: string, original: string, suggestion: string, explanation: string) {
    const htmlContent = this.getHtml(funcName, original, suggestion, explanation);

    const panel = vscode.window.createWebviewPanel(
      'secureFixPreview',
      `Secure Fix Preview: ${funcName}`,
      vscode.ViewColumn.One,
      { enableScripts: true }
    );

    SecureFixPreviewPanel.currentPanel = new SecureFixPreviewPanel(panel, extensionUri, htmlContent);
  }

  private static getHtml(funcName: string, original: string, suggestion: string, explanation: string): string {
    return `
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8">
        <style>
          body { font-family: sans-serif; padding: 16px; }
          code-block {
            background-color: #f0f0f0;
            padding: 12px;
            border-radius: 5px;
            display: block;
            font-family: monospace;
            margin-bottom: 20px;
          }
          h2 { color: #007acc; }
        </style>
      </head>
      <body>
        <h2>🔐 Secure Fix Preview for <code>${funcName}</code></h2>

        <h3>🚨 Original Usage:</h3>
        <code-block>${original}</code-block>

        <h3>✅ Suggested Fix:</h3>
        <code-block>${suggestion}</code-block>

        <h3>💡 Explanation:</h3>
        <p>${explanation}</p>
      </body>
      </html>
    `;
  }
}
