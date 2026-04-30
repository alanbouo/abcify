import { Score } from '../ir/Score';
import { IssueCollector } from '../ir/IssueCollector';
import { ValidationIssue } from '../types';
export declare class ABCParser {
    private issues;
    private currentMeasure;
    constructor(issues?: IssueCollector);
    parse(abcString: string): Score;
    getIssues(): ValidationIssue[];
    private parseInternal;
    private parseHeader;
    private parseKeySignature;
    private parseTimeSignature;
    private parseClef;
    private parseBody;
    private parseMeasureContent;
    private tokenize;
    private parseToken;
    private parseNote;
    private parseRest;
    private parseChord;
    private parseGraceNote;
    private parseDuration;
    private pitchToMidi;
    private generateId;
}
//# sourceMappingURL=ABCParser.d.ts.map