import * as vscode from 'vscode';
import { getMetrics } from '../analyzers/functionAnalyzer';

export class SecureCodingDashboardPanel {
  public static currentPanel: vscode.WebviewPanel | undefined;

  public static show(extensionUri: vscode.Uri) {
    const metrics = getMetrics();

    if (this.currentPanel) {
      this.currentPanel.reveal(vscode.ViewColumn.Two);
    } else {
      this.currentPanel = vscode.window.createWebviewPanel(
        'secureCodingDashboard',
        '📊 Secure Coding Dashboard',
        vscode.ViewColumn.Two,
        { enableScripts: true }
      );

      this.currentPanel.onDidDispose(() => {
        this.currentPanel = undefined;
      });
    }

    const fixRatio = metrics.scannedCount === 0
      ? '0%'
      : ((metrics.fixedCount / metrics.unsafeCount) * 100).toFixed(1) + '%';

    this.currentPanel.webview.html = this.getHtmlContent(metrics, fixRatio);
  }

  private static getHtmlContent(metrics: any, fixRatio: string): string {
    return `
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8">
        <title>Secure Coding Dashboard</title>
        <style>
          body {
            font-family: sans-serif;
            padding: 20px;
            background: #1e1e1e;
            color: #d4d4d4;
          }
          h1 {
            color: #00ffae;
          }
          .stat {
            background: #252526;
            padding: 15px;
            margin: 10px 0;
            border-radius: 8px;
            font-size: 18px;
            color: #9cdcfe;
          }
        </style>
      </head>
      <body>
        <h1>🔐 Secure Coding Dashboard</h1>
        <div class="stat">🔍 Total Functions Scanned: <strong>${metrics.scannedCount}</strong></div>
        <div class="stat">⚠️ Unsafe Functions Found: <strong>${metrics.unsafeCount}</strong></div>
        <div class="stat">✅ Fixes Applied: <strong>${metrics.fixedCount}</strong></div>
        <div class="stat">📈 Fix Ratio: <strong>${fixRatio}</strong></div>
      </body>
      </html>
    `;
  }
}
