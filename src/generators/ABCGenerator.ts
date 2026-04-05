import { Score, Measure, Note, Rest, Chord, Barline, Pitch } from '../ir/Score';
import { IssueCollector } from '../ir/IssueCollector';

export class ABCGenerator {
  private issues: IssueCollector;
  private scoreDivisions: number = 480;

  constructor(issues?: IssueCollector) {
    this.issues = issues || new IssueCollector();
  }

  generate(score: Score): string {
    this.scoreDivisions = score.attributes.divisions || 480;
    const lines: string[] = [];

    // Header
    lines.push(`X:1`); // Reference number
    if (score.title) {
      lines.push(`T:${score.title}`);
    }
    if (score.composer) {
      lines.push(`C:${score.composer}`);
    }

    // Key signature
    const keyStr = this.formatKey(score.attributes.key);
    lines.push(`K:${keyStr}`);

    // Time signature
    const timeStr = this.formatTime(score.attributes.time);
    lines.push(`M:${timeStr}`);

    // Clef (if not treble)
    if (score.attributes.clef.sign === 'F') {
      // Replace last K: line with clef info
      lines[lines.length - 1] = `K:${keyStr} clef=bass`;
    }

    // Body
    const body = this.generateBody(score);
    lines.push(body);

    return lines.join('\n');
  }

  getIssues(): ReturnType<IssueCollector['getIssues']> {
    return this.issues.getIssues();
  }

  private formatKey(key: { fifths: number; mode: 'major' | 'minor' }): string {
    // Map fifths back to key name
    const fifthsToKey: Record<number, string> = {
      [-7]: 'Cb', [-6]: 'Gb', [-5]: 'Db', [-4]: 'Ab', [-3]: 'Eb', [-2]: 'Bb', [-1]: 'F',
      [0]: 'C',
      [1]: 'G', [2]: 'D', [3]: 'A', [4]: 'E', [5]: 'B', [6]: 'F#', [7]: 'C#',
    };

    let keyName = fifthsToKey[key.fifths] || 'C';

    if (key.mode === 'minor') {
      // Use relative minor name with 'm' suffix (ABC standard)
      const relativeMinors: Record<string, string> = {
        'C': 'Am', 'G': 'Em', 'D': 'Bm', 'A': 'F#m',
        'E': 'C#m', 'B': 'G#m', 'F#': 'D#m', 'C#': 'A#m',
        'F': 'Dm', 'Bb': 'Gm', 'Eb': 'Cm', 'Ab': 'Fm',
        'Db': 'Bbm', 'Gb': 'Ebm', 'Cb': 'Abm',
      };
      return relativeMinors[keyName] || keyName + 'm';
    }

    return keyName;
  }

  private formatTime(time: { beats: number; beatType: number; symbol?: string }): string {
    if (time.symbol === 'common') {
      return 'C';
    }
    if (time.symbol === 'cut') {
      return 'C|';
    }
    return `${time.beats}/${time.beatType}`;
  }

  private generateBody(score: Score): string {
    const lines: string[] = [];

    for (const measure of score.measures) {
      const measureContent: string[] = [];

      for (const element of measure.elements) {
        const str = this.formatElement(element);
        if (str) {
          measureContent.push(str);
        }
      }

      lines.push(measureContent.join(' '));
    }

    return lines.join(' | ');
  }

  private formatElement(element: Measure['elements'][number]): string | null {
    switch (element.type) {
      case 'note':
        return this.formatNote(element);
      case 'rest':
        return this.formatRest(element);
      case 'chord':
        return this.formatChord(element);
      case 'barline':
        return this.formatBarline(element);
      default:
        return null;
    }
  }

  private formatNote(note: Note): string {
    let result = '';

    // Accidental
    if (note.accidental === 'sharp') {
      result += '^';
    } else if (note.accidental === 'flat') {
      result += '_';
    } else if (note.accidental === 'natural') {
      result += '=';
    }

    // Pitch letter
    let letter = note.pitch.step.toLowerCase();
    if (note.pitch.octave <= 3) {
      letter = letter.toUpperCase();
    }
    result += letter;

    // Octave symbols
    const baseOctave = note.pitch.octave;
    if (letter === letter.toLowerCase()) {
      // Lowercase: add ' for each octave above 4
      if (baseOctave > 4) {
        result += "'".repeat(baseOctave - 4);
      }
    } else {
      // Uppercase: add , for each octave below 3
      if (baseOctave < 3) {
        result += ','.repeat(3 - baseOctave);
      }
    }

    // Duration
    const durationStr = this.formatDuration(note.duration);
    result += durationStr;

    return result;
  }

  private formatRest(rest: Rest): string {
    return 'z' + this.formatDuration(rest.duration);
  }

  private formatChord(chord: Chord): string {
    const notes = chord.notes.map(n => this.formatNote(n)).join(' ');
    return `[${notes}]`;
  }

  private formatBarline(barline: Barline): string {
    // Barlines are handled by measure separators, but we need special ones
    switch (barline.barStyle) {
      case 'repeat-start':
        return '|: ';
      case 'repeat-end':
        return ' :|';
      case 'repeat-both':
        return ':: ';
      case 'light-heavy':
        return ' |]';
      default:
        return '';
    }
  }

  private formatDuration(divisions: number): string {
    const qd = this.scoreDivisions;

    // Use integer multiples of divisions for exact comparison
    // Standard durations: whole=4q, half=2q, quarter=1q, eighth=0.5q, 16th=0.25q
    if (divisions === qd * 4) return '1';      // whole
    if (divisions === qd * 2) return '2';      // half
    if (divisions === qd)     return '';        // quarter (default unit)
    if (divisions * 2 === qd) return '8';      // eighth
    if (divisions * 4 === qd) return '16';     // sixteenth

    // Dotted durations: 1.5× the base value
    if (divisions === qd * 6) return '1.';     // dotted whole
    if (divisions === qd * 3) return '2.';     // dotted half
    if (divisions * 2 === qd * 3) return '.';  // dotted quarter (3/2 of q)
    if (divisions * 4 === qd * 3) return '8.'; // dotted eighth
    if (divisions * 8 === qd * 3) return '16.'; // dotted 16th

    // Fallback — compute ratio and approximate
    const ratio = divisions / qd;
    const abcDuration = 4 / ratio;

    if (abcDuration < 1) {
      return `/${Math.round(1 / abcDuration)}`;
    }
    if (abcDuration > 16) return '16';
    return '';
  }
}
