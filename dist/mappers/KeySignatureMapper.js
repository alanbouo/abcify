"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.KeySignatureMapper = void 0;
class KeySignatureMapper {
    static fifthsToABC(fifths, mode = 'major') {
        const keyInfo = this.FIFTHS_TO_KEY[fifths];
        if (!keyInfo) {
            throw new Error(`Key signature with ${fifths} fifths not supported`);
        }
        // Minor mode uses relative minor notation
        if (mode === 'minor') {
            const minorKey = this.getRelativeMinor(keyInfo.key);
            return `K:${minorKey}m`;
        }
        return `K:${keyInfo.key}`;
    }
    static abcToFifths(abcKey) {
        // Strip "K:" prefix if present
        let key = abcKey.startsWith('K:') ? abcKey.substring(2).trim() : abcKey.trim();
        // Check for minor
        const isMinor = key.endsWith('m');
        if (isMinor) {
            key = key.slice(0, -1);
        }
        // Map key names to fifths (major keys)
        const keyToFifths = {
            'Cb': -7, 'Gb': -6, 'Db': -5, 'Ab': -4, 'Eb': -3, 'Bb': -2, 'F': -1,
            'C': 0,
            'G': 1, 'D': 2, 'A': 3, 'E': 4, 'B': 5, 'F#': 6, 'C#': 7,
        };
        if (isMinor) {
            // Minor key: find relative major first
            const relativeMajorMap = {
                'A': 'C', 'E': 'G', 'B': 'D', 'F#': 'A', 'C#': 'E',
                'G#': 'B', 'D#': 'F#', 'A#': 'C#',
                'D': 'F', 'G': 'Bb', 'C': 'Eb', 'F': 'Ab',
                'Bb': 'Db', 'Eb': 'Gb', 'Ab': 'Cb',
            };
            const relativeMajor = relativeMajorMap[key];
            if (!relativeMajor) {
                throw new Error(`Unknown minor key: ${key}m`);
            }
            const fifths = keyToFifths[relativeMajor];
            if (fifths === undefined) {
                throw new Error(`Unknown minor key: ${key}m`);
            }
            return { fifths, mode: 'minor' };
        }
        const fifths = keyToFifths[key];
        if (fifths === undefined) {
            throw new Error(`Unknown key: ${key}`);
        }
        return { fifths, mode: 'major' };
    }
    static getRelativeMinor(majorKey) {
        const relativeMinors = {
            'C': 'A', 'G': 'E', 'D': 'B', 'A': 'F#',
            'E': 'C#', 'B': 'G#', 'F#': 'D#', 'C#': 'A#',
            'F': 'D', 'Bb': 'G', 'Eb': 'C', 'Ab': 'F',
            'Db': 'Bb', 'Gb': 'Eb', 'Cb': 'Ab',
        };
        return relativeMinors[majorKey] || majorKey.toLowerCase();
    }
}
exports.KeySignatureMapper = KeySignatureMapper;
// Map between MusicXML fifths and ABC key notation
// -7 to +7 (flats to sharps)
KeySignatureMapper.FIFTHS_TO_KEY = {
    [-7]: { key: 'Cb', mode: 'major' },
    [-6]: { key: 'Gb', mode: 'major' },
    [-5]: { key: 'Db', mode: 'major' },
    [-4]: { key: 'Ab', mode: 'major' },
    [-3]: { key: 'Eb', mode: 'major' },
    [-2]: { key: 'Bb', mode: 'major' },
    [-1]: { key: 'F', mode: 'major' },
    [0]: { key: 'C', mode: 'major' },
    [1]: { key: 'G', mode: 'major' },
    [2]: { key: 'D', mode: 'major' },
    [3]: { key: 'A', mode: 'major' },
    [4]: { key: 'E', mode: 'major' },
    [5]: { key: 'B', mode: 'major' },
    [6]: { key: 'F#', mode: 'major' },
    [7]: { key: 'C#', mode: 'major' },
};
//# sourceMappingURL=KeySignatureMapper.js.map