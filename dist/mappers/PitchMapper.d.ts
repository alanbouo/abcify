export declare class PitchMapper {
    private static readonly MIN_MIDI;
    private static readonly MAX_MIDI;
    static midiToABC(midiNote: number, alter?: number): string;
    static abcToMidi(abcPitch: string): {
        midiNote: number;
        alter: number;
    };
}
//# sourceMappingURL=PitchMapper.d.ts.map