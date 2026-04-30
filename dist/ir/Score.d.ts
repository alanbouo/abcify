export interface Score {
    version: '1.0';
    title?: string;
    composer?: string;
    measures: Measure[];
    attributes: ScoreAttributes;
}
export interface ScoreAttributes {
    clef: Clef;
    key: KeySignature;
    time: TimeSignature;
    divisions: number;
}
export interface Clef {
    sign: 'G' | 'F';
    line: number;
}
export interface KeySignature {
    fifths: number;
    mode: 'major' | 'minor';
}
export interface TimeSignature {
    beats: number;
    beatType: number;
    symbol?: 'common' | 'cut';
}
export interface Measure {
    number: number;
    elements: MeasureElement[];
}
export type MeasureElement = Note | Rest | Chord | Barline;
export interface BaseElement {
    id: string;
    duration: number;
    voice: number;
}
export interface Note extends BaseElement {
    type: 'note';
    pitch: Pitch;
    accidental?: 'sharp' | 'flat' | 'natural';
    tie?: 'start' | 'stop' | 'continue';
    slur?: 'start' | 'stop' | 'continue';
    articulations?: Articulation[];
    ornaments?: Ornament[];
    grace?: boolean;
}
export interface Pitch {
    step: 'C' | 'D' | 'E' | 'F' | 'G' | 'A' | 'B';
    octave: number;
    alter?: number;
}
export interface Rest extends BaseElement {
    type: 'rest';
}
export interface Chord extends BaseElement {
    type: 'chord';
    notes: Note[];
}
export interface Barline {
    type: 'barline';
    barStyle: 'regular' | 'dotted' | 'dashed' | 'heavy' | 'light-heavy' | 'heavy-light' | 'repeat-start' | 'repeat-end' | 'repeat-both';
    ending?: {
        number: number;
        type: 'start' | 'stop' | 'discontinue';
    };
    voice: number;
    id: string;
}
export type Articulation = 'staccato' | 'accent' | 'tenuto';
export type Ornament = 'trill' | 'mordent';
export interface Tuplet {
    notes: Note[];
    actualNotes: number;
    normalNotes: number;
}
//# sourceMappingURL=Score.d.ts.map