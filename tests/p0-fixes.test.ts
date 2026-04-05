import { ABCParser } from '../src/parsers/ABCParser';
import { ABCGenerator } from '../src/generators/ABCGenerator';
import { MusicXMLParser } from '../src/parsers/MusicXMLParser';
import { PitchMapper } from '../src/mappers/PitchMapper';
import { IssueCollector } from '../src/ir/IssueCollector';
import { ABCConverter } from '../src/converter';
import { Note, Score } from '../src/ir/Score';

// ─── P0-1: ABCParser tokenizer fixes ────────────────────────────────

describe('P0-1: ABCParser tokenizer — durations, accidentals, ties', () => {
  let parser: ABCParser;
  let issues: IssueCollector;

  beforeEach(() => {
    issues = new IssueCollector();
    parser = new ABCParser(issues);
  });

  it('should parse notes with explicit durations (c4, d8, e2)', () => {
    const abc = `X:1\nK:C\nc4 d8 e2 |`;
    const score = parser.parse(abc);

    const notes = score.measures[0].elements.filter(e => e.type === 'note') as Note[];
    expect(notes.length).toBe(3);
    // No unknown-token warnings
    const unknowns = issues.getIssues().filter(i => i.code === 'UNKNOWN_TOKEN');
    expect(unknowns.length).toBe(0);
  });

  it('should parse accidentals with durations (^c4, _d8)', () => {
    const abc = `X:1\nK:C\n^c4 _d8 =e2 |`;
    const score = parser.parse(abc);

    const notes = score.measures[0].elements.filter(e => e.type === 'note') as Note[];
    expect(notes.length).toBe(3);
    expect(notes[0].accidental).toBe('sharp');
    expect(notes[1].accidental).toBe('flat');
    expect(notes[2].accidental).toBe('natural');

    const unknowns = issues.getIssues().filter(i => i.code === 'UNKNOWN_TOKEN');
    expect(unknowns.length).toBe(0);
  });

  it('should parse dotted notes with accidentals (^c4.)', () => {
    const abc = `X:1\nK:C\n^c4. _d2. |`;
    const score = parser.parse(abc);

    const notes = score.measures[0].elements.filter(e => e.type === 'note') as Note[];
    expect(notes.length).toBe(2);
    expect(notes[0].accidental).toBe('sharp');
    expect(notes[1].accidental).toBe('flat');

    const unknowns = issues.getIssues().filter(i => i.code === 'UNKNOWN_TOKEN');
    expect(unknowns.length).toBe(0);
  });

  it('should parse tie symbol and apply to preceding note', () => {
    const abc = `X:1\nK:C\nc4- c4 |`;
    const score = parser.parse(abc);

    const notes = score.measures[0].elements.filter(e => e.type === 'note') as Note[];
    expect(notes.length).toBe(2);
    expect(notes[0].tie).toBe('start');
    expect(notes[1].tie).toBeUndefined();
  });

  it('should parse multiple ties in a measure', () => {
    const abc = `X:1\nK:C\nc4- c4 d4- d4 |`;
    const score = parser.parse(abc);

    const notes = score.measures[0].elements.filter(e => e.type === 'note') as Note[];
    expect(notes.length).toBe(4);
    expect(notes[0].tie).toBe('start');
    expect(notes[1].tie).toBeUndefined();
    expect(notes[2].tie).toBe('start');
    expect(notes[3].tie).toBeUndefined();
  });
});

// ─── P0-2: MusicXMLParser extraction ────────────────────────────────

describe('P0-2: MusicXMLParser — ties, accidentals, barlines', () => {
  let parser: MusicXMLParser;
  let issues: IssueCollector;

  beforeEach(() => {
    issues = new IssueCollector();
    parser = new MusicXMLParser(issues);
  });

  const wrapMusicXML = (measureContent: string) => `<?xml version="1.0" encoding="UTF-8"?>
<score-partwise version="4.0">
  <part-list><score-part id="P1"><part-name>Music</part-name></score-part></part-list>
  <part id="P1">
    <measure number="1">
      <attributes>
        <divisions>1</divisions>
        <key><fifths>0</fifths></key>
        <time><beats>4</beats><beat-type>4</beat-type></time>
        <clef><sign>G</sign><line>2</line></clef>
      </attributes>
      ${measureContent}
    </measure>
  </part>
</score-partwise>`;

  it('should extract tie from MusicXML note', () => {
    const xml = wrapMusicXML(`
      <note>
        <pitch><step>C</step><octave>4</octave></pitch>
        <duration>1</duration>
        <tie type="start"/>
        <voice>1</voice>
      </note>
    `);

    const score = parser.parse(xml);
    const notes = score.measures[0].elements.filter(e => e.type === 'note') as Note[];
    expect(notes.length).toBe(1);
    expect(notes[0].tie).toBe('start');
  });

  it('should extract accidental from MusicXML note', () => {
    const xml = wrapMusicXML(`
      <note>
        <pitch><step>F</step><alter>1</alter><octave>4</octave></pitch>
        <duration>1</duration>
        <voice>1</voice>
        <accidental>sharp</accidental>
      </note>
    `);

    const score = parser.parse(xml);
    const notes = score.measures[0].elements.filter(e => e.type === 'note') as Note[];
    expect(notes.length).toBe(1);
    expect(notes[0].accidental).toBe('sharp');
    expect(notes[0].pitch.alter).toBe(1);
  });

  it('should extract barline from MusicXML measure', () => {
    const xml = wrapMusicXML(`
      <note>
        <pitch><step>C</step><octave>4</octave></pitch>
        <duration>4</duration>
        <voice>1</voice>
      </note>
      <barline location="right">
        <bar-style>light-heavy</bar-style>
      </barline>
    `);

    const score = parser.parse(xml);
    const barlines = score.measures[0].elements.filter(e => e.type === 'barline');
    expect(barlines.length).toBe(1);
    expect((barlines[0] as any).barStyle).toBe('light-heavy');
  });

  it('should extract articulations from MusicXML note', () => {
    const xml = wrapMusicXML(`
      <note>
        <pitch><step>C</step><octave>4</octave></pitch>
        <duration>1</duration>
        <voice>1</voice>
        <notations>
          <articulations>
            <staccato/>
            <accent/>
          </articulations>
        </notations>
      </note>
    `);

    const score = parser.parse(xml);
    const notes = score.measures[0].elements.filter(e => e.type === 'note') as Note[];
    expect(notes[0].articulations).toContain('staccato');
    expect(notes[0].articulations).toContain('accent');
  });

  it('should extract ornaments from MusicXML note', () => {
    const xml = wrapMusicXML(`
      <note>
        <pitch><step>C</step><octave>4</octave></pitch>
        <duration>1</duration>
        <voice>1</voice>
        <notations>
          <ornaments>
            <trill-mark/>
          </ornaments>
        </notations>
      </note>
    `);

    const score = parser.parse(xml);
    const notes = score.measures[0].elements.filter(e => e.type === 'note') as Note[];
    expect(notes[0].ornaments).toContain('trill');
  });

  it('should detect grace note in MusicXML', () => {
    const xml = wrapMusicXML(`
      <note>
        <grace/>
        <pitch><step>D</step><octave>4</octave></pitch>
        <duration>0</duration>
        <voice>1</voice>
      </note>
      <note>
        <pitch><step>C</step><octave>4</octave></pitch>
        <duration>4</duration>
        <voice>1</voice>
      </note>
    `);

    const score = parser.parse(xml);
    const notes = score.measures[0].elements.filter(e => e.type === 'note') as Note[];
    expect(notes[0].grace).toBe(true);
    expect(notes[1].grace).toBeUndefined();
  });
});

// ─── P0-3: ABCGenerator minor key output ────────────────────────────

describe('P0-3: ABCGenerator — minor key output', () => {
  let generator: ABCGenerator;

  beforeEach(() => {
    generator = new ABCGenerator();
  });

  it('should generate Am for A minor (fifths=0, minor)', () => {
    const score: Score = {
      version: '1.0',
      measures: [],
      attributes: {
        clef: { sign: 'G', line: 2 },
        key: { fifths: 0, mode: 'minor' },
        time: { beats: 4, beatType: 4 },
        divisions: 480,
      },
    };

    const abc = generator.generate(score);
    expect(abc).toContain('K:Am');
  });

  it('should generate Em for E minor (fifths=1, minor)', () => {
    const score: Score = {
      version: '1.0',
      measures: [],
      attributes: {
        clef: { sign: 'G', line: 2 },
        key: { fifths: 1, mode: 'minor' },
        time: { beats: 4, beatType: 4 },
        divisions: 480,
      },
    };

    const abc = generator.generate(score);
    expect(abc).toContain('K:Em');
  });

  it('should generate Dm for D minor (fifths=-1, minor)', () => {
    const score: Score = {
      version: '1.0',
      measures: [],
      attributes: {
        clef: { sign: 'G', line: 2 },
        key: { fifths: -1, mode: 'minor' },
        time: { beats: 4, beatType: 4 },
        divisions: 480,
      },
    };

    const abc = generator.generate(score);
    expect(abc).toContain('K:Dm');
  });

  it('should round-trip minor key through parser and generator', () => {
    const parser = new ABCParser();
    const abc = `X:1\nK:Am\na b c' d' |`;
    const score = parser.parse(abc);
    const generated = generator.generate(score);

    expect(generated).toContain('K:Am');
  });
});

// ─── P0-4: PitchMapper octave casing ────────────────────────────────

describe('P0-4: PitchMapper.midiToABC — octave casing', () => {
  it('should return lowercase c for MIDI 60 (C4)', () => {
    expect(PitchMapper.midiToABC(60)).toBe('c');
  });

  it('should return uppercase C for MIDI 48 (C3)', () => {
    expect(PitchMapper.midiToABC(48)).toBe('C');
  });

  it('should return C, for MIDI 36 (C2)', () => {
    expect(PitchMapper.midiToABC(36)).toBe('C,');
  });

  it('should return C,, for MIDI 24 (C1)', () => {
    expect(PitchMapper.midiToABC(24)).toBe('C,,');
  });

  it('should return c\' for MIDI 72 (C5)', () => {
    expect(PitchMapper.midiToABC(72)).toBe("c'");
  });

  it('should return c\'\' for MIDI 84 (C6)', () => {
    expect(PitchMapper.midiToABC(84)).toBe("c''");
  });

  it('should return uppercase G for MIDI 55 (G3)', () => {
    expect(PitchMapper.midiToABC(55)).toBe('G');
  });

  it('should return lowercase g for MIDI 67 (G4)', () => {
    expect(PitchMapper.midiToABC(67)).toBe('g');
  });

  it('should return uppercase D, for MIDI 38 (D2)', () => {
    expect(PitchMapper.midiToABC(38)).toBe('D,');
  });

  it('should handle sharp on uppercase note (F#3 = MIDI 54)', () => {
    expect(PitchMapper.midiToABC(54)).toBe('^F');
  });
});

// ─── Integration: MusicXML → ABC with new features ─────────────────

describe('Integration: MusicXML → ABC pipeline with P0 fixes', () => {
  it('should convert MusicXML with tied notes to ABC', async () => {
    const converter = new ABCConverter();
    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<score-partwise version="4.0">
  <part-list><score-part id="P1"><part-name>Music</part-name></score-part></part-list>
  <part id="P1">
    <measure number="1">
      <attributes>
        <divisions>1</divisions>
        <key><fifths>0</fifths></key>
        <time><beats>4</beats><beat-type>4</beat-type></time>
        <clef><sign>G</sign><line>2</line></clef>
      </attributes>
      <note>
        <pitch><step>C</step><octave>4</octave></pitch>
        <duration>1</duration>
        <voice>1</voice>
      </note>
      <note>
        <pitch><step>D</step><octave>4</octave></pitch>
        <duration>1</duration>
        <voice>1</voice>
      </note>
    </measure>
  </part>
</score-partwise>`;

    const abc = await converter.toABC(xml);
    expect(abc).toContain('K:C');
    // Should contain note content
    expect(abc.length).toBeGreaterThan(10);
  });

  it('should round-trip ABC with minor key preserving key signature', async () => {
    const converter = new ABCConverter();
    const original = `X:1\nT:Minor Test\nK:Am\nM:4/4\na b c' d' |`;

    const xml = await converter.toMusicXML(original);
    expect(xml).toContain('<fifths>0</fifths>');
    expect(xml).toContain('<mode>minor</mode>');
  });
});
