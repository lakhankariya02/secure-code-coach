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
exports.SecureFixPreviewPanel = void 0;
const vscode = __importStar(require("vscode"));
class SecureFixPreviewPanel {
    static show(funcName, suggestion) {
        const panel = vscode.window.createWebviewPanel('secureFixPreview', `Secure Fix for ${funcName}`, vscode.ViewColumn.One, {
            enableScripts: true,
            retainContextWhenHidden: true
        });
        panel.webview.html = this.getHtmlContent(funcName, suggestion);
    }
    static getHtmlContent(funcName, suggestion) {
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
    static escapeHtml(unsafe) {
        return unsafe
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#039;");
    }
}
exports.SecureFixPreviewPanel = SecureFixPreviewPanel;
//# sourceMappingURL=SecureFixPreviewPanel.js.map