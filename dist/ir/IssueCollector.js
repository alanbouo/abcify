"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.IssueCollector = void 0;
class IssueCollector {
    constructor() {
        this.issues = [];
    }
    warn(message, location, code) {
        this.issues.push({
            severity: 'warning',
            message,
            location,
            code,
        });
    }
    error(message, location, code) {
        this.issues.push({
            severity: 'error',
            message,
            location,
            code,
        });
    }
    getIssues() {
        return [...this.issues];
    }
    hasErrors() {
        return this.issues.some(i => i.severity === 'error');
    }
    clear() {
        this.issues = [];
    }
}
exports.IssueCollector = IssueCollector;
//# sourceMappingURL=IssueCollector.js.map