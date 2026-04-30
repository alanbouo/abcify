import { Score } from '../ir/Score';
import { IssueCollector } from '../ir/IssueCollector';
export declare class MusicXMLGenerator {
    private issues;
    private scoreDivisions;
    constructor(issues?: IssueCollector);
    generate(score: Score): string;
    getIssues(): ReturnType<IssueCollector['getIssues']>;
    private generateMeasure;
    private generateAttributes;
    private generateElement;
    private generateNote;
    private generateRest;
    private generateChord;
    private generateBarline;
    private durationToTypeAndDot;
    private escapeXml;
}
//# sourceMappingURL=MusicXMLGenerator.d.ts.map