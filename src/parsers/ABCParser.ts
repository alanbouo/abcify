import { Score, ScoreAttributes, Measure, MeasureElement, Note, Rest, Chord, Barline, Pitch, Clef, KeySignature, TimeSignature } from '../ir/Score';
import { IssueCollector } from '../ir/IssueCollector';
import { ConversionError, Location, ValidationIssue } from '../types';

// Simplified ABC parser - supports v1 feature set
export class ABCParser {
  private issues: IssueCollector;
  private currentMeasure: number = 1;

  constructor(issues?: IssueCollector) {
    this.issues = issues || new IssueCollector();
  }

  parse(abcString: string): Score {
    try {
      return this.parseInternal(abcString);
    } catch (error) {
      if (error instanceof ConversionError) {
        throw error;
      }
      throw new ConversionError(
        'PARSE_FAILURE',
        `Failed to parse ABC: ${error}`,
        { measure: this.currentMeasure }
      );
    }
  }

  getIssues(): ValidationIssue[] {
    return this.issues.getIssues();
  }

  private parseInternal(abc: string): Score {
    const lines = abc.split('\n');
    let header: Record<string, string> = {};
    let bodyLines: string[] = [];
    let inHeader = true;

    // Parse header and body
    for (const line of lines) {
      const trimmed = line.trim();

      if (trimmed.startsWith('%')) {
        // Comment - skip
        continue;
      }

      if (inHeader && /^[A-Za-z]:/.test(trimmed)) {
        // Header field
        const key = trimmed[0].toUpperCase();
        const value = trimmed.substring(2).trim();
        header[key] = value;
      } else if (trimmed.length > 0) {
        inHeader = false;
        bodyLines.push(trimmed);
      }
    }

    // Validate required header fields
    if (!header['K']) {
      throw new ConversionError('MISSING_KEY', 'ABC header missing key signature (K:)', { measure: 0 });
    }

    // Parse attributes from header
    const attributes = this.parseHeader(header);

    // Parse body (measures)
    const measures = this.parseBody(bodyLines.join(' '), attributes);

    return {
      version: '1.0',
      title: header['T'],
      composer: header['C'],
      measures,
      attributes,
    };
  }

  private parseHeader(header: Record<string, string>): ScoreAttributes {
    // Parse key signature
    const keyStr = header['K'] || 'C';
    const key = this.parseKeySignature(keyStr);

    // Parse time signature (default to 4/4)
    const timeStr = header['M'] || '4/4';
    const time = this.parseTimeSignature(timeStr);

    // Parse clef (default to treble)
    const clefStr = header['K'] || ''; // Clef may be in key line
    const clef = this.parseClef(clefStr);

    return {
      clef,
      key,
      time,
      divisions: 480, // Standard divisions per quarter note
    };
  }

  private parseKeySignature(keyStr: string): KeySignature {
    // Parse key like "G", "Am", "F#m", "Bb"
    const match = keyStr.match(/^([A-G][#b]?)(m)?/);
    if (!match) {
      this.issues.warn(`Invalid key signature: ${keyStr}, defaulting to C`, undefined, 'INVALID_KEY');
      return { fifths: 0, mode: 'major' };
    }

    const keyName = match[1];
    const isMinor = match[2] === 'm';

    // Map key name to fifths
    const keyToFifths: Record<string, number> = {
      'Cb': -7, 'Gb': -6, 'Db': -5, 'Ab': -4, 'Eb': -3, 'Bb': -2, 'F': -1,
      'C': 0,
      'G': 1, 'D': 2, 'A': 3, 'E': 4, 'B': 5, 'F#': 6, 'C#': 7,
    };

    // For minor keys, we need the relative major's fifths
    // e.g., Am → C (0), Em → G (1), Bm → D (2)
    const relativeMajorMap: Record<string, string> = {
      'A': 'C', 'E': 'G', 'B': 'D', 'F#': 'A', 'C#': 'E',
      'G#': 'B', 'D#': 'F#', 'A#': 'C#',
      'D': 'F', 'G': 'Bb', 'C': 'Eb', 'F': 'Ab',
      'Bb': 'Db', 'Eb': 'Gb', 'Ab': 'Cb',
    };

    if (isMinor) {
      const relativeMajor = relativeMajorMap[keyName];
      if (!relativeMajor) {
        this.issues.warn(`Unknown minor key: ${keyName}, defaulting to A minor`, undefined, 'UNKNOWN_KEY');
        return { fifths: 0, mode: 'minor' };
      }
      const fifths = keyToFifths[relativeMajor];
      return { fifths: fifths ?? 0, mode: 'minor' };
    }

    const fifths = keyToFifths[keyName];
    if (fifths === undefined) {
      this.issues.warn(`Unknown key: ${keyName}, defaulting to C`, undefined, 'UNKNOWN_KEY');
      return { fifths: 0, mode: 'major' };
    }

    return { fifths, mode: 'major' };
  }

  private parseTimeSignature(timeStr: string): TimeSignature {
    if (timeStr === 'C') {
      return { beats: 4, beatType: 4, symbol: 'common' };
    }
    if (timeStr === 'C|') {
      return { beats: 2, beatType: 2, symbol: 'cut' };
    }

    const match = timeStr.match(/^(\d+)\/(\d+)$/);
    if (!match) {
      this.issues.error(`Invalid time signature: ${timeStr}`, undefined, 'INVALID_TIME');
      return { beats: 4, beatType: 4 };
    }

    const beats = parseInt(match[1], 10);
    const beatType = parseInt(match[2], 10);

    // Validate supported time signatures
    const supported = ['2/4', '3/4', '4/4', '6/8', '9/8'];
    if (!supported.includes(`${beats}/${beatType}`) && timeStr !== 'C') {
      this.issues.warn(
        `Time signature ${beats}/${beatType} may not be fully supported`,
        undefined,
        'UNSUPPORTED_TIME'
      );
    }

    return { beats, beatType };
  }

  private parseClef(keyStr: string): Clef {
    // Check for clef in key string like "K: C clef=bass"
    const clefMatch = keyStr.match(/clef=(\w+)/);
    if (clefMatch) {
      const clefName = clefMatch[1].toLowerCase();
      if (clefName === 'bass') {
        return { sign: 'F', line: 4 };
      }
    }

    // Default to treble
    return { sign: 'G', line: 2 };
  }

  private parseBody(body: string, attributes: ScoreAttributes): Measure[] {
    const measures: Measure[] = [];
    const barSeparators = /\|+/;
    const measureTokens = body.split(barSeparators);

    let measureNumber = 1;

    for (let i = 0; i < measureTokens.length; i++) {
      const token = measureTokens[i].trim();
      if (token.length === 0) continue;

      this.currentMeasure = measureNumber;
      const elements = this.parseMeasureContent(token, attributes, measureNumber);

      // Add barline at end of measure (except last)
      const isLast = i === measureTokens.length - 1;
      if (!isLast) {
        elements.push({
          type: 'barline',
          id: this.generateId(),
          barStyle: 'regular',
          voice: 0,
        });
      }

      measures.push({
        number: measureNumber++,
        elements,
      });
    }

    // Add final barline
    if (measures.length > 0) {
      const lastMeasure = measures[measures.length - 1];
      lastMeasure.elements.push({
        type: 'barline',
        id: this.generateId(),
        barStyle: 'light-heavy',
        voice: 0,
      });
    }

    return measures;
  }

  private parseMeasureContent(
    content: string,
    attributes: ScoreAttributes,
    measureNumber: number
  ): MeasureElement[] {
    const elements: MeasureElement[] = [];
    let voice = 0;

    // Simple tokenization - this is a basic implementation
    // A full implementation would need proper ABC token parsing
    const tokens = this.tokenize(content);
    let tripletRemaining = 0; // how many notes left in current triplet group

    for (const token of tokens) {
      // Tie: apply to preceding note/chord
      if (token === '-') {
        const prev = elements[elements.length - 1];
        if (prev && prev.type === 'note') {
          (prev as Note).tie = 'start';
        }
        continue;
      }

      // Triplet marker: next 3 notes get 2/3 duration
      if (token === '(3') {
        tripletRemaining = 3;
        continue;
      }

      const element = this.parseToken(token, attributes, measureNumber, voice);
      if (element) {
        // Apply triplet scaling: duration * 2/3
        if (tripletRemaining > 0 && (element.type === 'note' || element.type === 'rest')) {
          element.duration = Math.round(element.duration * 2 / 3);
          tripletRemaining--;
        }
        elements.push(element);
      }
    }

    return elements;
  }

  private tokenize(content: string): string[] {
    // Tokenize ABC content into individual elements
    // Handle chords [abc], tuplets (3, and regular notes
    const tokens: string[] = [];
    let i = 0;

    while (i < content.length) {
      const char = content[i];

      // Skip whitespace
      if (/\s/.test(char)) {
        i++;
        continue;
      }

      // Chord: [abc]
      if (char === '[') {
        let chord = '[';
        i++;
        while (i < content.length && content[i] !== ']') {
          chord += content[i];
          i++;
        }
        if (i < content.length) {
          chord += content[i]; // include ]
          i++;
        }
        tokens.push(chord);
        continue;
      }

      // Tuplet: (3
      if (char === '(' && content[i + 1] === '3') {
        tokens.push('(3');
        i += 2;
        continue;
      }

      // Grace note: {note}
      if (char === '{') {
        let grace = '{';
        i++;
        while (i < content.length && content[i] !== '}') {
          grace += content[i];
          i++;
        }
        if (i < content.length) {
          grace += content[i];
          i++;
        }
        tokens.push(grace);
        continue;
      }

      // Regular note or rest
      if (/[a-gA-GzZ]/.test(char)) {
        let note = char;
        i++;
        // Collect octave symbols, accidentals, duration numbers, dots
        while (i < content.length && /[,']/.test(content[i])) {
          note += content[i];
          i++;
        }
        // Check for duration
        while (i < content.length && /\d/.test(content[i])) {
          note += content[i];
          i++;
        }
        // Check for dot
        if (i < content.length && content[i] === '.') {
          note += content[i];
          i++;
        }
        tokens.push(note);
        continue;
      }

      // Accidental prefix
      if (/[\^_=]/.test(char)) {
        let accidental = char;
        i++;
        // Collect the note that follows
        if (i < content.length && /[a-gA-G]/.test(content[i])) {
          accidental += content[i];
          i++;
        }
        // Collect octave symbols
        while (i < content.length && /[,']/.test(content[i])) {
          accidental += content[i];
          i++;
        }
        // Collect duration digits
        while (i < content.length && /\d/.test(content[i])) {
          accidental += content[i];
          i++;
        }
        // Collect dot
        if (i < content.length && content[i] === '.') {
          accidental += content[i];
          i++;
        }
        tokens.push(accidental);
        continue;
      }

      // Tie symbol
      if (char === '-') {
        tokens.push('-');
        i++;
        continue;
      }

      // Skip unknown characters
      i++;
    }

    return tokens;
  }

  private parseToken(
    token: string,
    attributes: ScoreAttributes,
    measureNumber: number,
    voice: number
  ): MeasureElement | null {
    // Parse notes, chords, rests, etc.

    // Rest: z or x followed by duration
    if (token.startsWith('z') || token.startsWith('x')) {
      return this.parseRest(token, attributes, measureNumber, voice);
    }

    // Chord: [abc]
    if (token.startsWith('[')) {
      return this.parseChord(token, attributes, measureNumber, voice);
    }

    // Tuplet: (3
    if (token.startsWith('(3')) {
      // Tuplet marker - next notes form triplet
      // For v1, we'll handle this when parsing the following notes
      return null;
    }

    // Tie
    if (token === '-') {
      return null; // Tie is handled as a modifier on the preceding note
    }

    // Note: pitch + duration
    if (/^[=_^]?[a-gA-G][,']*\d*\.?(\/\d+)?$/.test(token)) {
      return this.parseNote(token, attributes, measureNumber, voice);
    }

    // Grace note: {note} or /note
    if (token.startsWith('{') || token.startsWith('/')) {
      return this.parseGraceNote(token, attributes, measureNumber, voice);
    }

    // Barline decorations (ignored for now)
    if (token.startsWith(':') || token === '|' || token === '||') {
      return null;
    }

    // Unknown token - warn and skip
    this.issues.warn(`Unknown token: ${token}`, { measure: measureNumber, voice }, 'UNKNOWN_TOKEN');
    return null;
  }

  private parseNote(
    token: string,
    attributes: ScoreAttributes,
    measureNumber: number,
    voice: number
  ): Note | null {
    // Parse accidental
    let accidental: Note['accidental'] | undefined;
    if (token.startsWith('^')) {
      accidental = 'sharp';
      token = token.substring(1);
    } else if (token.startsWith('_')) {
      accidental = 'flat';
      token = token.substring(1);
    } else if (token.startsWith('=')) {
      accidental = 'natural';
      token = token.substring(1);
    }

    // Parse pitch letter, octave symbols, duration, dot
    const pitchMatch = token.match(/^([a-gA-G])([,']*)(\d*)(\.?)(\/\d+)?$/);
    if (!pitchMatch) {
      this.issues.warn(`Invalid note: ${token}`, { measure: measureNumber, voice }, 'INVALID_NOTE');
      return null;
    }

    const stepRaw = pitchMatch[1];
    const step = stepRaw.toUpperCase() as Pitch['step'];
    const octaveSymbols = pitchMatch[2];

    // Calculate octave
    let octave = 4; // Default octave for lowercase (middle C area)
    if (stepRaw === stepRaw.toUpperCase()) {
      octave = 3; // Uppercase starts an octave lower
    }

    // Adjust for octave symbols
    for (const sym of octaveSymbols) {
      if (sym === "'") octave++;
      if (sym === ',') octave--;
    }

    // Parse duration
    const duration = this.parseDuration(token, attributes);

    // Validate pitch range
    const midiNote = this.pitchToMidi(step, octave, accidental === 'sharp' ? 1 : accidental === 'flat' ? -1 : 0);
    if (midiNote < 24 || midiNote > 96) {
      this.issues.error(
        `Pitch out of range: ${step}${octave} (MIDI ${midiNote})`,
        { measure: measureNumber, voice },
        'PITCH_OUT_OF_RANGE'
      );
      return null;
    }

    return {
      type: 'note',
      id: this.generateId(),
      duration,
      voice,
      pitch: { step, octave, alter: accidental ? (accidental === 'sharp' ? 1 : accidental === 'flat' ? -1 : 0) : undefined },
      accidental,
    };
  }

  private parseRest(
    token: string,
    attributes: ScoreAttributes,
    measureNumber: number,
    voice: number
  ): Rest {
    const duration = this.parseDuration(token.substring(1), attributes);
    return {
      type: 'rest',
      id: this.generateId(),
      duration,
      voice,
    };
  }

  private parseChord(
    token: string,
    attributes: ScoreAttributes,
    measureNumber: number,
    voice: number
  ): Chord | null {
    // Remove brackets
    const content = token.substring(1, token.length - 1);

    // Parse individual notes from content like "ceg" or "c e g"
    const notes: Note[] = [];
    let i = 0;

    while (i < content.length) {
      const char = content[i];

      // Skip whitespace
      if (/\s/.test(char)) {
        i++;
        continue;
      }

      // Check for accidental
      let accidental = '';
      if (/[\^_=]/.test(char)) {
        accidental = char;
        i++;
        if (i >= content.length) break;
      }

      // Get the note letter
      const noteChar = content[i];
      if (!/[a-gA-G]/.test(noteChar)) {
        i++;
        continue;
      }

      // Build the note token
      let noteToken = accidental + noteChar;
      i++;

      // Collect octave symbols
      while (i < content.length && /[,']/.test(content[i])) {
        noteToken += content[i];
        i++;
      }

      // Parse the note
      const note = this.parseNote(noteToken, attributes, measureNumber, voice);
      if (note) {
        notes.push(note);
      }
    }

    if (notes.length === 0) {
      return null;
    }

    if (notes.length > 4) {
      this.issues.warn(
        `Chord with ${notes.length} notes, limiting to 4`,
        { measure: measureNumber, voice },
        'CHORD_TOO_LARGE'
      );
      notes.splice(4);
    }

    // All notes in chord have same duration as first note
    const duration = notes[0].duration;

    return {
      type: 'chord',
      id: this.generateId(),
      duration,
      voice,
      notes,
    };
  }

  private parseGraceNote(
    token: string,
    attributes: ScoreAttributes,
    measureNumber: number,
    voice: number
  ): Note | null {
    // Remove { } or leading /
    let noteToken = token;
    if (token.startsWith('{')) {
      noteToken = token.substring(1, token.length - 1);
    } else if (token.startsWith('/')) {
      noteToken = token.substring(1);
    }

    const note = this.parseNote(noteToken, attributes, measureNumber, voice);
    if (note) {
      note.grace = true;
      // Grace notes have minimal duration
      note.duration = Math.floor(attributes.divisions / 8); // 32nd note equivalent
    }
    return note;
  }

  private parseDuration(token: string, attributes: ScoreAttributes): number {
    // Default to quarter note
    let divisions = attributes.divisions;

    // Look for duration modifiers in token
    const hasDot = token.includes('.');

    // Extract numeric duration if present
    const durationMatch = token.match(/(\d+)/);
    if (durationMatch) {
      const num = parseInt(durationMatch[1], 10);
      // In ABC: 1=whole, 2=half, 4=quarter, 8=eighth, 16=sixteenth
      divisions = attributes.divisions * (4 / num);
    }

    // Apply dot (adds half the value)
    if (hasDot) {
      divisions = Math.floor(divisions * 1.5);
    }

    return divisions;
  }

  private pitchToMidi(step: string, octave: number, alter: number): number {
    const stepValues: Record<string, number> = { 'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11 };
    const base = stepValues[step];
    return (octave + 1) * 12 + base + alter;
  }

  private generateId(): string {
    return `id_${Math.random().toString(36).substr(2, 9)}`;
  }
}
