#!/usr/bin/env node
/**
 * CLI bridge for abcify — called from Python via subprocess.
 *
 * Usage:
 *   echo "<musicxml>..." | node bridge.js to-abc
 *   echo "X:1\nT:..." | node bridge.js to-musicxml
 *
 * Exits 0 on success (result on stdout), 1 on error (message on stderr).
 */
const { ABCConverter } = require('./dist/index.js');

const [,, command] = process.argv;
if (!['to-abc', 'to-musicxml'].includes(command)) {
  process.stderr.write(`Usage: node bridge.js <to-abc|to-musicxml>\n`);
  process.exit(1);
}

let input = '';
process.stdin.setEncoding('utf-8');
process.stdin.on('data', chunk => { input += chunk; });
process.stdin.on('end', async () => {
  try {
    const converter = new ABCConverter();
    const result = command === 'to-abc'
      ? await converter.toABC(input)
      : await converter.toMusicXML(input);
    process.stdout.write(result);
    process.exit(0);
  } catch (err) {
    process.stderr.write(`${err.message || err}\n`);
    process.exit(1);
  }
});
