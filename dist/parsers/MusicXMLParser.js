"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.MusicXMLParser = void 0;
const fast_xml_parser_1 = require("fast-xml-parser");
const IssueCollector_1 = require("../ir/IssueCollector");
const types_1 = require("../types");
const xmlParser = new fast_xml_parser_1.XMLParser({
    ignoreAttributes: false,
    attributeNamePrefix: '',
    parseAttributeValue: false,
    trimValues: true,
});
class MusicXMLParser {
    constructor(issues) {
        this.issues = issues || new IssueCollector_1.IssueCollector();
    }
    parse(xmlString) {
        try {
            const parsed = xmlParser.parse(xmlString);
            return this.convertToIR(parsed);
        }
        catch (error) {
            throw new types_1.ConversionError('PARSE_FAILURE', `Failed to parse MusicXML: ${error}`, { measure: 0 });
        }
    }
    getIssues() {
        return this.issues.getIssues();
    }
    convertToIR(parsed) {
        try {
            const scorePartwise = parsed['score-partwise'];
            if (!scorePartwise) {
                throw new types_1.ConversionError('NO_SCORE_PARTWISE', 'No score-partwise element found in MusicXML', { measure: 0 });
            }
            // Get parts - handle both single part and array of parts
            let parts = scorePartwise.part;
            if (!parts) {
                throw new types_1.ConversionError('NO_PARTS', 'No parts found in MusicXML', { measure: 0 });
            }
            if (!Array.isArray(parts)) {
                parts = [parts];
            }
            // Use first part
            const part = parts[0];
            // Get measures - handle both single measure and array
            let measures = part.measure;
            if (!measures) {
                throw new types_1.ConversionError('NO_MEASURES', 'No measures found in MusicXML', { measure: 0 });
            }
            if (!Array.isArray(measures)) {
                measures = [measures];
            }
            const firstMeasure = measures[0];
            if (!firstMeasure) {
                throw new types_1.ConversionError('NO_FIRST_MEASURE', 'First measure is null', { measure: 0 });
            }
            const initialAttributes = this.extractAttributes(firstMeasure);
            const convertedMeasures = measures.map((mxMeasure, index) => this.convertMeasure(mxMeasure, index + 1, initialAttributes));
            // Try to get work title from the parsed structure
            const work = scorePartwise.work;
            const title = work?.['work-title'];
            return {
                version: '1.0',
                title,
                measures: convertedMeasures,
                attributes: initialAttributes,
            };
        }
        catch (error) {
            if (error instanceof types_1.ConversionError) {
                throw error;
            }
            throw new types_1.ConversionError('CONVERT_ERROR', `Error converting MusicXML: ${error}`, { measure: 0 });
        }
    }
    extractAttributes(mxMeasure) {
        // Find attributes element in measure
        const attributes = mxMeasure.attributes;
        if (!attributes) {
            throw new types_1.ConversionError('NO_ATTRIBUTES', 'No attributes found in first measure', { measure: 1 });
        }
        // Get divisions
        const divisions = parseInt(attributes.divisions, 10) || 480;
        // Get key
        const key = attributes.key || {};
        const fifths = parseInt(key.fifths, 10) || 0;
        const mode = key.mode || 'major';
        // Get time
        const time = attributes.time || {};
        const beats = parseInt(time.beats, 10) || 4;
        const beatType = parseInt(time['beat-type'], 10) || 4;
        // Get clef
        const clef = attributes.clef || {};
        const sign = clef.sign || 'G';
        const line = parseInt(clef.line, 10) || 2;
        return {
            clef: { sign: sign, line },
            key: { fifths, mode: mode },
            time: { beats, beatType, symbol: undefined },
            divisions,
        };
    }
    convertMeasure(mxMeasure, measureNumber, scoreAttributes) {
        const elements = [];
        let currentChord = [];
        // Get all note and barline elements from measure
        let notes = mxMeasure.note;
        if (notes) {
            if (!Array.isArray(notes)) {
                notes = [notes];
            }
            for (const noteData of notes) {
                const parsedNote = this.convertNote(noteData, measureNumber, scoreAttributes);
                // Handle rests - they can't be part of chords
                if (parsedNote.type === 'rest') {
                    // Flush any pending chord first
                    if (currentChord.length > 0) {
                        if (currentChord.length === 1) {
                            elements.push(currentChord[0]);
                        }
                        else {
                            elements.push(this.createChord(currentChord, scoreAttributes));
                        }
                        currentChord = [];
                    }
                    elements.push(parsedNote);
                    continue;
                }
                // It's a note (not a rest)
                const note = parsedNote;
                // Check if this note has a chord element
                const hasChord = 'chord' in noteData;
                if (hasChord) {
                    currentChord.push(note);
                }
                else {
                    if (currentChord.length > 0) {
                        if (currentChord.length === 1) {
                            elements.push(currentChord[0]);
                        }
                        else {
                            elements.push(this.createChord(currentChord, scoreAttributes));
                        }
                        currentChord = [];
                    }
                    currentChord.push(note);
                }
            }
        }
        // Flush any remaining chord at end of measure
        if (currentChord.length > 0) {
            if (currentChord.length === 1) {
                elements.push(currentChord[0]);
            }
            else {
                elements.push(this.createChord(currentChord, scoreAttributes));
            }
        }
        // Extract barlines
        let barline = mxMeasure.barline;
        if (barline) {
            if (!Array.isArray(barline)) {
                barline = [barline];
            }
            for (const bl of barline) {
                elements.push(this.convertBarline(bl, measureNumber));
            }
        }
        return { number: measureNumber, elements };
    }
    convertNote(mxNote, measureNumber, scoreAttributes) {
        // Get duration
        const duration = parseInt(mxNote.duration, 10) || 0;
        // Get voice (default to 1 if not specified)
        const voice = parseInt(mxNote.voice, 10) || 1;
        const voiceIndex = voice - 1; // Convert to 0-based
        // Check for rest
        if (mxNote.rest !== undefined) {
            return {
                type: 'rest',
                id: this.generateId(),
                duration,
                voice: voiceIndex,
            };
        }
        // Get pitch
        const pitch = mxNote.pitch || {};
        const step = pitch.step || 'C';
        const octave = parseInt(pitch.octave, 10) || 4;
        const alter = parseInt(pitch.alter, 10) || 0;
        const note = {
            type: 'note',
            id: this.generateId(),
            duration,
            voice: voiceIndex,
            pitch: {
                step,
                octave,
                alter: alter !== 0 ? alter : undefined,
            },
        };
        // Extract accidental
        if (mxNote.accidental) {
            const accMap = {
                'sharp': 'sharp', 'flat': 'flat', 'natural': 'natural',
            };
            note.accidental = accMap[mxNote.accidental];
        }
        // Extract tie
        const tie = this.convertTie(mxNote.tie);
        if (tie) {
            note.tie = tie;
        }
        // Extract grace note
        if (mxNote.grace !== undefined) {
            note.grace = true;
        }
        // Extract articulations
        const notations = mxNote.notations;
        if (notations) {
            const arts = notations.articulations;
            if (arts) {
                const artList = [];
                if (arts.staccato !== undefined)
                    artList.push('staccato');
                if (arts.accent !== undefined)
                    artList.push('accent');
                if (arts.tenuto !== undefined)
                    artList.push('tenuto');
                if (artList.length > 0)
                    note.articulations = artList;
            }
            // Extract ornaments
            const orns = notations.ornaments;
            if (orns) {
                const ornList = [];
                if (orns['trill-mark'] !== undefined)
                    ornList.push('trill');
                if (orns.mordent !== undefined)
                    ornList.push('mordent');
                if (ornList.length > 0)
                    note.ornaments = ornList;
            }
        }
        // Validate pitch range (C,, to c''', MIDI 24-96)
        const midiNote = this.pitchToMidi(step, octave, alter);
        if (midiNote < 24 || midiNote > 96) {
            this.issues.warn(`Pitch out of range: ${step}${octave} (MIDI ${midiNote})`, { measure: measureNumber, voice: voiceIndex }, 'PITCH_OUT_OF_RANGE');
        }
        return note;
    }
    createChord(notes, scoreAttributes) {
        // All notes should have same duration and voice
        const firstNote = notes[0];
        // Sort by pitch (lowest to highest)
        const sortedNotes = [...notes].sort((a, b) => this.pitchToMidi(a.pitch.step, a.pitch.octave, a.pitch.alter || 0) -
            this.pitchToMidi(b.pitch.step, b.pitch.octave, b.pitch.alter || 0));
        // Validate chord size
        if (sortedNotes.length > 4) {
            this.issues.warn(`Chord with ${sortedNotes.length} notes, limiting to 4`, undefined, 'CHORD_TOO_LARGE');
            sortedNotes.splice(4);
        }
        return {
            type: 'chord',
            id: this.generateId(),
            duration: firstNote.duration,
            voice: firstNote.voice,
            notes: sortedNotes,
        };
    }
    convertBarline(mxBarline, measureNumber) {
        const barStyle = mxBarline['bar-style'] || 'regular';
        // Validate bar style
        const supportedStyles = ['regular', 'dotted', 'dashed', 'light-heavy', 'heavy-light', 'repeat-start', 'repeat-end', 'repeat-both'];
        if (!supportedStyles.includes(barStyle)) {
            this.issues.warn(`Bar style '${barStyle}' simplified to 'regular'`, { measure: measureNumber }, 'UNSUPPORTED_BAR_STYLE');
        }
        return {
            type: 'barline',
            id: this.generateId(),
            barStyle: barStyle,
            voice: 0, // Barlines apply to all voices
        };
    }
    convertTie(tie) {
        if (!tie)
            return undefined;
        if (tie.type === 'start')
            return 'start';
        if (tie.type === 'stop')
            return 'stop';
        return undefined;
    }
    pitchToMidi(step, octave, alter) {
        const stepValues = { 'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11 };
        const base = stepValues[step];
        return (octave + 1) * 12 + base + alter;
    }
    generateId() {
        return `id_${Math.random().toString(36).substr(2, 9)}`;
    }
}
exports.MusicXMLParser = MusicXMLParser;
//# sourceMappingURL=MusicXMLParser.js.map