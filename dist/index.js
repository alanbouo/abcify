"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __exportStar = (this && this.__exportStar) || function(m, exports) {
    for (var p in m) if (p !== "default" && !Object.prototype.hasOwnProperty.call(exports, p)) __createBinding(exports, m, p);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.MusicXMLGenerator = exports.ABCGenerator = exports.ABCParser = exports.MusicXMLParser = exports.IssueCollector = exports.ClefMapper = exports.TimeSignatureMapper = exports.KeySignatureMapper = exports.DurationMapper = exports.PitchMapper = exports.ConversionError = exports.ABCConverter = void 0;
// Main exports
var converter_1 = require("./converter");
Object.defineProperty(exports, "ABCConverter", { enumerable: true, get: function () { return converter_1.ABCConverter; } });
var types_1 = require("./types");
Object.defineProperty(exports, "ConversionError", { enumerable: true, get: function () { return types_1.ConversionError; } });
// Mappers
var PitchMapper_1 = require("./mappers/PitchMapper");
Object.defineProperty(exports, "PitchMapper", { enumerable: true, get: function () { return PitchMapper_1.PitchMapper; } });
var DurationMapper_1 = require("./mappers/DurationMapper");
Object.defineProperty(exports, "DurationMapper", { enumerable: true, get: function () { return DurationMapper_1.DurationMapper; } });
var KeySignatureMapper_1 = require("./mappers/KeySignatureMapper");
Object.defineProperty(exports, "KeySignatureMapper", { enumerable: true, get: function () { return KeySignatureMapper_1.KeySignatureMapper; } });
var TimeSignatureMapper_1 = require("./mappers/TimeSignatureMapper");
Object.defineProperty(exports, "TimeSignatureMapper", { enumerable: true, get: function () { return TimeSignatureMapper_1.TimeSignatureMapper; } });
var ClefMapper_1 = require("./mappers/ClefMapper");
Object.defineProperty(exports, "ClefMapper", { enumerable: true, get: function () { return ClefMapper_1.ClefMapper; } });
// Internal Representation (IR)
__exportStar(require("./ir/Score"), exports);
var IssueCollector_1 = require("./ir/IssueCollector");
Object.defineProperty(exports, "IssueCollector", { enumerable: true, get: function () { return IssueCollector_1.IssueCollector; } });
// Parsers
var MusicXMLParser_1 = require("./parsers/MusicXMLParser");
Object.defineProperty(exports, "MusicXMLParser", { enumerable: true, get: function () { return MusicXMLParser_1.MusicXMLParser; } });
var ABCParser_1 = require("./parsers/ABCParser");
Object.defineProperty(exports, "ABCParser", { enumerable: true, get: function () { return ABCParser_1.ABCParser; } });
// Generators
var ABCGenerator_1 = require("./generators/ABCGenerator");
Object.defineProperty(exports, "ABCGenerator", { enumerable: true, get: function () { return ABCGenerator_1.ABCGenerator; } });
var MusicXMLGenerator_1 = require("./generators/MusicXMLGenerator");
Object.defineProperty(exports, "MusicXMLGenerator", { enumerable: true, get: function () { return MusicXMLGenerator_1.MusicXMLGenerator; } });
//# sourceMappingURL=index.js.map