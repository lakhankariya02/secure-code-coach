"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.activate = activate;
var vscode = require("vscode");
var functionAnalyzer_1 = require("./analyzers/functionAnalyzer");
var functionCodeActionProvider_1 = require("./analyzers/functionCodeActionProvider");
function activate(context) {
    var diagnostics = vscode.languages.createDiagnosticCollection('secureCodeCoach');
    context.subscriptions.push(diagnostics);
    var analyze = function (doc) {
        return (0, functionAnalyzer_1.analyzeDocument)(doc, diagnostics);
    };
    if (vscode.window.activeTextEditor) {
        analyze(vscode.window.activeTextEditor.document);
    }
    context.subscriptions.push(vscode.workspace.onDidOpenTextDocument(analyze), vscode.workspace.onDidChangeTextDocument(function (e) { return analyze(e.document); }));
    // ▶️ Register Quick Fix provider for C & C++
    context.subscriptions.push(vscode.languages.registerCodeActionsProvider(['c', 'cpp'], new functionCodeActionProvider_1.FunctionCodeActionProvider(), { providedCodeActionKinds: functionCodeActionProvider_1.FunctionCodeActionProvider.providedCodeActionKinds }));
}
