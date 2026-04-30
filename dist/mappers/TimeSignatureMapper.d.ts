export declare class TimeSignatureMapper {
    private static readonly SUPPORTED;
    static toABC(beats: number, beatType: number, symbol?: string): string;
    static fromABC(abc: string): {
        beats: number;
        beatType: number;
        symbol?: string;
    };
}
//# sourceMappingURL=TimeSignatureMapper.d.ts.map