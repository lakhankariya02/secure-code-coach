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
exports.FunctionInlineProvider = void 0;
const vscode = __importStar(require("vscode"));
const functionAnalyzer_1 = require("./functionAnalyzer");
class FunctionInlineProvider {
    provideInlineCompletionItems(document, position, _context, _token) {
        const line = document.lineAt(position).text.substring(0, position.character);
        const db = (0, functionAnalyzer_1.getFunctionDB)();
        const suggestions = [];
        for (const funcName of Object.keys(db)) {
            if (line.endsWith(funcName + '(')) {
                const info = db[funcName];
                const suggestion = info.suggestion || 'safer_alternative';
                const risk = info.risk || 'Medium';
                const complexity = info.complexity || 'Unknown';
                const ghostText = ` // ⚠️ ${funcName} is unsafe! Suggest: ${suggestion} | Risk: ${risk} | Time: ${complexity}`;
                const range = new vscode.Range(position, position);
                suggestions.push(new vscode.InlineCompletionItem(ghostText, range));
                break; // Only one match needed
            }
        }
        return { items: suggestions };
    }
}
exports.FunctionInlineProvider = FunctionInlineProvider;
//# sourceMappingURL=functionInlineProvider.js.map