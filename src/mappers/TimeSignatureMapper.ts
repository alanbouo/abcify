export class TimeSignatureMapper {
  // Supported: 2/4, 3/4, 4/4, C (common time), 6/8, 9/8

  private static readonly SUPPORTED = new Set([
    '2/4', '3/4', '4/4', 'C', '6/8', '9/8',
  ]);

  static toABC(beats: number, beatType: number, symbol?: string): string {
    // Common time symbol
    if (symbol === 'common' || (beats === 4 && beatType === 4)) {
      return 'M:C';
    }

    const signature = `${beats}/${beatType}`;
    if (!this.SUPPORTED.has(signature)) {
      throw new Error(`Time signature ${signature} not supported in v1`);
    }

    return `M:${signature}`;
  }

  static fromABC(abc: string): { beats: number; beatType: number; symbol?: string } {
    // Strip "M:" prefix if present
    const value = abc.startsWith('M:') ? abc.substring(2).trim() : abc.trim();

    if (value === 'C') {
      return { beats: 4, beatType: 4, symbol: 'common' };
    }
    if (value === 'C|') {
      return { beats: 2, beatType: 2, symbol: 'cut' };
    }

    const match = value.match(/^(\d+)\/(\d+)$/);
    if (!match) {
      throw new Error(`Invalid time signature: ${abc}`);
    }

    const beats = parseInt(match[1], 10);
    const beatType = parseInt(match[2], 10);

    const signature = `${beats}/${beatType}`;
    if (!this.SUPPORTED.has(signature)) {
      throw new Error(`Time signature ${signature} not supported in v1`);
    }

    return { beats, beatType };
  }
}
