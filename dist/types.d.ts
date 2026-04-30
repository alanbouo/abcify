export interface Location {
    measure: number;
    voice?: number;
    position?: number;
}
export declare class ConversionError extends Error {
    code: string;
    location?: Location;
    element?: string;
    description: string;
    constructor(code: string, description: string, location?: Location, element?: string);
}
export interface ValidationIssue {
    severity: 'warning' | 'error';
    message: string;
    code?: string;
    location?: Location;
}
export interface NotationConverter {
    toABC(musicXML: string): Promise<string>;
    toMusicXML(abc: string): Promise<string>;
    validate(abc: string): {
        valid: boolean;
        issues: ValidationIssue[];
    };
}
//# sourceMappingURL=types.d.ts.map