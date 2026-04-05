// Internal Representation (IR) for normalized score format
// Serves as the hub between MusicXML and ABC formats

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
  divisions: number; // pulses per quarter note (MusicXML standard)
}

export interface Clef {
  sign: 'G' | 'F';
  line: number;
}

export interface KeySignature {
  fifths: number; // -7 to +7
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
  duration: number; // in divisions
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
  alter?: number; // -1, 0, 1 for flat, natural, sharp
}

export interface Rest extends BaseElement {
  type: 'rest';
}

export interface Chord extends BaseElement {
  type: 'chord';
  notes: Note[]; // All notes have same duration, sorted by pitch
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

// Tuplet grouping
export interface Tuplet {
  notes: Note[];
  actualNotes: number;
  normalNotes: number;
}
