#!/usr/bin/env ts-node
/**
 * Test script for MusicXML → ABC conversion
 * Usage: npx ts-node scripts/test-musicxml.ts path/to/file.musicxml
 * Supports: .musicxml, .xml (plain XML) and .mxl (compressed)
 */

import { readFileSync, existsSync } from 'fs';
import { join, extname } from 'path';
import AdmZip from 'adm-zip';
import { ABCConverter } from '../src/converter';

function extractMXL(filePath: string): string {
  const zip = new AdmZip(filePath);
  const entries = zip.getEntries();
  
  // Find the main MusicXML file in the archive
  // Usually it's the only .xml file or listed in META-INF/container.xml
  let musicXMLEntry = entries.find(e => e.entryName.endsWith('.xml') && !e.entryName.includes('META-INF'));
  
  // If not found, try to read from container.xml
  if (!musicXMLEntry) {
    const containerEntry = entries.find(e => e.entryName === 'META-INF/container.xml');
    if (containerEntry) {
      const containerContent = containerEntry.getData().toString('utf-8');
      const rootfileMatch = containerContent.match(/<rootfile[^>]*full-path="([^"]*)"/);
      if (rootfileMatch) {
        const rootfilePath = rootfileMatch[1];
        musicXMLEntry = entries.find(e => e.entryName === rootfilePath);
      }
    }
  }
  
  if (!musicXMLEntry) {
    throw new Error('Could not find MusicXML file in .mxl archive');
  }
  
  return musicXMLEntry.getData().toString('utf-8');
}

async function main() {
  const args = process.argv.slice(2);
  
  if (args.length === 0) {
    console.log('Usage: npx ts-node scripts/test-musicxml.ts <path-to-musicxml-file>');
    console.log('\nSupported formats:');
    console.log('  - .musicxml (plain XML)');
    console.log('  - .xml (plain XML)');
    console.log('  - .mxl (compressed/zipped)');
    console.log('\nSample MusicXML files:');
    console.log('  - tests/samples/c-major-scale.musicxml');
    process.exit(1);
  }

  const filePath = args[0];

  // Check if file exists
  if (!existsSync(filePath)) {
    const fullPath = join(process.cwd(), filePath);
    if (!existsSync(fullPath)) {
      console.error(`Error: File not found: ${filePath}`);
      process.exit(1);
    }
  }

  console.log(`Converting: ${filePath}`);
  console.log('='.repeat(60));

  try {
    // Check file extension
    const ext = extname(filePath).toLowerCase();
    let musicXML: string;
    
    if (ext === '.mxl') {
      console.log('Detected .mxl (compressed) format, extracting...');
      musicXML = extractMXL(filePath);
      console.log('Extraction successful');
    } else {
      // Plain XML format
      musicXML = readFileSync(filePath, 'utf-8');
    }
    
    console.log('Input MusicXML length:', musicXML.length, 'chars');
    console.log('\nFirst 200 chars of input:');
    console.log(musicXML.substring(0, 200));
    console.log('...');

    // Create converter
    const converter = new ABCConverter();

    // Convert to ABC
    const abc = await converter.toABC(musicXML);

    console.log('\n' + '='.repeat(60));
    console.log('Output ABC notation:');
    console.log('='.repeat(60));
    console.log(abc);

    console.log('\n' + '='.repeat(60));
    console.log('Conversion complete!');

  } catch (error) {
    console.error('\nError during conversion:');
    console.error(error instanceof Error ? error.message : error);
    console.error('\nStack trace:', error instanceof Error ? error.stack : 'No stack');
    process.exit(1);
  }
}

main();
