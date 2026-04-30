"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ABCConverter = void 0;
const types_1 = require("./types");
const MusicXMLParser_1 = require("./parsers/MusicXMLParser");
const ABCParser_1 = require("./parsers/ABCParser");
const ABCGenerator_1 = require("./generators/ABCGenerator");
const MusicXMLGenerator_1 = require("./generators/MusicXMLGenerator");
const IssueCollector_1 = require("./ir/IssueCollector");
class ABCConverter {
    constructor() {
        this.issues = new IssueCollector_1.IssueCollector();
        this.musicXMLParser = new MusicXMLParser_1.MusicXMLParser(this.issues);
        this.abcParser = new ABCParser_1.ABCParser(this.issues);
        this.abcGenerator = new ABCGenerator_1.ABCGenerator(this.issues);
        this.musicXMLGenerator = new MusicXMLGenerator_1.MusicXMLGenerator(this.issues);
    }
    async toABC(musicXML) {
        this.issues.clear();
        try {
            // Parse MusicXML to IR
            const score = this.musicXMLParser.parse(musicXML);
            // Generate ABC from IR
            const abc = this.abcGenerator.generate(score);
            // Check for issues
            const issues = this.issues.getIssues();
            const errors = issues.filter(i => i.severity === 'error');
            if (errors.length > 0) {
                throw new types_1.ConversionError('CONVERSION_ERRORS', `Conversion completed with ${errors.length} error(s)`, errors[0].location);
            }
            return abc;
        }
        catch (error) {
            if (error instanceof types_1.ConversionError) {
                throw error;
            }
            throw new types_1.ConversionError('PARSE_FAILURE', `Failed to convert MusicXML to ABC: ${error}`, { measure: 0 });
        }
    }
    async toMusicXML(abc) {
        this.issues.clear();
        try {
            // Parse ABC to IR
            const score = this.abcParser.parse(abc);
            // Generate MusicXML from IR
            const xml = this.musicXMLGenerator.generate(score);
            // Check for issues
            const issues = this.issues.getIssues();
            const errors = issues.filter(i => i.severity === 'error');
            if (errors.length > 0) {
                throw new types_1.ConversionError('CONVERSION_ERRORS', `Conversion completed with ${errors.length} error(s)`, errors[0].location);
            }
            return xml;
        }
        catch (error) {
            if (error instanceof types_1.ConversionError) {
                throw error;
            }
            throw new types_1.ConversionError('PARSE_FAILURE', `Failed to convert ABC to MusicXML: ${error}`, { measure: 0 });
        }
    }
    validate(abc) {
        this.issues.clear();
        try {
            // Parse ABC to validate structure
            this.abcParser.parse(abc);
            const issues = this.issues.getIssues();
            // Check for unsupported features
            this.validateAgainstRestrictions(abc, issues);
            return {
                valid: !issues.some(i => i.severity === 'error'),
                issues,
            };
        }
        catch (error) {
            return {
                valid: false,
                issues: [
                    {
                        severity: 'error',
                        message: `Validation failed: ${error}`,
                        code: 'VALIDATION_FAILURE',
                    },
                ],
            };
        }
    }
    validateAgainstRestrictions(abc, issues) {
        // Double dots
        if (/\d\.\./.test(abc)) {
            issues.push({
                severity: 'warning',
                message: 'Double dots not supported in v1',
                code: 'UNSUPPORTED_DOTS',
            });
        }
        // Advanced ornaments
        const advancedOrnaments = ['!turn!', '!mordent!'];
        for (const ornament of advancedOrnaments) {
            if (abc.includes(ornament)) {
                issues.push({
                    severity: 'warning',
                    message: `Advanced ornament ${ornament} may not be fully supported`,
                    code: 'UNSUPPORTED_ORNAMENT',
                });
            }
        }
        // Complex tuplets (only (3) is supported)
        if (/\([456789]/.test(abc)) {
            issues.push({
                severity: 'warning',
                message: 'Only triplets (3) are supported in v1',
                code: 'UNSUPPORTED_TUPLET',
            });
        }
        // Check for key signature limit
        const keyMatch = abc.match(/K:\s*([A-G][#b]?m?)/i);
        if (keyMatch) {
            const key = keyMatch[1];
            const sharpFlatMatch = key.match(/^([A-G])(#{1,7}|b{1,7})/);
            if (sharpFlatMatch) {
                const count = sharpFlatMatch[2].length;
                if (count > 7) {
                    issues.push({
                        severity: 'error',
                        message: 'Key signature exceeds 7 accidentals',
                        code: 'KEY_OUT_OF_RANGE',
                    });
                }
            }
        }
    }
}
exports.ABCConverter = ABCConverter;
//# sourceMappingURL=converter.js.map