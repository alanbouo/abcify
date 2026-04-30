import { ValidationIssue, NotationConverter } from './types';
export declare class ABCConverter implements NotationConverter {
    private issues;
    private musicXMLParser;
    private abcParser;
    private abcGenerator;
    private musicXMLGenerator;
    constructor();
    toABC(musicXML: string): Promise<string>;
    toMusicXML(abc: string): Promise<string>;
    validate(abc: string): {
        valid: boolean;
        issues: ValidationIssue[];
    };
    private validateAgainstRestrictions;
}
//# sourceMappingURL=converter.d.ts.map