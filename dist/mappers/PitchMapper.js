"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PitchMapper = void 0;
class PitchMapper {
    // Map MIDI note number to ABC pitch notation
    static midiToABC(midiNote, alter) {
        if (midiNote < this.MIN_MIDI || midiNote > this.MAX_MIDI) {
            throw new Error(`Pitch ${midiNote} out of supported range (${this.MIN_MIDI}-${this.MAX_MIDI})`);
        }
        const octave = Math.floor(midiNote / 12) - 1;
        const pitchClass = midiNote % 12;
        const basePitches = ['C', 'C', 'D', 'D', 'E', 'F', 'F', 'G', 'G', 'A', 'A', 'B'];
        const accidentals = ['', '#', '', '#', '', '', '#', '', '#', '', '#', ''];
        let note = basePitches[pitchClass];
        let abcAccidental = '';
        // Handle explicit alteration from MusicXML
        if (alter !== undefined) {
            if (alter > 0)
                abcAccidental = '^';
            else if (alter < 0)
                abcAccidental = '_';
            else
                abcAccidental = '=';
        }
        else if (accidentals[pitchClass] === '#') {
            abcAccidental = '^';
        }
        // ABC convention: lowercase = octave 4+, uppercase = octave 3 and below
        let octaveSymbols = '';
        if (octave >= 5) {
            note = note.toLowerCase();
            octaveSymbols = "'".repeat(octave - 4);
        }
        else if (octave === 4) {
            note = note.toLowerCase();
        }
        else if (octave === 3) {
            note = note.toUpperCase();
        }
        else {
            note = note.toUpperCase();
            octaveSymbols = ','.repeat(3 - octave);
        }
        return abcAccidental + note + octaveSymbols;
    }
    // Map ABC pitch to MIDI note number
    static abcToMidi(abcPitch) {
        let i = 0;
        let alter = 0;
        // Parse accidental prefix
        if (abcPitch[i] === '^') {
            alter = 1;
            i++;
        }
        else if (abcPitch[i] === '_') {
            alter = -1;
            i++;
        }
        else if (abcPitch[i] === '=') {
            alter = 0;
            i++;
        }
        // Parse note letter
        const letter = abcPitch[i];
        if (!letter || !/[a-gA-G]/.test(letter)) {
            throw new Error(`Invalid ABC pitch: ${abcPitch}`);
        }
        i++;
        const step = letter.toUpperCase();
        const stepValues = { 'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11 };
        const base = stepValues[step];
        if (base === undefined) {
            throw new Error(`Invalid note letter: ${letter}`);
        }
        // Determine base octave from case
        let octave = letter === letter.toLowerCase() ? 4 : 3;
        // Parse octave modifiers
        while (i < abcPitch.length) {
            if (abcPitch[i] === "'") {
                octave++;
                i++;
            }
            else if (abcPitch[i] === ',') {
                octave--;
                i++;
            }
            else
                break;
        }
        const midiNote = (octave + 1) * 12 + base + alter;
        if (midiNote < this.MIN_MIDI || midiNote > this.MAX_MIDI) {
            throw new Error(`Pitch ${abcPitch} out of supported range (MIDI ${midiNote})`);
        }
        return { midiNote, alter };
    }
}
exports.PitchMapper = PitchMapper;
// MIDI note 24 (C,,) to 96 (c''')
PitchMapper.MIN_MIDI = 24;
PitchMapper.MAX_MIDI = 96;
//# sourceMappingURL=PitchMapper.js.map