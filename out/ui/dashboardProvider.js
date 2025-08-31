"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.SecureCodingDashboardPanel = void 0;
const vscode = __importStar(require("vscode"));
const functionAnalyzer_1 = require("../analyzers/functionAnalyzer");
class SecureCodingDashboardPanel {
    static show(extensionUri) {
        const metrics = (0, functionAnalyzer_1.getMetrics)();
        if (this.currentPanel) {
            this.currentPanel.reveal(vscode.ViewColumn.Two);
        }
        else {
            this.currentPanel = vscode.window.createWebviewPanel('secureCodingDashboard', '📊 Secure Coding Dashboard', vscode.ViewColumn.Two, { enableScripts: true });
            this.currentPanel.onDidDispose(() => {
                this.currentPanel = undefined;
            });
        }
        const fixRatio = metrics.scannedCount === 0
            ? '0%'
            : ((metrics.fixedCount / metrics.unsafeCount) * 100).toFixed(1) + '%';
        this.currentPanel.webview.html = this.getHtmlContent(metrics, fixRatio);
    }
    static getHtmlContent(metrics, fixRatio) {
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
exports.SecureCodingDashboardPanel = SecureCodingDashboardPanel;
//# sourceMappingURL=dashboardProvider.js.map