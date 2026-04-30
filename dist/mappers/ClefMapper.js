"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ClefMapper = void 0;
class ClefMapper {
    static toABC(sign, line) {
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
    static fromABC(abc) {
        // Extract clef name from formats like "clef=bass", "clef=treble", "bass", "treble"
        const clefMatch = abc.match(/(?:clef=)?(\w+)/);
        if (!clefMatch) {
            return { sign: 'G', line: 2 }; // Default treble
        }
        const clefName = clefMatch[1].toLowerCase();
        const ABC_TO_CLEF = {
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
exports.ClefMapper = ClefMapper;
// Supported: treble, bass (v1 only)
ClefMapper.CLEF_MAP = {
    'G': 'treble', // G clef on line 2
    'F': 'bass', // F clef on line 4
};
//# sourceMappingURL=ClefMapper.js.map