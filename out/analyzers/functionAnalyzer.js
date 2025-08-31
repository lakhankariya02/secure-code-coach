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
exports.loadFunctionDB = loadFunctionDB;
exports.getFunctionDB = getFunctionDB;
exports.getMetrics = getMetrics;
exports.incrementFixedCount = incrementFixedCount;
exports.analyzeDocument = analyzeDocument;
const vscode = __importStar(require("vscode"));
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
const aiHelper_1 = require("./aiHelper");
let functionDB = {};
// 📊 Metrics
let metrics = {
    scannedCount: 0,
    unsafeCount: 0,
    fixedCount: 0
};
// ✅ Load function database
function loadFunctionDB(workspaceRoot) {
    const dbPath = path.join(workspaceRoot, 'function_db.json');
    try {
        const data = fs.readFileSync(dbPath, 'utf8');
        functionDB = JSON.parse(data);
        console.log(`✅ Function DB loaded: ${Object.keys(functionDB).length} entries.`);
    }
    catch (error) {
        vscode.window.showErrorMessage('Secure Code Coach: Failed to load function database.');
        console.error('❌ Failed to load function DB:', error);
    }
}
function getFunctionDB() {
    return functionDB;
}
function getMetrics() {
    return metrics;
}
function incrementFixedCount() {
    metrics.fixedCount++;
}
//  Analyze document and create diagnostics
function analyzeDocument(doc, diagnostics) {
    if (doc.languageId !== 'c' && doc.languageId !== 'cpp') {
        diagnostics.delete(doc.uri);
        return;
    }
    const issues = [];
    const text = doc.getText();
    metrics.scannedCount = 0;
    metrics.unsafeCount = 0;
    for (const funcName of Object.keys(functionDB)) {
        const regex = new RegExp(`\\b${funcName}\\s*\\(`, 'g');
        let match;
        while ((match = regex.exec(text))) {
            metrics.scannedCount++;
            metrics.unsafeCount++;
            const startPos = doc.positionAt(match.index);
            const endPos = doc.positionAt(match.index + funcName.length);
            const range = new vscode.Range(startPos, endPos);
            const info = functionDB[funcName];
            const description = info.description || 'No description available.';
            const suggestion = info.suggestion || 'No suggestion available.';
            const risk = info.risk || 'Medium';
            const explanation = (0, aiHelper_1.getAIExplanation)(funcName, description, suggestion);
            const severityScore = (0, aiHelper_1.estimateSeverity)(risk, description);
            const diagnostic = new vscode.Diagnostic(range, `⚠️ ${funcName} is unsafe (Severity: ${severityScore}/100).\n${explanation}`, vscode.DiagnosticSeverity.Warning);
            diagnostic.source = 'Secure Code Coach';
            diagnostic.code = `secure-code-${funcName}`;
            issues.push(diagnostic);
        }
    }
    diagnostics.set(doc.uri, issues);
}
//# sourceMappingURL=functionAnalyzer.js.map