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
exports.FunctionHoverProvider = void 0;
const vscode = __importStar(require("vscode"));
const functionAnalyzer_1 = require("./functionAnalyzer");
const aiHelper_1 = require("./aiHelper");
class FunctionHoverProvider {
    provideHover(document, position, _token) {
        const range = document.getWordRangeAtPosition(position);
        if (!range)
            return;
        const word = document.getText(range);
        const funcInfo = (0, functionAnalyzer_1.getFunctionDB)()[word];
        if (!funcInfo)
            return;
        const markdown = new vscode.MarkdownString();
        markdown.isTrusted = true;
        //  Details
        markdown.appendMarkdown(`### 🚨 ${word}()\n`);
        markdown.appendMarkdown(`**Risk Level:** ${funcInfo.risk || 'Unknown'}\n\n`);
        markdown.appendMarkdown(`**Time Complexity:** ${funcInfo.complexity || 'N/A'}\n\n`);
        markdown.appendMarkdown(`**Space Complexity:** ${funcInfo.spaceComplexity || 'N/A'}\n\n`);
        markdown.appendMarkdown(`**Description:** ${funcInfo.description || 'No description.'}\n\n`);
        if (funcInfo.suggestion && funcInfo.suggestion !== '—') {
            markdown.appendMarkdown(`**✅ Suggested Alternative:** \`${funcInfo.suggestion}\`\n\n`);
        }
        //  AI Explanation
        const aiExplanation = (0, aiHelper_1.getAIExplanation)(word, funcInfo.description ?? '', funcInfo.suggestion ?? '');
        markdown.appendMarkdown(`---\n${aiExplanation}\n\n`);
        //  Link
        if (funcInfo.docsLink) {
            markdown.appendMarkdown(`[📘 Learn More](${funcInfo.docsLink})`);
        }
        return new vscode.Hover(markdown, range);
    }
}
exports.FunctionHoverProvider = FunctionHoverProvider;
//# sourceMappingURL=functionHoverProvider.js.map