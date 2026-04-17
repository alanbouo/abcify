# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**abcify** is a bidirectional MusicXML ↔ ABC notation converter library. Its primary use cases are offline-first JS/TS conversion for SoloSuite, post-OMR cleanup, compact storage via ABC notation, and clean MusicXML export.

**v1 scope is intentionally restricted** to single-voice/single-staff with a limited symbol set for reliability. Do not expand supported features beyond what is documented without explicit intent.

## Commands

```bash
npm run build        # Compile TypeScript → dist/
npm run dev          # Watch mode
npm test             # Run Jest suite (requires 85% coverage)
npm run lint         # ESLint on src/
npm run clean        # Remove dist/

# Run a single test file
npx jest tests/mappers.test.ts

# Run tests matching a name pattern
npx jest -t "PitchMapper"

# Convert a MusicXML file via CLI script
npx ts-node scripts/test-musicxml.ts path/to/file.musicxml
```

Coverage thresholds are enforced at 85% for branches, functions, lines, and statements. `src/index.ts` is excluded from coverage.

## Architecture

The library uses a **parse → Internal Representation (IR) → generate** pipeline:

```
MusicXML ──→ MusicXMLParser ──→ Score (IR) ──→ ABCGenerator    ──→ ABC
ABC      ──→ ABCParser      ──→ Score (IR) ──→ MusicXMLGenerator ──→ MusicXML
```

### Key modules

- **`src/converter.ts`** — `ABCConverter` class, the public entry point. Implements `NotationConverter`, orchestrates the pipeline, and owns a shared `IssueCollector` passed to all parsers/generators.
- **`src/ir/Score.ts`** — Canonical IR types (`Score`, `Measure`, `Note`, `Rest`, `Chord`, `Barline`, `Pitch`, etc.). All inter-module data exchange uses these types. MusicXML divisions are normalized to 480 pulses per quarter note.
- **`src/ir/IssueCollector.ts`** — Centralized warning/error aggregation. A single instance flows through the entire pipeline; call `warn()`/`error()` with a code and optional location.
- **`src/parsers/`** — `MusicXMLParser` (uses `fast-xml-parser`) and `ABCParser` (hand-written tokenizer). Both emit a `Score`.
- **`src/generators/`** — `ABCGenerator` and `MusicXMLGenerator`. Both accept a `Score` and return a string.
- **`src/mappers/`** — Stateless, format-specific conversion helpers: `PitchMapper` (MIDI ↔ ABC pitch, range C,,–c'''), `DurationMapper` (note type ↔ ABC duration), `KeySignatureMapper` (fifths ↔ ABC key), `TimeSignatureMapper`, `ClefMapper`.

### v1 supported symbol set

| Category | Supported values |
|----------|-----------------|
| Pitches | C,, to c''' (MIDI 24–96) |
| Durations | Whole–1/16, single dot, ties |
| Accidentals | ♯ ♭ ♮ |
| Clefs | Treble (G), bass (F) |
| Key signatures | ±7 fifths, major/minor |
| Time signatures | 2/4, 3/4, 4/4, C, 6/8, 9/8 |
| Articulations | Staccato, accent, tenuto |
| Ornaments | Trill, mordent |
| Tuplets | Triplets (3:2) only |

Double-dotted notes, compound tuplets, multi-voice staves, and percussion clefs are out of scope.

## Test Layout

Tests live in `tests/` and are organized by concern:

- `converter.test.ts` — End-to-end pipeline via `ABCConverter`
- `mappers.test.ts` — Unit tests for all mapper classes
- `ir.test.ts` — IR type structure validation
- `issueCollector.test.ts` — `IssueCollector` behavior
- `p0-fixes.test.ts`, `p1-fixes.test.ts`, `p2-coverage.test.ts` — Regression and round-trip fidelity tests
- `tests/samples/` — `.abc` and `.musicxml` fixture files used by tests
