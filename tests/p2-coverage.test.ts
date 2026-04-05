import { readFileSync } from 'fs';
import { join } from 'path';
import { ABCConverter } from '../src/converter';
import { ABCParser } from '../src/parsers/ABCParser';
import { ABCGenerator } from '../src/generators/ABCGenerator';
import { MusicXMLParser } from '../src/parsers/MusicXMLParser';
import { IssueCollector } from '../src/ir/IssueCollector';
import { Note, Rest, Chord, Score } from '../src/ir/Score';

const SAMPLES = join(__dirname, 'samples');

// ─── P2-1: MusicXML → ABC tests with real sample file ──────────────

describe('P2-1: MusicXML → ABC using c-major-scale.musicxml', () => {
  const xml = readFileSync(join(SAMPLES, 'c-major-scale.musicxml'), 'utf-8');
  let converter: ABCConverter;

  beforeEach(() => {
    converter = new ABCConverter();
  });

  it('should convert the sample MusicXML to ABC without errors', async () => {
    const abc = await converter.toABC(xml);
    expect(abc).toBeDefined();
    expect(abc.length).toBeGreaterThan(0);
  });

  it('should preserve the title', async () => {
    const abc = await converter.toABC(xml);
    expect(abc).toContain('T:C Major Scale');
  });

  it('should have correct key signature (C major)', async () => {
    const abc = await converter.toABC(xml);
    expect(abc).toContain('K:C');
  });

  it('should produce 8 notes (C D E F G A B C)', async () => {
    const abc = await converter.toABC(xml);
    // Parse back and count notes
    const parser = new ABCParser();
    const score = parser.parse(abc);
    const allNotes = score.measures.flatMap(m =>
      m.elements.filter(e => e.type === 'note')
    );
    expect(allNotes.length).toBe(8);
  });

  it('should contain ascending pitches C4 through C5', async () => {
    const abc = await converter.toABC(xml);
    const parser = new ABCParser();
    const score = parser.parse(abc);
    const notes = score.measures.flatMap(m =>
      m.elements.filter(e => e.type === 'note')
    ) as Note[];

    const steps = notes.map(n => `${n.pitch.step}${n.pitch.octave}`);
    expect(steps).toEqual(['C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'B4', 'C5']);
  });

  it('should extract barlines from MusicXML', async () => {
    const parser = new MusicXMLParser();
    const score = parser.parse(xml);

    const barlines = score.measures.flatMap(m =>
      m.elements.filter(e => e.type === 'barline')
    );
    expect(barlines.length).toBeGreaterThan(0);
  });
});

// ─── P2-2: Round-trip fidelity tests ────────────────────────────────

describe('P2-2: Round-trip fidelity — ABC → MusicXML → ABC', () => {
  let converter: ABCConverter;

  beforeEach(() => {
    converter = new ABCConverter();
  });

  it('should preserve note pitches through ABC → XML → ABC', async () => {
    const original = `X:1\nK:C\nM:4/4\nc d e f | g a b c' |`;
    const parser = new ABCParser();

    // Parse original
    const originalScore = parser.parse(original);
    const originalNotes = originalScore.measures.flatMap(m =>
      m.elements.filter(e => e.type === 'note')
    ) as Note[];

    // ABC → MusicXML → ABC
    const xml = await converter.toMusicXML(original);
    const abc2 = await converter.toABC(xml);

    // Parse result
    const parser2 = new ABCParser();
    const resultScore = parser2.parse(abc2);
    const resultNotes = resultScore.measures.flatMap(m =>
      m.elements.filter(e => e.type === 'note')
    ) as Note[];

    // Compare pitches
    expect(resultNotes.length).toBe(originalNotes.length);
    for (let i = 0; i < originalNotes.length; i++) {
      expect(resultNotes[i].pitch.step).toBe(originalNotes[i].pitch.step);
      expect(resultNotes[i].pitch.octave).toBe(originalNotes[i].pitch.octave);
    }
  });

  it('should preserve key signature through round-trip', async () => {
    const keys = ['C', 'G', 'D', 'F', 'Bb'];
    const parser = new ABCParser();

    for (const key of keys) {
      const original = `X:1\nK:${key}\nM:4/4\nc d e f |`;
      const originalScore = parser.parse(original);

      const xml = await converter.toMusicXML(original);
      const abc2 = await converter.toABC(xml);

      const parser2 = new ABCParser();
      const resultScore = parser2.parse(abc2);

      expect(resultScore.attributes.key.fifths).toBe(originalScore.attributes.key.fifths);
    }
  });

  it('should preserve time signature through round-trip', async () => {
    const original = `X:1\nK:C\nM:3/4\nc d e |`;
    const parser = new ABCParser();
    const originalScore = parser.parse(original);

    const xml = await converter.toMusicXML(original);
    const abc2 = await converter.toABC(xml);

    const parser2 = new ABCParser();
    const resultScore = parser2.parse(abc2);

    expect(resultScore.attributes.time.beats).toBe(originalScore.attributes.time.beats);
    expect(resultScore.attributes.time.beatType).toBe(originalScore.attributes.time.beatType);
  });

  it('should preserve rests through round-trip', async () => {
    const original = `X:1\nK:C\nM:4/4\nc z d z |`;
    const parser = new ABCParser();
    const originalScore = parser.parse(original);
    const originalRests = originalScore.measures.flatMap(m =>
      m.elements.filter(e => e.type === 'rest')
    );

    const xml = await converter.toMusicXML(original);
    const abc2 = await converter.toABC(xml);

    const parser2 = new ABCParser();
    const resultScore = parser2.parse(abc2);
    const resultRests = resultScore.measures.flatMap(m =>
      m.elements.filter(e => e.type === 'rest')
    );

    expect(resultRests.length).toBe(originalRests.length);
  });

  it('should preserve accidentals through round-trip', async () => {
    const original = `X:1\nK:C\nM:4/4\n^c _d =e f |`;
    const parser = new ABCParser();
    const originalScore = parser.parse(original);
    const originalNotes = originalScore.measures.flatMap(m =>
      m.elements.filter(e => e.type === 'note')
    ) as Note[];

    const xml = await converter.toMusicXML(original);
    const abc2 = await converter.toABC(xml);

    const parser2 = new ABCParser();
    const resultScore = parser2.parse(abc2);
    const resultNotes = resultScore.measures.flatMap(m =>
      m.elements.filter(e => e.type === 'note')
    ) as Note[];

    expect(resultNotes.length).toBe(originalNotes.length);
    // Verify the accidentals made it through
    expect(resultNotes[0].pitch.alter).toBe(1);   // sharp
    expect(resultNotes[1].pitch.alter).toBe(-1);  // flat
  });

  it('should preserve title through round-trip', async () => {
    const original = `X:1\nT:My Song\nK:C\nM:4/4\nc d e f |`;

    const xml = await converter.toMusicXML(original);
    expect(xml).toContain('My Song');

    const abc2 = await converter.toABC(xml);
    expect(abc2).toContain('T:My Song');
  });
});

describe('P2-2: Round-trip fidelity — MusicXML → ABC → MusicXML', () => {
  const xml = readFileSync(join(SAMPLES, 'c-major-scale.musicxml'), 'utf-8');
  let converter: ABCConverter;

  beforeEach(() => {
    converter = new ABCConverter();
  });

  it('should preserve note count through XML → ABC → XML', async () => {
    const parser = new MusicXMLParser();
    const originalScore = parser.parse(xml);
    const originalNoteCount = originalScore.measures.flatMap(m =>
      m.elements.filter(e => e.type === 'note')
    ).length;

    const abc = await converter.toABC(xml);
    const xml2 = await converter.toMusicXML(abc);

    const parser2 = new MusicXMLParser();
    const resultScore = parser2.parse(xml2);
    const resultNoteCount = resultScore.measures.flatMap(m =>
      m.elements.filter(e => e.type === 'note')
    ).length;

    expect(resultNoteCount).toBe(originalNoteCount);
  });

  it('should preserve pitch content through XML → ABC → XML', async () => {
    const parser = new MusicXMLParser();
    const originalScore = parser.parse(xml);
    const originalPitches = originalScore.measures.flatMap(m =>
      m.elements.filter(e => e.type === 'note') as Note[]
    ).map(n => `${n.pitch.step}${n.pitch.octave}`);

    const abc = await converter.toABC(xml);
    const xml2 = await converter.toMusicXML(abc);

    const parser2 = new MusicXMLParser();
    const resultScore = parser2.parse(xml2);
    const resultPitches = resultScore.measures.flatMap(m =>
      m.elements.filter(e => e.type === 'note') as Note[]
    ).map(n => `${n.pitch.step}${n.pitch.octave}`);

    expect(resultPitches).toEqual(originalPitches);
  });
});

// ─── P2-3: Sample file integration tests ────────────────────────────

describe('P2-3: ABC sample files parse and round-trip', () => {
  const sampleFiles = [
    'c-major-scale.abc',
    'twinkle-twinkle.abc',
    'dotted-ties.abc',
    'triads.abc',
    'triplets.abc',
  ];

  for (const file of sampleFiles) {
    describe(file, () => {
      const abc = readFileSync(join(SAMPLES, file), 'utf-8');
      let converter: ABCConverter;

      beforeEach(() => {
        converter = new ABCConverter();
      });

      it('should parse without throwing', () => {
        const parser = new ABCParser();
        expect(() => parser.parse(abc)).not.toThrow();
      });

      it('should validate successfully', () => {
        const result = converter.validate(abc);
        // May have warnings but should not have hard errors
        // (triplets.abc may warn about unsupported tuplets via validateAgainstRestrictions)
        expect(result.valid).toBe(true);
      });

      it('should convert to MusicXML without errors', async () => {
        const xml = await converter.toMusicXML(abc);
        expect(xml).toContain('<?xml');
        expect(xml).toContain('<score-partwise');
      });

      it('should preserve note count through ABC → XML → ABC', async () => {
        const parser = new ABCParser();
        const originalScore = parser.parse(abc);
        const originalNotes = originalScore.measures.flatMap(m =>
          m.elements.filter(e => e.type === 'note')
        );

        const xml = await converter.toMusicXML(abc);
        const abc2 = await converter.toABC(xml);

        const parser2 = new ABCParser();
        const resultScore = parser2.parse(abc2);
        const resultNotes = resultScore.measures.flatMap(m =>
          m.elements.filter(e => e.type === 'note')
        );

        expect(resultNotes.length).toBe(originalNotes.length);
      });
    });
  }
});
