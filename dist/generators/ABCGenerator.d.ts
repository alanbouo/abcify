import { Score } from '../ir/Score';
import { IssueCollector } from '../ir/IssueCollector';
export declare class ABCGenerator {
    private issues;
    private scoreDivisions;
    constructor(issues?: IssueCollector);
    generate(score: Score): string;
    getIssues(): ReturnType<IssueCollector['getIssues']>;
    private formatKey;
    private formatTime;
    private generateBody;
    private formatElement;
    private formatNote;
    private formatRest;
    private formatChord;
    private formatBarline;
    private formatDuration;
}
//# sourceMappingURL=ABCGenerator.d.ts.map