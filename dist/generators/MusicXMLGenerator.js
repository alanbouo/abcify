"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.MusicXMLGenerator = void 0;
const IssueCollector_1 = require("../ir/IssueCollector");
class MusicXMLGenerator {
    constructor(issues) {
        this.scoreDivisions = 480;
        this.issues = issues || new IssueCollector_1.IssueCollector();
    }
    generate(score) {
        this.scoreDivisions = score.attributes.divisions || 480;
        const lines = [];
        // XML declaration
        lines.push('<?xml version="1.0" encoding="UTF-8"?>');
        lines.push('<!DOCTYPE score-partwise PUBLIC "-//Recordare//DTD MusicXML 4.0 Partwise//EN" "http://www.musicxml.org/dtds/partwise.dtd">');
        lines.push('<score-partwise version="4.0">');
        // Work
        if (score.title) {
            lines.push('  <work>');
            lines.push(`    <work-title>${this.escapeXml(score.title)}</work-title>`);
            lines.push('  </work>');
        }
        // Part list
        lines.push('  <part-list>');
        lines.push('    <score-part id="P1">');
        lines.push('      <part-name>Music</part-name>');
        lines.push('    </score-part>');
        lines.push('  </part-list>');
        // Part
        lines.push('  <part id="P1">');
        for (const measure of score.measures) {
            lines.push(...this.generateMeasure(measure, score.attributes, measure.number === 1));
        }
        lines.push('  </part>');
        lines.push('</score-partwise>');
        return lines.join('\n');
    }
    getIssues() {
        return this.issues.getIssues();
    }
    generateMeasure(measure, attributes, isFirst) {
        const lines = [];
        lines.push(`    <measure number="${measure.number}">`);
        // Add attributes on first measure
        if (isFirst) {
            lines.push(...this.generateAttributes(attributes));
        }
        // Add elements
        for (const element of measure.elements) {
            lines.push(...this.generateElement(element, attributes));
        }
        lines.push('    </measure>');
        return lines;
    }
    generateAttributes(attrs) {
        const lines = [];
        lines.push('      <attributes>');
        // Divisions
        lines.push(`        <divisions>${attrs.divisions}</divisions>`);
        // Key
        lines.push('        <key>');
        lines.push(`          <fifths>${attrs.key.fifths}</fifths>`);
        if (attrs.key.mode !== 'major') {
            lines.push(`          <mode>${attrs.key.mode}</mode>`);
        }
        lines.push('        </key>');
        // Time
        lines.push('        <time>');
        if (attrs.time.symbol === 'common') {
            lines.push('          <symbol>common</symbol>');
        }
        else if (attrs.time.symbol === 'cut') {
            lines.push('          <symbol>cut</symbol>');
        }
        lines.push(`          <beats>${attrs.time.beats}</beats>`);
        lines.push(`          <beat-type>${attrs.time.beatType}</beat-type>`);
        lines.push('        </time>');
        // Clef
        lines.push('        <clef>');
        lines.push(`          <sign>${attrs.clef.sign}</sign>`);
        lines.push(`          <line>${attrs.clef.line}</line>`);
        lines.push('        </clef>');
        lines.push('      </attributes>');
        return lines;
    }
    generateElement(element, attrs) {
        switch (element.type) {
            case 'note':
                return this.generateNote(element);
            case 'rest':
                return this.generateRest(element);
            case 'chord':
                return this.generateChord(element);
            case 'barline':
                return this.generateBarline(element);
            default:
                return [];
        }
    }
    generateNote(note) {
        const lines = [];
        lines.push('      <note>');
        // Pitch
        lines.push('        <pitch>');
        lines.push(`          <step>${note.pitch.step}</step>`);
        if (note.pitch.alter) {
            lines.push(`          <alter>${note.pitch.alter}</alter>`);
        }
        lines.push(`          <octave>${note.pitch.octave}</octave>`);
        lines.push('        </pitch>');
        // Duration
        lines.push(`        <duration>${note.duration}</duration>`);
        // Type and dot (reverse-engineer from duration)
        const durInfo = this.durationToTypeAndDot(note.duration);
        if (durInfo) {
            lines.push(`        <type>${durInfo.type}</type>`);
            if (durInfo.dot) {
                lines.push('        <dot/>');
            }
        }
        // Voice
        lines.push(`        <voice>${note.voice + 1}</voice>`);
        // Accidental (if explicit)
        if (note.accidental) {
            lines.push(`        <accidental>${note.accidental}</accidental>`);
        }
        // Tie
        if (note.tie) {
            lines.push(`        <tie type="${note.tie}"/>`);
            lines.push(`        <notations><tied type="${note.tie}"/></notations>`);
        }
        lines.push('      </note>');
        return lines;
    }
    generateRest(rest) {
        const lines = [];
        lines.push('      <note>');
        lines.push('        <rest/>');
        lines.push(`        <duration>${rest.duration}</duration>`);
        const durInfo = this.durationToTypeAndDot(rest.duration);
        if (durInfo) {
            lines.push(`        <type>${durInfo.type}</type>`);
            if (durInfo.dot) {
                lines.push('        <dot/>');
            }
        }
        lines.push(`        <voice>${rest.voice + 1}</voice>`);
        lines.push('      </note>');
        return lines;
    }
    generateChord(chord) {
        const lines = [];
        chord.notes.forEach((note, index) => {
            lines.push('      <note>');
            if (index > 0) {
                lines.push('        <chord/>');
            }
            // Pitch
            lines.push('        <pitch>');
            lines.push(`          <step>${note.pitch.step}</step>`);
            if (note.pitch.alter) {
                lines.push(`          <alter>${note.pitch.alter}</alter>`);
            }
            lines.push(`          <octave>${note.pitch.octave}</octave>`);
            lines.push('        </pitch>');
            // Duration (all same in chord)
            lines.push(`        <duration>${chord.duration}</duration>`);
            const durInfo = this.durationToTypeAndDot(chord.duration);
            if (durInfo) {
                lines.push(`        <type>${durInfo.type}</type>`);
                if (durInfo.dot) {
                    lines.push('        <dot/>');
                }
            }
            lines.push(`        <voice>${chord.voice + 1}</voice>`);
            if (note.accidental) {
                lines.push(`        <accidental>${note.accidental}</accidental>`);
            }
            lines.push('      </note>');
        });
        return lines;
    }
    generateBarline(barline) {
        const lines = [];
        lines.push('      <barline location="right">');
        // Map bar style
        let style = barline.barStyle;
        if (style === 'repeat-start')
            style = 'heavy-light';
        if (style === 'repeat-end')
            style = 'light-heavy';
        if (style === 'repeat-both')
            style = 'light-heavy';
        lines.push(`        <bar-style>${style}</bar-style>`);
        if (barline.ending) {
            lines.push(`        <ending number="${barline.ending.number}" type="${barline.ending.type}"/>`);
        }
        lines.push('      </barline>');
        return lines;
    }
    durationToTypeAndDot(divisions) {
        const quarters = divisions / this.scoreDivisions;
        // Standard durations
        if (quarters === 4)
            return { type: 'whole', dot: false };
        if (quarters === 2)
            return { type: 'half', dot: false };
        if (quarters === 1)
            return { type: 'quarter', dot: false };
        if (quarters === 0.5)
            return { type: 'eighth', dot: false };
        if (quarters === 0.25)
            return { type: '16th', dot: false };
        // Dotted values (1.5× the base)
        if (quarters === 3)
            return { type: 'half', dot: true };
        if (quarters === 1.5)
            return { type: 'quarter', dot: true };
        if (quarters === 0.75)
            return { type: 'eighth', dot: true };
        if (quarters === 0.375)
            return { type: '16th', dot: true };
        if (quarters === 6)
            return { type: 'whole', dot: true };
        return null;
    }
    escapeXml(text) {
        return text
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&apos;');
    }
}
exports.MusicXMLGenerator = MusicXMLGenerator;
//# sourceMappingURL=MusicXMLGenerator.js.map