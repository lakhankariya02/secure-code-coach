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
exports.activate = activate;
const vscode = __importStar(require("vscode"));
const functionAnalyzer_1 = require("./analyzers/functionAnalyzer");
const functionCodeActionProvider_1 = require("./analyzers/functionCodeActionProvider");
const functionHoverProvider_1 = require("./analyzers/functionHoverProvider");
const aiHelper_1 = require("./analyzers/aiHelper");
const SecureFixPreviewPanel_1 = require("./ui/SecureFixPreviewPanel");
const functionInlineProvider_1 = require("./analyzers/functionInlineProvider");
const dashboardProvider_1 = require("./ui/dashboardProvider");
function activate(context) {
    const diagnostics = vscode.languages.createDiagnosticCollection('secureCodeCoach');
    context.subscriptions.push(diagnostics);
    // ✅ Load function DB
    const workspaceFolders = vscode.workspace.workspaceFolders;
    if (workspaceFolders && workspaceFolders.length > 0) {
        (0, functionAnalyzer_1.loadFunctionDB)(workspaceFolders[0].uri.fsPath);
    }
    else {
        vscode.window.showErrorMessage('Secure Code Coach: No workspace detected. Please open a folder.');
    }
    // ✅ Analyze active document if it's C/C++
    const analyze = (doc) => {
        if (doc.languageId === 'c' || doc.languageId === 'cpp') {
            (0, functionAnalyzer_1.analyzeDocument)(doc, diagnostics);
        }
    };
    if (vscode.window.activeTextEditor) {
        analyze(vscode.window.activeTextEditor.document);
    }
    // ✅ Re-analyze on open/change
    context.subscriptions.push(vscode.workspace.onDidOpenTextDocument(analyze), vscode.workspace.onDidChangeTextDocument(e => analyze(e.document)), vscode.workspace.onDidCloseTextDocument(doc => diagnostics.delete(doc.uri)));
    // ✅ Register Code Actions
    context.subscriptions.push(vscode.languages.registerCodeActionsProvider(['c', 'cpp'], new functionCodeActionProvider_1.FunctionCodeActionProvider(), { providedCodeActionKinds: functionCodeActionProvider_1.FunctionCodeActionProvider.providedCodeActionKinds }));
    // ✅ Hover Info
    context.subscriptions.push(vscode.languages.registerHoverProvider(['c', 'cpp'], new functionHoverProvider_1.FunctionHoverProvider()));
    // ✅ Inline Ghost Suggestions
    const ghostTextProvider = new functionInlineProvider_1.FunctionInlineProvider();
    context.subscriptions.push(vscode.languages.registerInlineCompletionItemProvider({ language: 'c' }, ghostTextProvider), vscode.languages.registerInlineCompletionItemProvider({ language: 'cpp' }, ghostTextProvider));
    // ✅ AI Query Command
    context.subscriptions.push(vscode.commands.registerCommand('secureCodeCoach.askAI', async () => {
        const input = await vscode.window.showInputBox({
            prompt: 'Ask Secure Code Coach (e.g., "Why is gets unsafe?")',
            placeHolder: 'e.g., What’s a safe alternative to strcpy?'
        });
        if (input) {
            const answer = await (0, aiHelper_1.askAISecureCodeCoach)(input);
            vscode.window.showInformationMessage(answer, { modal: true });
        }
    }));
    // ✅ Explanation popup
    context.subscriptions.push(vscode.commands.registerCommand('secureCodeCoach.showExplanation', (message) => {
        vscode.window.showInformationMessage(message, { modal: true });
    }));
    // ✅ Fix Preview Webview
    context.subscriptions.push(vscode.commands.registerCommand('secureCodeCoach.showFixPreview', (funcName, suggestion) => {
        SecureFixPreviewPanel_1.SecureFixPreviewPanel.show(funcName, suggestion);
    }));
    // ✅ Dashboard
    context.subscriptions.push(vscode.commands.registerCommand('secureCodeCoach.showDashboard', () => {
        dashboardProvider_1.SecureCodingDashboardPanel.show(context.extensionUri);
    }));
    // ✅ Track Fix
    context.subscriptions.push(vscode.commands.registerCommand('secureCodeCoach.trackFix', () => {
        (0, functionAnalyzer_1.incrementFixedCount)();
    }));
}
//# sourceMappingURL=extension.js.map