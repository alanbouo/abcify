# abcify

Bidirectional MusicXML ↔ ABC notation converter for SoloSuite.

## Overview

Offline-first JS/TS converter for post-OMR cleanup → compact storage → clean export.

**Scope v1**: Single-voice/single-staff, restricted symbol set for reliability.

## Quick Start

```bash
npm install
npm run build
npm test
```

## Project Structure

```
abcify/
├── src/
│   ├── types.ts              # Core interfaces (ConversionError, NotationConverter)
│   ├── converter.ts          # Main ABCConverter — toABC(), toMusicXML(), validate()
│   ├── ir/
│   │   ├── Score.ts          # Internal Representation types (Score, Note, Chord, etc.)
│   │   └── IssueCollector.ts # Collects warnings/errors with location info
│   ├── parsers/
│   │   ├── MusicXMLParser.ts # MusicXML → IR (via fast-xml-parser)
│   │   └── ABCParser.ts      # ABC notation → IR
│   ├── generators/
│   │   ├── ABCGenerator.ts   # IR → ABC notation string
│   │   └── MusicXMLGenerator.ts # IR → MusicXML string
│   ├── mappers/
│   │   ├── PitchMapper.ts    # MIDI ↔ ABC pitch conversion
│   │   ├── DurationMapper.ts # Note duration conversion
│   │   ├── KeySignatureMapper.ts # Fifths ↔ ABC key
│   │   ├── TimeSignatureMapper.ts # Time sig ↔ ABC meter
│   │   └── ClefMapper.ts     # Clef sign ↔ ABC clef
│   └── index.ts              # Public exports
├── tests/
│   ├── converter.test.ts     # ABCConverter + ABCParser + ABCGenerator tests
│   ├── ir.test.ts            # IR type structure tests
│   ├── issueCollector.test.ts # IssueCollector tests
│   ├── mappers.test.ts       # Mapper unit tests
│   ├── p0-fixes.test.ts      # Tokenizer, extraction, key & pitch fixes
│   ├── p1-fixes.test.ts      # Reverse mappers, dots, divisions, triplets
│   ├── p2-coverage.test.ts   # MusicXML→ABC, round-trip fidelity, sample files
│   └── samples/              # .abc and .musicxml test fixtures
├── scripts/
│   └── test-musicxml.ts      # CLI tool: convert .musicxml/.mxl → ABC
├── package.json
├── tsconfig.json
├── jest.config.js
└── README.md
```

## Supported Symbols (v1)

| Category | Supported |
|----------|-----------|
| Pitches | C,, to c''' (MIDI 24-96) |
| Durations | Whole–1/16, single dot, ties |
| Accidentals | ♯ ♭ ♮ |
| Clefs | Treble, bass |
| Key Sigs | Up to 7♯/♭, major/minor |
| Time Sigs | 2/4, 3/4, 4/4, C, 6/8, 9/8 |
| Articulations | Staccato, accent, tenuto |
| Ornaments | Trill, mordent |
| Tuplets | Triplets (3:2) |

## Usage

```typescript
import { ABCConverter } from 'abcify';

const converter = new ABCConverter();

// MusicXML → ABC
const abc = await converter.toABC(musicXmlString);

// ABC → MusicXML
const xml = await converter.toMusicXML(abcString);

// Validate ABC
const { valid, issues } = converter.validate(abcString);
```

## Scripts

- `npm run build` — Compile TypeScript
- `npm run dev` — Watch mode compilation
- `npm test` — Run Jest tests
- `npm run test:watch` — Watch mode testing
- `npm run clean` — Remove dist/

## License

MIT
