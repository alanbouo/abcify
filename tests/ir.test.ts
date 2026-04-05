import {
  Score,
  Measure,
  Note,
  Rest,
  Chord,
  Barline,
  Pitch,
  Clef,
  KeySignature,
  TimeSignature,
} from '../src/ir/Score';

describe('IR Types', () => {
  it('should create a valid Score structure', () => {
    const score: Score = {
      version: '1.0',
      title: 'Test Score',
      measures: [],
      attributes: {
        clef: { sign: 'G', line: 2 },
        key: { fifths: 0, mode: 'major' },
        time: { beats: 4, beatType: 4 },
        divisions: 480,
      },
    };

    expect(score.version).toBe('1.0');
    expect(score.attributes.key.fifths).toBe(0);
  });

  it('should create a measure with notes', () => {
    const note: Note = {
      type: 'note',
      id: 'n1',
      duration: 480,
      voice: 0,
      pitch: { step: 'C', octave: 4 },
    };

    const measure: Measure = {
      number: 1,
      elements: [note],
    };

    expect(measure.number).toBe(1);
    expect(measure.elements.length).toBe(1);
    expect(measure.elements[0].type).toBe('note');
  });

  it('should create a chord with multiple notes', () => {
    const chord: Chord = {
      type: 'chord',
      id: 'c1',
      duration: 480,
      voice: 0,
      notes: [
        { type: 'note', id: 'n1', duration: 480, voice: 0, pitch: { step: 'C', octave: 4 } },
        { type: 'note', id: 'n2', duration: 480, voice: 0, pitch: { step: 'E', octave: 4 } },
        { type: 'note', id: 'n3', duration: 480, voice: 0, pitch: { step: 'G', octave: 4 } },
      ],
    };

    expect(chord.notes.length).toBe(3);
    expect(chord.notes[0].pitch.step).toBe('C');
    expect(chord.notes[1].pitch.step).toBe('E');
    expect(chord.notes[2].pitch.step).toBe('G');
  });

  it('should create a rest', () => {
    const rest: Rest = {
      type: 'rest',
      id: 'r1',
      duration: 480,
      voice: 0,
    };

    expect(rest.type).toBe('rest');
    expect(rest.duration).toBe(480);
  });

  it('should create various barlines', () => {
    const barlines: Barline[] = [
      { type: 'barline', id: 'b1', barStyle: 'regular', voice: 0 },
      { type: 'barline', id: 'b2', barStyle: 'repeat-start', voice: 0 },
      { type: 'barline', id: 'b3', barStyle: 'repeat-end', voice: 0 },
      { type: 'barline', id: 'b4', barStyle: 'light-heavy', voice: 0 },
    ];

    expect(barlines[0].barStyle).toBe('regular');
    expect(barlines[1].barStyle).toBe('repeat-start');
  });

  it('should create pitches with alterations', () => {
    const pitches: Pitch[] = [
      { step: 'C', octave: 4 },
      { step: 'F', octave: 4, alter: 1 },
      { step: 'B', octave: 3, alter: -1 },
    ];

    expect(pitches[0].alter).toBeUndefined();
    expect(pitches[1].alter).toBe(1);
    expect(pitches[2].alter).toBe(-1);
  });

  it('should handle different time signatures', () => {
    const signatures: TimeSignature[] = [
      { beats: 4, beatType: 4 },
      { beats: 3, beatType: 4 },
      { beats: 6, beatType: 8 },
      { beats: 4, beatType: 4, symbol: 'common' },
      { beats: 2, beatType: 2, symbol: 'cut' },
    ];

    expect(signatures[3].symbol).toBe('common');
    expect(signatures[4].symbol).toBe('cut');
  });

  it('should handle different key signatures', () => {
    const keys: KeySignature[] = [
      { fifths: 0, mode: 'major' },   // C major
      { fifths: 1, mode: 'major' },  // G major
      { fifths: -2, mode: 'major' }, // Bb major
      { fifths: 0, mode: 'minor' },   // A minor
    ];

    expect(keys[1].fifths).toBe(1);
    expect(keys[2].fifths).toBe(-2);
    expect(keys[3].mode).toBe('minor');
  });
});
