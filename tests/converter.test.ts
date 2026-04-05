import { ABCConverter } from '../src/converter';
import { ABCParser } from '../src/parsers/ABCParser';
import { ABCGenerator } from '../src/generators/ABCGenerator';
import { IssueCollector } from '../src/ir/IssueCollector';

// Minimal valid ABC for testing
const simpleABC = `X:1
T:Test Tune
K:C
M:4/4
c d e f | g a b c' |`;

const keySignaturesABC = `X:1
T:Key Test
K:G
G A B c |
K:F
F G A B |
K:Am
A B c d |`;

describe('ABCConverter', () => {
  let converter: ABCConverter;

  beforeEach(() => {
    converter = new ABCConverter();
  });

  describe('validate', () => {
    it('should validate simple ABC', () => {
      const result = converter.validate(simpleABC);
      expect(result.valid).toBe(true);
    });

    it('should detect missing key signature', () => {
      const invalidABC = `X:1\nT:No Key\nc d e f |`;
      const result = converter.validate(invalidABC);
      expect(result.valid).toBe(false);
      expect(result.issues.some(i => i.message.includes('key'))).toBe(true);
    });

    it('should warn about double dots', () => {
      const dottedABC = `X:1\nK:C\nM:4/4\nc2.. d2 |`;
      const result = converter.validate(dottedABC);
      expect(result.issues.some(i => i.code === 'UNSUPPORTED_DOTS')).toBe(true);
    });

    it('should warn about unsupported tuplets', () => {
      const tupletABC = `X:1\nK:C\n(5 c d e f g |`;
      const result = converter.validate(tupletABC);
      expect(result.issues.some(i => i.code === 'UNSUPPORTED_TUPLET')).toBe(true);
    });
  });
});

describe('ABCParser', () => {
  let parser: ABCParser;
  let issues: IssueCollector;

  beforeEach(() => {
    issues = new IssueCollector();
    parser = new ABCParser(issues);
  });

  it('should parse simple C major scale', () => {
    const abc = `X:1\nK:C\nc d e f g a b c'`;
    const score = parser.parse(abc);

    expect(score.attributes.key.fifths).toBe(0);
    expect(score.attributes.key.mode).toBe('major');
    expect(score.measures.length).toBeGreaterThan(0);
  });

  it('should parse G major key signature', () => {
    const abc = `X:1\nK:G\nG A B c |`;
    const score = parser.parse(abc);

    expect(score.attributes.key.fifths).toBe(1);
  });

  it('should parse A minor key signature', () => {
    const abc = `X:1\nK:Am\nA B c d |`;
    const score = parser.parse(abc);

    expect(score.attributes.key.fifths).toBe(0);
    expect(score.attributes.key.mode).toBe('minor');
  });

  it('should parse F major with flat', () => {
    const abc = `X:1\nK:F\nF G A B |`;
    const score = parser.parse(abc);

    expect(score.attributes.key.fifths).toBe(-1);
  });

  it('should parse time signature', () => {
    const abc = `X:1\nK:C\nM:3/4\nc d e |`;
    const score = parser.parse(abc);

    expect(score.attributes.time.beats).toBe(3);
    expect(score.attributes.time.beatType).toBe(4);
  });

  it('should parse common time', () => {
    const abc = `X:1\nK:C\nM:C\nc d e f |`;
    const score = parser.parse(abc);

    expect(score.attributes.time.symbol).toBe('common');
  });

  it('should parse notes in different octaves', () => {
    const abc = `X:1\nK:C\nC,, D, E F g a b c' d'' |`;
    const score = parser.parse(abc);

    expect(score.measures.length).toBeGreaterThan(0);
    // Should have 9 notes
    const elements = score.measures[0].elements.filter(e => e.type === 'note');
    expect(elements.length).toBe(9);
  });

  it('should parse accidentals', () => {
    const abc = `X:1\nK:C\n^c _d =e |`;
    const score = parser.parse(abc);

    const notes = score.measures[0].elements.filter(e => e.type === 'note') as any[];
    expect(notes[0].accidental).toBe('sharp');
    expect(notes[1].accidental).toBe('flat');
    expect(notes[2].accidental).toBe('natural');
  });

  it('should parse chords', () => {
    const abc = `X:1\nK:C\n[ceg] [fac'] |`;
    const score = parser.parse(abc);

    const chords = score.measures[0].elements.filter(e => e.type === 'chord') as any[];
    expect(chords.length).toBe(2);
    expect(chords[0].notes.length).toBe(3);
  });

  it('should parse rests', () => {
    const abc = `X:1\nK:C\nc z d z |`;
    const score = parser.parse(abc);

    const rests = score.measures[0].elements.filter(e => e.type === 'rest');
    expect(rests.length).toBe(2);
  });

  it('should warn about out-of-range pitches', () => {
    const abc = `X:1\nK:C\ng''' a''' |`;
    parser.parse(abc);

    const warnings = issues.getIssues();
    expect(warnings.some(w => w.code === 'PITCH_OUT_OF_RANGE')).toBe(true);
  });
});

describe('ABCGenerator', () => {
  let generator: ABCGenerator;
  let parser: ABCParser;

  beforeEach(() => {
    generator = new ABCGenerator();
    parser = new ABCParser();
  });

  it('should generate header with key signature', () => {
    const abc = `X:1\nT:Test\nK:G\nc d e f |`;
    const score = parser.parse(abc);
    const generated = generator.generate(score);

    expect(generated).toContain('K:G');
    expect(generated).toContain('T:Test');
  });

  it('should generate bass clef', () => {
    const abc = `X:1\nK:C clef=bass\nC, D, E, F, |`;
    const score = parser.parse(abc);
    const generated = generator.generate(score);

    expect(generated).toContain('clef=bass');
  });

  it('should round-trip simple melody', () => {
    const original = `X:1\nK:C\nc d e f | g a b c' |`;
    const score = parser.parse(original);
    const generated = generator.generate(score);

    // Parse the generated ABC back
    const reparsed = parser.parse(generated);

    expect(reparsed.attributes.key.fifths).toBe(0);
    expect(reparsed.measures.length).toBeGreaterThan(0);
  });
});

describe('Integration: Round-trip tests', () => {
  it('should round-trip C major scale', async () => {
    const converter = new ABCConverter();

    const originalABC = `X:1
T:C Major Scale
K:C
M:4/4
c d e f | g a b c' | c'2 |]`;

    // ABC -> MusicXML -> ABC
    const xml = await converter.toMusicXML(originalABC);
    expect(xml).toContain('<?xml');
    expect(xml).toContain('<score-partwise');

    // The reverse is harder without a full MusicXML sample
    // For now, just verify the pipeline runs
  });

  it('should validate after parsing', () => {
    const converter = new ABCConverter();

    const abc = `X:1
T:Test
K:D
M:4/4
d e f# g | a b c#' d' |`;

    const result = converter.validate(abc);
    expect(result.valid).toBe(true);
  });
});
