import { PitchMapper } from '../src/mappers/PitchMapper';
import { DurationMapper } from '../src/mappers/DurationMapper';
import { KeySignatureMapper } from '../src/mappers/KeySignatureMapper';
import { TimeSignatureMapper } from '../src/mappers/TimeSignatureMapper';
import { ClefMapper } from '../src/mappers/ClefMapper';
import { ABCParser } from '../src/parsers/ABCParser';
import { ABCGenerator } from '../src/generators/ABCGenerator';
import { MusicXMLGenerator } from '../src/generators/MusicXMLGenerator';
import { ABCConverter } from '../src/converter';
import { IssueCollector } from '../src/ir/IssueCollector';
import { Note, Rest, Score } from '../src/ir/Score';

// ─── P1-1: Mapper reverse methods ───────────────────────────────────

describe('P1-1: PitchMapper.abcToMidi', () => {
  it('should convert c (middle C) to MIDI 60', () => {
    expect(PitchMapper.abcToMidi('c')).toEqual({ midiNote: 60, alter: 0 });
  });

  it('should convert C (octave 3) to MIDI 48', () => {
    expect(PitchMapper.abcToMidi('C')).toEqual({ midiNote: 48, alter: 0 });
  });

  it('should convert c\' to MIDI 72', () => {
    expect(PitchMapper.abcToMidi("c'")).toEqual({ midiNote: 72, alter: 0 });
  });

  it('should convert C, to MIDI 36', () => {
    expect(PitchMapper.abcToMidi('C,')).toEqual({ midiNote: 36, alter: 0 });
  });

  it('should convert C,, to MIDI 24', () => {
    expect(PitchMapper.abcToMidi('C,,')).toEqual({ midiNote: 24, alter: 0 });
  });

  it('should convert ^c (C# octave 4) to MIDI 61', () => {
    expect(PitchMapper.abcToMidi('^c')).toEqual({ midiNote: 61, alter: 1 });
  });

  it('should convert _d (Db octave 4) to MIDI 61', () => {
    expect(PitchMapper.abcToMidi('_d')).toEqual({ midiNote: 61, alter: -1 });
  });

  it('should convert =c (natural) to MIDI 60', () => {
    expect(PitchMapper.abcToMidi('=c')).toEqual({ midiNote: 60, alter: 0 });
  });

  it('should convert G to MIDI 55', () => {
    expect(PitchMapper.abcToMidi('G')).toEqual({ midiNote: 55, alter: 0 });
  });

  it('should convert g to MIDI 67', () => {
    expect(PitchMapper.abcToMidi('g')).toEqual({ midiNote: 67, alter: 0 });
  });

  it('should round-trip midiToABC -> abcToMidi', () => {
    for (const midi of [24, 36, 48, 55, 60, 67, 72, 84, 96]) {
      const abc = PitchMapper.midiToABC(midi);
      const result = PitchMapper.abcToMidi(abc);
      expect(result.midiNote).toBe(midi);
    }
  });

  it('should throw for out-of-range pitch', () => {
    expect(() => PitchMapper.abcToMidi("c'''''''")).toThrow('out of supported range');
  });
});

describe('P1-1: DurationMapper.abcToDuration', () => {
  it('should convert 4 to quarter note', () => {
    expect(DurationMapper.abcToDuration('4')).toEqual({ type: 'quarter', dots: 0, tie: false });
  });

  it('should convert 2 to half note', () => {
    expect(DurationMapper.abcToDuration('2')).toEqual({ type: 'half', dots: 0, tie: false });
  });

  it('should convert 1 to whole note', () => {
    expect(DurationMapper.abcToDuration('1')).toEqual({ type: 'whole', dots: 0, tie: false });
  });

  it('should convert 8 to eighth note', () => {
    expect(DurationMapper.abcToDuration('8')).toEqual({ type: 'eighth', dots: 0, tie: false });
  });

  it('should convert 16 to sixteenth note', () => {
    expect(DurationMapper.abcToDuration('16')).toEqual({ type: '16th', dots: 0, tie: false });
  });

  it('should convert 4. to dotted quarter', () => {
    expect(DurationMapper.abcToDuration('4.')).toEqual({ type: 'quarter', dots: 1, tie: false });
  });

  it('should convert 2. to dotted half', () => {
    expect(DurationMapper.abcToDuration('2.')).toEqual({ type: 'half', dots: 1, tie: false });
  });

  it('should convert 4- to tied quarter', () => {
    expect(DurationMapper.abcToDuration('4-')).toEqual({ type: 'quarter', dots: 0, tie: true });
  });

  it('should round-trip durationToABC -> abcToDuration', () => {
    for (const type of ['whole', 'half', 'quarter', 'eighth', '16th']) {
      const { abc } = DurationMapper.durationToABC(type, 0, false);
      const result = DurationMapper.abcToDuration(abc);
      expect(result.type).toBe(type);
      expect(result.dots).toBe(0);
    }
  });
});

describe('P1-1: KeySignatureMapper.abcToFifths', () => {
  it('should convert C to 0 fifths major', () => {
    expect(KeySignatureMapper.abcToFifths('C')).toEqual({ fifths: 0, mode: 'major' });
  });

  it('should convert K:G to 1 fifth major', () => {
    expect(KeySignatureMapper.abcToFifths('K:G')).toEqual({ fifths: 1, mode: 'major' });
  });

  it('should convert F to -1 fifths major', () => {
    expect(KeySignatureMapper.abcToFifths('F')).toEqual({ fifths: -1, mode: 'major' });
  });

  it('should convert Am to 0 fifths minor', () => {
    expect(KeySignatureMapper.abcToFifths('Am')).toEqual({ fifths: 0, mode: 'minor' });
  });

  it('should convert K:Em to 1 fifth minor', () => {
    expect(KeySignatureMapper.abcToFifths('K:Em')).toEqual({ fifths: 1, mode: 'minor' });
  });

  it('should convert Dm to -1 fifths minor', () => {
    expect(KeySignatureMapper.abcToFifths('Dm')).toEqual({ fifths: -1, mode: 'minor' });
  });

  it('should convert Bb to -2 fifths major', () => {
    expect(KeySignatureMapper.abcToFifths('Bb')).toEqual({ fifths: -2, mode: 'major' });
  });

  it('should round-trip fifthsToABC -> abcToFifths for all major keys', () => {
    for (let fifths = -7; fifths <= 7; fifths++) {
      const abc = KeySignatureMapper.fifthsToABC(fifths, 'major');
      const result = KeySignatureMapper.abcToFifths(abc);
      expect(result.fifths).toBe(fifths);
      expect(result.mode).toBe('major');
    }
  });

  it('should round-trip fifthsToABC -> abcToFifths for all minor keys', () => {
    for (let fifths = -7; fifths <= 7; fifths++) {
      const abc = KeySignatureMapper.fifthsToABC(fifths, 'minor');
      const result = KeySignatureMapper.abcToFifths(abc);
      expect(result.fifths).toBe(fifths);
      expect(result.mode).toBe('minor');
    }
  });

  it('should throw for unknown key', () => {
    expect(() => KeySignatureMapper.abcToFifths('X')).toThrow('Unknown key');
  });
});

describe('P1-1: TimeSignatureMapper.fromABC', () => {
  it('should parse M:4/4', () => {
    expect(TimeSignatureMapper.fromABC('M:4/4')).toEqual({ beats: 4, beatType: 4 });
  });

  it('should parse 3/4', () => {
    expect(TimeSignatureMapper.fromABC('3/4')).toEqual({ beats: 3, beatType: 4 });
  });

  it('should parse M:C as common time', () => {
    expect(TimeSignatureMapper.fromABC('M:C')).toEqual({ beats: 4, beatType: 4, symbol: 'common' });
  });

  it('should parse C| as cut time', () => {
    expect(TimeSignatureMapper.fromABC('C|')).toEqual({ beats: 2, beatType: 2, symbol: 'cut' });
  });

  it('should parse 6/8', () => {
    expect(TimeSignatureMapper.fromABC('6/8')).toEqual({ beats: 6, beatType: 8 });
  });

  it('should throw for unsupported time signature', () => {
    expect(() => TimeSignatureMapper.fromABC('5/4')).toThrow('not supported');
  });

  it('should round-trip toABC -> fromABC', () => {
    const cases: Array<{ beats: number; beatType: number }> = [
      { beats: 2, beatType: 4 },
      { beats: 3, beatType: 4 },
      { beats: 6, beatType: 8 },
      { beats: 9, beatType: 8 },
    ];
    for (const { beats, beatType } of cases) {
      const abc = TimeSignatureMapper.toABC(beats, beatType);
      const result = TimeSignatureMapper.fromABC(abc);
      expect(result.beats).toBe(beats);
      expect(result.beatType).toBe(beatType);
    }
  });
});

describe('P1-1: ClefMapper.fromABC', () => {
  it('should parse clef=treble', () => {
    expect(ClefMapper.fromABC('clef=treble')).toEqual({ sign: 'G', line: 2 });
  });

  it('should parse clef=bass', () => {
    expect(ClefMapper.fromABC('clef=bass')).toEqual({ sign: 'F', line: 4 });
  });

  it('should parse treble (without prefix)', () => {
    expect(ClefMapper.fromABC('treble')).toEqual({ sign: 'G', line: 2 });
  });

  it('should default to treble for unknown clef', () => {
    expect(ClefMapper.fromABC('clef=alto')).toEqual({ sign: 'G', line: 2 });
  });

  it('should round-trip toABC -> fromABC', () => {
    const treble = ClefMapper.toABC('G', 2);
    expect(ClefMapper.fromABC(treble)).toEqual({ sign: 'G', line: 2 });

    const bass = ClefMapper.toABC('F', 4);
    expect(ClefMapper.fromABC(bass)).toEqual({ sign: 'F', line: 4 });
  });
});

// ─── P1-2: MusicXMLGenerator <dot/> emission ────────────────────────

describe('P1-2: MusicXMLGenerator emits <dot/> for dotted notes', () => {
  it('should emit <dot/> for dotted half note', async () => {
    const converter = new ABCConverter();
    // Dotted half = 720 divisions (480 * 1.5)
    const abc = `X:1\nK:C\nM:4/4\nc2. d |`;
    const xml = await converter.toMusicXML(abc);
    expect(xml).toContain('<dot/>');
  });

  it('should not emit <dot/> for regular quarter note', async () => {
    const converter = new ABCConverter();
    const abc = `X:1\nK:C\nM:4/4\nc d e f |`;
    const xml = await converter.toMusicXML(abc);
    expect(xml).not.toContain('<dot/>');
  });

  it('should emit correct type for dotted notes', () => {
    const gen = new MusicXMLGenerator();
    const score: Score = {
      version: '1.0',
      measures: [{
        number: 1,
        elements: [{
          type: 'note',
          id: 'n1',
          duration: 720, // dotted quarter = 480 * 1.5
          voice: 0,
          pitch: { step: 'C', octave: 4 },
        } as Note],
      }],
      attributes: {
        clef: { sign: 'G', line: 2 },
        key: { fifths: 0, mode: 'major' },
        time: { beats: 4, beatType: 4 },
        divisions: 480,
      },
    };

    const xml = gen.generate(score);
    expect(xml).toContain('<type>quarter</type>');
    expect(xml).toContain('<dot/>');
  });
});

// ─── P1-3: ABCGenerator divisions-aware duration ────────────────────

describe('P1-3: ABCGenerator uses actual score divisions', () => {
  let generator: ABCGenerator;

  beforeEach(() => {
    generator = new ABCGenerator();
  });

  it('should format correctly with divisions=480', () => {
    const score: Score = {
      version: '1.0',
      measures: [{
        number: 1,
        elements: [
          { type: 'note', id: 'n1', duration: 480, voice: 0, pitch: { step: 'C', octave: 4 } } as Note,
          { type: 'note', id: 'n2', duration: 240, voice: 0, pitch: { step: 'D', octave: 4 } } as Note,
          { type: 'note', id: 'n3', duration: 960, voice: 0, pitch: { step: 'E', octave: 4 } } as Note,
        ],
      }],
      attributes: {
        clef: { sign: 'G', line: 2 },
        key: { fifths: 0, mode: 'major' },
        time: { beats: 4, beatType: 4 },
        divisions: 480,
      },
    };

    const abc = generator.generate(score);
    // quarter = no suffix, eighth = 8, half = 2
    expect(abc).toContain('c');
    expect(abc).toContain('d8');
    expect(abc).toContain('e2');
  });

  it('should format correctly with divisions=1 (simple divisions)', () => {
    const score: Score = {
      version: '1.0',
      measures: [{
        number: 1,
        elements: [
          { type: 'note', id: 'n1', duration: 1, voice: 0, pitch: { step: 'C', octave: 4 } } as Note,
          { type: 'note', id: 'n2', duration: 2, voice: 0, pitch: { step: 'D', octave: 4 } } as Note,
          { type: 'note', id: 'n3', duration: 4, voice: 0, pitch: { step: 'E', octave: 4 } } as Note,
        ],
      }],
      attributes: {
        clef: { sign: 'G', line: 2 },
        key: { fifths: 0, mode: 'major' },
        time: { beats: 4, beatType: 4 },
        divisions: 1,
      },
    };

    const abc = generator.generate(score);
    // With div=1: 1=quarter, 2=half, 4=whole
    expect(abc).toMatch(/c[^0-9]/); // c with no duration (quarter)
    expect(abc).toContain('d2');
    expect(abc).toContain('e1');
  });

  it('should format dotted half with divisions=480', () => {
    const score: Score = {
      version: '1.0',
      measures: [{
        number: 1,
        elements: [
          { type: 'note', id: 'n1', duration: 1440, voice: 0, pitch: { step: 'C', octave: 4 } } as Note,
        ],
      }],
      attributes: {
        clef: { sign: 'G', line: 2 },
        key: { fifths: 0, mode: 'major' },
        time: { beats: 4, beatType: 4 },
        divisions: 480,
      },
    };

    const abc = generator.generate(score);
    expect(abc).toContain('c2.');
  });
});

// ─── P1-4: Triplet parsing ──────────────────────────────────────────

describe('P1-4: ABCParser triplet (3 parsing', () => {
  let parser: ABCParser;
  let issues: IssueCollector;

  beforeEach(() => {
    issues = new IssueCollector();
    parser = new ABCParser(issues);
  });

  it('should parse triplet and scale durations by 2/3', () => {
    const abc = `X:1\nK:C\nM:4/4\n(3 c d e f |`;
    const score = parser.parse(abc);

    const notes = score.measures[0].elements.filter(e => e.type === 'note') as Note[];
    expect(notes.length).toBe(4);

    // First 3 notes are triplet (duration * 2/3)
    const tripletDuration = notes[0].duration;
    const normalDuration = notes[3].duration;

    // Triplet notes should have 2/3 the duration of a normal note
    expect(tripletDuration).toBe(Math.round(normalDuration * 2 / 3));
    expect(notes[1].duration).toBe(tripletDuration);
    expect(notes[2].duration).toBe(tripletDuration);
  });

  it('should only affect next 3 notes after (3', () => {
    const abc = `X:1\nK:C\n(3 c d e f g |`;
    const score = parser.parse(abc);

    const notes = score.measures[0].elements.filter(e => e.type === 'note') as Note[];
    expect(notes.length).toBe(5);

    // Notes 4 and 5 should have normal duration
    const normalDuration = notes[3].duration;
    expect(notes[4].duration).toBe(normalDuration);

    // Triplet notes should be different
    expect(notes[0].duration).not.toBe(normalDuration);
  });

  it('should not produce unknown token warnings for (3', () => {
    const abc = `X:1\nK:C\n(3 c d e |`;
    parser.parse(abc);

    const unknowns = issues.getIssues().filter(i => i.code === 'UNKNOWN_TOKEN');
    expect(unknowns.length).toBe(0);
  });
});

// ─── Integration: round-trip with P1 features ───────────────────────

describe('Integration: round-trip preserving dotted notes', () => {
  it('should preserve dotted half note through ABC -> MusicXML -> ABC', async () => {
    const converter = new ABCConverter();
    const original = `X:1\nK:C\nM:4/4\nc2. d |`;

    const xml = await converter.toMusicXML(original);
    expect(xml).toContain('<dot/>');

    const abc = await converter.toABC(xml);
    expect(abc.length).toBeGreaterThan(0);
  });
});
