export class ClefMapper {
  // Supported: treble, bass (v1 only)

  private static readonly CLEF_MAP: Record<string, string> = {
    'G': 'treble',    // G clef on line 2
    'F': 'bass',      // F clef on line 4
  };

  static toABC(sign: string, line: number): string {
    const clef = this.CLEF_MAP[sign];
    if (!clef) {
      // Default to treble with warning
      return 'clef=treble';
    }

    // Validate line position (G on 2, F on 4)
    if (sign === 'G' && line !== 2) {
      return 'clef=treble';
    }
    if (sign === 'F' && line !== 4) {
      return 'clef=bass';
    }

    return `clef=${clef}`;
  }

  static fromABC(abc: string): { sign: string; line: number } {
    // Extract clef name from formats like "clef=bass", "clef=treble", "bass", "treble"
    const clefMatch = abc.match(/(?:clef=)?(\w+)/);
    if (!clefMatch) {
      return { sign: 'G', line: 2 }; // Default treble
    }

    const clefName = clefMatch[1].toLowerCase();

    const ABC_TO_CLEF: Record<string, { sign: string; line: number }> = {
      'treble': { sign: 'G', line: 2 },
      'bass': { sign: 'F', line: 4 },
    };

    const result = ABC_TO_CLEF[clefName];
    if (!result) {
      return { sign: 'G', line: 2 }; // Default treble for unsupported clefs
    }

    return result;
  }
}
