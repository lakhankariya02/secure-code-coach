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
exports.FunctionCodeActionProvider = void 0;
const vscode = __importStar(require("vscode"));
const functionAnalyzer_1 = require("./functionAnalyzer");
const aiHelper_1 = require("./aiHelper");
class FunctionCodeActionProvider {
    provideCodeActions(document, _range, context, _token) {
        const actions = [];
        const db = (0, functionAnalyzer_1.getFunctionDB)();
        for (const diagnostic of context.diagnostics) {
            if (!diagnostic.code || typeof diagnostic.code !== 'string' || !diagnostic.code.startsWith('secure-code-')) {
                continue;
            }
            const funcName = diagnostic.code.replace('secure-code-', '');
            const info = db[funcName];
            if (!info)
                continue;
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
            const explanation = (0, aiHelper_1.getAIExplanation)(funcName, info.description ?? '', info.suggestion ?? '');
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
exports.FunctionCodeActionProvider = FunctionCodeActionProvider;
FunctionCodeActionProvider.providedCodeActionKinds = [vscode.CodeActionKind.QuickFix];
//# sourceMappingURL=functionCodeActionProvider.js.map