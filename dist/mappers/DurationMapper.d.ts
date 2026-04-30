export declare class DurationMapper {
    private static readonly TYPE_TO_ABC;
    private static readonly ABC_TO_TYPE;
    static durationToABC(type: string, dots: number, isTied: boolean): {
        abc: string;
        tie: boolean;
    };
    static abcToDuration(abc: string): {
        type: string;
        dots: number;
        tie: boolean;
    };
}
//# sourceMappingURL=DurationMapper.d.ts.map