import { ValidationIssue, Location } from '../types';
export declare class IssueCollector {
    private issues;
    warn(message: string, location?: Location, code?: string): void;
    error(message: string, location?: Location, code?: string): void;
    getIssues(): ValidationIssue[];
    hasErrors(): boolean;
    clear(): void;
}
//# sourceMappingURL=IssueCollector.d.ts.map