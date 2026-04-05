import { ValidationIssue, Location } from '../types';

export class IssueCollector {
  private issues: ValidationIssue[] = [];

  warn(message: string, location?: Location, code?: string): void {
    this.issues.push({
      severity: 'warning',
      message,
      location,
      code,
    });
  }

  error(message: string, location?: Location, code?: string): void {
    this.issues.push({
      severity: 'error',
      message,
      location,
      code,
    });
  }

  getIssues(): ValidationIssue[] {
    return [...this.issues];
  }

  hasErrors(): boolean {
    return this.issues.some(i => i.severity === 'error');
  }

  clear(): void {
    this.issues = [];
  }
}
