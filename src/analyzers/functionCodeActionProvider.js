"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.FunctionCodeActionProvider = void 0;
var vscode = require("vscode");
var path = require("path");
var fs = require("fs");
// Load the same JSON DB you use for diagnostics
var dbPath = path.join(__dirname, '../../function_db.json');
var functionDB = JSON.parse(fs.readFileSync(dbPath, 'utf8'));
var FunctionCodeActionProvider = /** @class */ (function () {
    function FunctionCodeActionProvider() {
    }
    FunctionCodeActionProvider.prototype.provideCodeActions = function (document, range, context) {
        var actions = [];
        for (var _i = 0, _a = context.diagnostics; _i < _a.length; _i++) {
            var diagnostic = _a[_i];
            // Match messages of form: "⚠️ strcpy is Unsafe..." to extract function name
            var m = diagnostic.message.match(/⚠️ (\w+) is/);
            if (!m)
                continue;
            var funcName = m[1];
            var info = functionDB[funcName];
            if (!info)
                continue;
            // Create a QuickFix action
            var title = "Replace '".concat(funcName, "' with '").concat(info.suggestion, "'");
            var fix = new vscode.CodeAction(title, vscode.CodeActionKind.QuickFix);
            fix.diagnostics = [diagnostic];
            fix.isPreferred = true;
            // Replace only the function name (keep the parentheses)
            var edit = new vscode.WorkspaceEdit();
            edit.replace(document.uri, new vscode.Range(range.start.line, diagnostic.range.start.character, range.start.line, diagnostic.range.start.character + funcName.length), info.suggestion);
            fix.edit = edit;
            actions.push(fix);
        }
        return actions;
    };
    // We only provide quick fixes
    FunctionCodeActionProvider.providedCodeActionKinds = [
        vscode.CodeActionKind.QuickFix
    ];
    return FunctionCodeActionProvider;
}());
exports.FunctionCodeActionProvider = FunctionCodeActionProvider;
