const PAIRS: Record<string, string> = { ')': '(', ']': '[', '}': '{' };
export function trace(s: string, step: (name: string, message: string) => void): boolean {
  const open: string[] = [];
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    step('read', `Read ${c}`);
    if (!(c in PAIRS)) { open.push(c); step('push', `${c} opens, so push it`); continue; }
    if (open.length === 0) { step('nothing-open', `${c} has nothing to close`); return false; }
    const top = open[open.length - 1];
    step('compare', `Does ${c} close ${top}?`);
    if (top !== PAIRS[c]) { step('mismatch', `${top} is still open`); return false; }
    open.pop(); step('pop', `${top} is closed, so pop it`);
  }
  step('finish', open.length ? 'Something is still open' : 'Everything closed');
  return open.length === 0;
}
