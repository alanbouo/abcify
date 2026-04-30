"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DurationMapper = void 0;
class DurationMapper {
    // Convert MusicXML duration to ABC
    static durationToABC(type, dots, isTied) {
        if (dots > 1) {
            throw new Error('Double dots not supported in v1');
        }
        const baseDuration = this.TYPE_TO_ABC[type];
        if (!baseDuration) {
            throw new Error(`Duration type ${type} not supported`);
        }
        const abc = dots === 1 ? baseDuration + '.' : baseDuration;
        return { abc, tie: isTied };
    }
    // Convert ABC duration to MusicXML type
    static abcToDuration(abc) {
        let remaining = abc;
        let tie = false;
        // Check for tie suffix
        if (remaining.endsWith('-')) {
            tie = true;
            remaining = remaining.slice(0, -1);
        }
        // Check for dot
        let dots = 0;
        if (remaining.endsWith('.')) {
            dots = 1;
            remaining = remaining.slice(0, -1);
        }
        // Extract numeric part
        const numMatch = remaining.match(/^(\d+)/);
        const numStr = numMatch ? numMatch[1] : '';
        const type = this.ABC_TO_TYPE[numStr];
        if (!type) {
            throw new Error(`ABC duration '${abc}' not supported`);
        }
        return { type, dots, tie };
    }
}
exports.DurationMapper = DurationMapper;
// Supported: whole (1), half (2), quarter (4), eighth (8), sixteenth (16)
// Plus single dot and ties
DurationMapper.TYPE_TO_ABC = {
    'whole': '1',
    'half': '2',
    'quarter': '4',
    'eighth': '8',
    '16th': '16',
};
DurationMapper.ABC_TO_TYPE = {
    '1': 'whole',
    '2': 'half',
    '4': 'quarter',
    '8': 'eighth',
    '16': '16th',
};
//# sourceMappingURL=DurationMapper.js.map