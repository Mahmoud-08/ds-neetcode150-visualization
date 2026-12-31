export function trace(s: string, step: (name: string, message: string) => void): boolean {
  let changed = true;
  while (changed) {
    changed = false; step('new-pass', 'Scan from the left');
    for (let i = 0; i + 1 < s.length; i++) {
      const pair = s.slice(i, i + 2); step('look', `Look at ${pair}`);
      if (pair === '()' || pair === '[]' || pair === '{}') { s = s.slice(0, i) + s.slice(i + 2); step('remove', `Remove ${pair}`); changed = true; break; }
    }
  }
  step('finish', s === '' ? 'Nothing left' : 'Some brackets never matched'); return s === '';
}
