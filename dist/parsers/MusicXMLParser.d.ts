import { Score } from '../ir/Score';
import { IssueCollector } from '../ir/IssueCollector';
import { ValidationIssue } from '../types';
export declare class MusicXMLParser {
    private issues;
    constructor(issues?: IssueCollector);
    parse(xmlString: string): Score;
    getIssues(): ValidationIssue[];
    private convertToIR;
    private extractAttributes;
    private convertMeasure;
    private convertNote;
    private createChord;
    private convertBarline;
    private convertTie;
    private pitchToMidi;
    private generateId;
}
//# sourceMappingURL=MusicXMLParser.d.ts.map