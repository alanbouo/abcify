export declare class KeySignatureMapper {
    private static readonly FIFTHS_TO_KEY;
    static fifthsToABC(fifths: number, mode?: 'major' | 'minor'): string;
    static abcToFifths(abcKey: string): {
        fifths: number;
        mode: 'major' | 'minor';
    };
    private static getRelativeMinor;
}
//# sourceMappingURL=KeySignatureMapper.d.ts.map