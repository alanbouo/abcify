import { PitchMapper } from '../src/mappers/PitchMapper';
import { DurationMapper } from '../src/mappers/DurationMapper';
import { KeySignatureMapper } from '../src/mappers/KeySignatureMapper';

describe('PitchMapper', () => {
  describe('midiToABC', () => {
    it('should convert middle C (MIDI 60) to c', () => {
      expect(PitchMapper.midiToABC(60)).toBe('c');
    });

    it('should convert C4 with sharp to ^c', () => {
      expect(PitchMapper.midiToABC(61)).toBe('^c');
    });

    it('should convert high C (MIDI 72) to c\'', () => {
      expect(PitchMapper.midiToABC(72)).toBe('c\'');
    });

    it('should convert low C (MIDI 48) to C', () => {
      expect(PitchMapper.midiToABC(48)).toBe('C');
    });

    it('should throw for out-of-range pitch', () => {
      expect(() => PitchMapper.midiToABC(20)).toThrow('out of supported range');
    });
  });
});

describe('DurationMapper', () => {
  describe('durationToABC', () => {
    it('should convert quarter note to 4', () => {
      expect(DurationMapper.durationToABC('quarter', 0, false)).toEqual({ abc: '4', tie: false });
    });

    it('should convert dotted half note', () => {
      expect(DurationMapper.durationToABC('half', 1, false)).toEqual({ abc: '2.', tie: false });
    });

    it('should throw for double dots', () => {
      expect(() => DurationMapper.durationToABC('quarter', 2, false)).toThrow('Double dots not supported');
    });
  });
});

describe('KeySignatureMapper', () => {
  describe('fifthsToABC', () => {
    it('should convert C major (0 fifths)', () => {
      expect(KeySignatureMapper.fifthsToABC(0)).toBe('K:C');
    });

    it('should convert G major (1 fifth)', () => {
      expect(KeySignatureMapper.fifthsToABC(1)).toBe('K:G');
    });

    it('should convert F major (-1 fifths)', () => {
      expect(KeySignatureMapper.fifthsToABC(-1)).toBe('K:F');
    });

    it('should convert A minor (relative minor of C)', () => {
      expect(KeySignatureMapper.fifthsToABC(0, 'minor')).toBe('K:Am');
    });
  });
});
