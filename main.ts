import fs from "node:fs";
import path from "node:path";

const INPUT_DIR = "/input";
const OUTPUT_DIR = "/output";

const entry = fs
  .readdirSync(INPUT_DIR, { withFileTypes: true })
  .find((d) => d.isFile() || d.isSymbolicLink());

if (!entry) {
  process.exit(0);
}

const inputName = entry.name;
const id = inputName.endsWith(".in") ? inputName.slice(0, -3) : inputName;
const inputPath = path.join(INPUT_DIR, inputName);
const outputPath = path.join(OUTPUT_DIR, `${id}.out`);

fs.mkdirSync(OUTPUT_DIR, { recursive: true });

const buf = fs.readFileSync(inputPath);
const len = buf.length;

if (len === 0) {
  fs.writeFileSync(outputPath, "");
  process.exit(0);
}

const LF = 10;
const LPAREN = 40;
const RPAREN = 41;
const LBRACK = 91;
const RBRACK = 93;
const LBRACE = 123;
const RBRACE = 125;

let stack = new Uint8Array(16384);
let top = 0;
const out = [];
let i = 0;

for (; i < len; i++) {
  const b = buf[i];

  if (b === LF) {
    out.push(top === 0 ? "true\n" : "false\n");
    top = 0;
  } else if (b === LPAREN || b === LBRACK || b === LBRACE) {
    if (top === stack.length) {
      const next = new Uint8Array(stack.length * 2);
      next.set(stack);
      stack = next;
    }
    // Push expected closing bracket: ')' is '(' + 1; ']' and '}' are opener + 2.
    stack[top++] = b === LPAREN ? RPAREN : b + 2;
  } else if (b === RPAREN || b === RBRACK || b === RBRACE) {
    if (top === 0 || stack[top - 1] !== b) {
      out.push("false\n");
      top = 0;
      const nextLf = buf.indexOf(LF, i + 1);
      if (nextLf === -1) {
        break;
      }
      i = nextLf;
    } else {
      top--;
    }
  }
}

if (i === len && buf[len - 1] !== LF) {
  out.push(top === 0 ? "true\n" : "false\n");
}

fs.writeFileSync(outputPath, out.join(""));
