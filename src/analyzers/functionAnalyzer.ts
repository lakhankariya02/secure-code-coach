import * as vscode from 'vscode';
import * as fs from 'fs';
import * as path from 'path';
import { getAIExplanation, estimateSeverity } from './aiHelper';

interface FunctionInfo {
  docsLink?: string;
  suggestion: string;
  description?: string;
  risk?: string;
  complexity?: string;
  spaceComplexity?: string;
}

let functionDB: Record<string, FunctionInfo> = {};

// 📊 Metrics
let metrics = {
  scannedCount: 0,
  unsafeCount: 0,
  fixedCount: 0
};

// ✅ Load function database
export function loadFunctionDB(workspaceRoot: string) {
  const dbPath = path.join(workspaceRoot, 'function_db.json');
  try {
    const data = fs.readFileSync(dbPath, 'utf8');
    functionDB = JSON.parse(data);
    console.log(`✅ Function DB loaded: ${Object.keys(functionDB).length} entries.`);
  } catch (error) {
    vscode.window.showErrorMessage('Secure Code Coach: Failed to load function database.');
    console.error('❌ Failed to load function DB:', error);
  }
}

export function getFunctionDB() {
  return functionDB;
}

export function getMetrics() {
  return metrics;
}

export function incrementFixedCount() {
  metrics.fixedCount++;
}

//  Analyze document and create diagnostics
export function analyzeDocument(doc: vscode.TextDocument, diagnostics: vscode.DiagnosticCollection) {
  if (doc.languageId !== 'c' && doc.languageId !== 'cpp') {
    diagnostics.delete(doc.uri);
    return;
  }

  const issues: vscode.Diagnostic[] = [];
  const text = doc.getText();

  metrics.scannedCount = 0;
  metrics.unsafeCount = 0;

  for (const funcName of Object.keys(functionDB)) {
    const regex = new RegExp(`\\b${funcName}\\s*\\(`, 'g');
    let match: RegExpExecArray | null;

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

      const explanation = getAIExplanation(funcName, description, suggestion);
      const severityScore = estimateSeverity(risk, description);

      const diagnostic = new vscode.Diagnostic(
        range,
        `⚠️ ${funcName} is unsafe (Severity: ${severityScore}/100).\n${explanation}`,
        vscode.DiagnosticSeverity.Warning
      );
      diagnostic.source = 'Secure Code Coach';
      diagnostic.code = `secure-code-${funcName}`;

      issues.push(diagnostic);
    }
  }

  diagnostics.set(doc.uri, issues);
}
