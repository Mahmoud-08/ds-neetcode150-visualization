// Runs every approach in every language and checks two things:
// the answer is right, and the steps match the ones the animation will show.
// Run it from this folder: node --experimental-strip-types verify.mjs

import { readFileSync, writeFileSync, readdirSync, mkdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';

const windows = process.platform === 'win32';
const python = windows ? 'python' : 'python3';
const cases = JSON.parse(readFileSync('cases.json', 'utf8'));

// Puts a step("name") call just before each line marked with "@step name".
function instrument(source, marker, call) {
  return source.split('\n').map((line, index) => {
    const match = line.trimEnd().match(marker);
    if (!match) return line;
    if (/^\s*(for|while|else|elif|\})/.test(line)) {
      throw new Error(`Line ${index + 1}: put the marker on a plain statement, not a loop or an else.`);
    }
    const indent = line.match(/^\s*/)[0];
    return `${indent}${call(match[1])}\n${line}`;
  }).join('\n');
}

const languages = {
  cpp(folder) {
    const code = instrument(readFileSync(`${folder}/solution.cpp`, 'utf8'), /\/\/ @step ([\w-]+)$/, (name) => `step("${name}");`);
    const file = `out/${folder}`;
    writeFileSync(`${file}.cpp`, `#include <iostream>
#include <string>
#include <vector>
using namespace std;
vector<string> steps;
void step(string name) { steps.push_back(name); }
${code}
int main() {
    string input;
    getline(cin, input);
    cout << (isValid(input) ? "true" : "false");
    for (int i = 0; i < steps.size(); i++) cout << " " << steps[i];
}
`);
    const program = windows ? `${file}.exe` : file;
    execFileSync('g++', ['-O1', '-o', program, `${file}.cpp`]);
    return (input) => execFileSync(program, { input: `${input}\n` });
  },
  python(folder) {
    const code = instrument(readFileSync(`${folder}/solution.py`, 'utf8'), /# @step ([\w-]+)$/, (name) => `step("${name}")`);
    const file = `out/${folder}.py`;
    writeFileSync(file, `steps = []
def step(name):
    steps.append(name)
${code}
answer = is_valid(input())
print(" ".join(["true" if answer else "false"] + steps))
`);
    return (input) => execFileSync(python, [file], { input: `${input}\n` });
  },
};

mkdirSync('out', { recursive: true });
let failures = 0;
for (const folder of readdirSync('.').filter((name) => /^\d-/.test(name))) {
  const { trace } = await import(`./${folder}/trace.ts`);
  for (const [language, prepare] of Object.entries(languages)) {
    const run = prepare(folder);
    for (const { input, expected } of cases) {
      const steps = [];
      const answer = trace(input, (name) => steps.push(name));
      const [gotAnswer, ...gotSteps] = run(input).toString().trim().split(' ');
      let problem = '';
      if (answer !== expected) problem = 'the trace gives the wrong answer';
      else if (gotAnswer !== String(expected)) problem = 'wrong answer';
      else if (gotSteps.join() !== steps.join()) problem = 'steps differ from the animation';
      if (!problem) continue;
      failures++;
      console.log(`FAIL ${folder} ${language} "${input}": ${problem}`);
    }
  }
}
console.log(failures ? `${failures} failures` : 'All approaches passed in every language.');
process.exitCode = failures ? 1 : 0;
