import * as vscode from 'vscode';

export class SecureFixPreviewPanel {
  public static show(funcName: string, suggestion: string) {
    const panel = vscode.window.createWebviewPanel(
      'secureFixPreview',
      `Secure Fix for ${funcName}`,
      vscode.ViewColumn.One,
      {
        enableScripts: true,
        retainContextWhenHidden: true
      }
    );

    panel.webview.html = this.getHtmlContent(funcName, suggestion);
  }

  private static getHtmlContent(funcName: string, suggestion: string): string {
    const escapedFunc = this.escapeHtml(funcName);
    const escapedSuggestion = this.escapeHtml(suggestion);

    return `
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8">
        <title>Secure Fix Preview</title>
        <style>
          body {
            font-family: sans-serif;
            padding: 20px;
            background: #1e1e1e;
            color: #d4d4d4;
          }
          h2 {
            color: #00ffae;
          }
          pre {
            background-color: #252526;
            padding: 10px;
            border-radius: 6px;
            overflow-x: auto;
            white-space: pre-wrap;
            font-family: monospace;
            color: #9cdcfe;
          }
          button {
            background-color: #007acc;
            border: none;
            color: white;
            padding: 8px 12px;
            text-align: center;
            border-radius: 4px;
            font-size: 14px;
            cursor: pointer;
            margin-top: 10px;
          }
        </style>
      </head>
      <body>
        <h2>🔐 Secure Alternative for <code>${escapedFunc}</code></h2>
        <p>Replace <strong>${escapedFunc}</strong> with the following safer alternative:</p>
        <pre id="code">${escapedSuggestion}</pre>
        <button onclick="copyCode()">📋 Copy Suggestion</button>

        <script>
          function copyCode() {
            const code = document.getElementById('code').innerText;
            navigator.clipboard.writeText(code).then(() => {
              alert("✅ Copied to clipboard!");
            });
          }
        </script>
      </body>
      </html>
    `;
  }

  private static escapeHtml(unsafe: string): string {
    return unsafe
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }
}
