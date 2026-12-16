// @ts-nocheck
// Blender-style Python-like expression evaluator. Supports ^ and ** for powers,
// // for floor division, e/tau constants and the usual functions. Number fields
// evaluate what you type with it: "2*pi", "min(4, 3)", "1 if 3 > 2 else 0".
//
// Returns a finite number or null (invalid expression, unknown name, math error).

const CONSTS = new Map([
  ["pi", Math.PI],
  ["e", Math.E],
  ["tau", 2 * Math.PI],
  ["True", 1],
  ["False", 0],
]);

function cRound(x) {
  // C round(): halfway cases away from zero.
  return x < 0 ? -Math.floor(-x + 0.5) : Math.floor(x + 0.5);
}

function clamp(x, lo, hi) {
  return Math.max(lo, Math.min(hi, x));
}

const UNARY = {
  radians: (x) => (x * Math.PI) / 180,
  degrees: (x) => (x * 180) / Math.PI,
  abs: Math.abs,
  fabs: Math.abs,
  floor: Math.floor,
  ceil: Math.ceil,
  trunc: Math.trunc,
  round: cRound,
  int: Math.trunc,
  sin: Math.sin,
  cos: Math.cos,
  tan: Math.tan,
  asin: Math.asin,
  acos: Math.acos,
  atan: Math.atan,
  exp: Math.exp,
  log: Math.log,
  sqrt: Math.sqrt,
  clamp: (x) => clamp(x, 0, 1),
};

const BINARY = {
  atan2: (a, b) => Math.atan2(a, b),
  pow: (a, b) => Math.pow(a, b),
  fmod: (a, b) => a - Math.trunc(a / b) * b,
};

const TERNARY = {
  lerp: (a, b, x) => a * (1 - x) + b * x,
  clamp: (x, lo, hi) => clamp(x, lo, hi),
  smoothstep: (a, b, x) => {
    const t = clamp((x - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
  },
};

function callFunction(name, args) {
  if (name === "min" && args.length >= 1) return Math.min(...args);
  if (name === "max" && args.length >= 1) return Math.max(...args);
  if (name === "log" && args.length === 2) {
    return Math.log(args[0]) / Math.log(args[1]);
  }
  if (name === "clamp" && args.length === 3) {
    return TERNARY.clamp(args[0], args[1], args[2]);
  }
  if (args.length === 1 && Object.prototype.hasOwnProperty.call(UNARY, name)) {
    return UNARY[name](args[0]);
  }
  if (args.length === 2 && Object.prototype.hasOwnProperty.call(BINARY, name)) {
    return BINARY[name](args[0], args[1]);
  }
  if (args.length === 3 && Object.prototype.hasOwnProperty.call(TERNARY, name)) {
    return TERNARY[name](args[0], args[1], args[2]);
  }
  throw new EvalError(`bad call ${name}`);
}

class EvalError extends Error {}

function tokenize(src) {
  const tokens = [];
  let i = 0;
  const n = src.length;
  while (i < n) {
    const c = src[i];
    if (/\s/.test(c)) {
      i++;
      continue;
    }
    if (/[0-9.]/.test(c)) {
      const m = /^(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?/.exec(src.slice(i));
      if (!m || m[0] === ".") throw new EvalError("bad number");
      tokens.push({ type: "num", value: parseFloat(m[0]) });
      i += m[0].length;
      continue;
    }
    if (/[A-Za-z_]/.test(c)) {
      const m = /^[A-Za-z_][A-Za-z0-9_]*/.exec(src.slice(i));
      tokens.push({ type: "id", value: m[0] });
      i += m[0].length;
      continue;
    }
    const two = src.slice(i, i + 2);
    if (["**", "//", "==", "!=", "<=", ">="].includes(two)) {
      tokens.push({ type: "op", value: two });
      i += 2;
      continue;
    }
    if (c === "^") {
      tokens.push({ type: "op", value: "**" });
      i++;
      continue;
    }
    if ("+-*/%(),<>".includes(c)) {
      tokens.push({ type: "op", value: c });
      i++;
      continue;
    }
    throw new EvalError(`unexpected character ${c}`);
  }
  tokens.push({ type: "eof", value: "" });
  return tokens;
}

class Parser {
  constructor(tokens) {
    this.tokens = tokens;
    this.pos = 0;
  }

  peek() {
    return this.tokens[this.pos];
  }

  isOp(v) {
    const t = this.peek();
    return t.type === "op" && t.value === v;
  }

  isId(v) {
    const t = this.peek();
    return t.type === "id" && t.value === v;
  }

  take() {
    return this.tokens[this.pos++];
  }

  expectOp(v) {
    if (!this.isOp(v)) throw new EvalError(`expected ${v}`);
    return this.take();
  }

  parse() {
    if (this.peek().type === "eof") throw new EvalError("empty");
    const node = this.parseExpr();
    if (this.peek().type !== "eof") throw new EvalError("trailing tokens");
    return node;
  }

  parseExpr() {
    // Python conditional: a if cond else b
    let node = this.parseOr();
    if (this.isId("if")) {
      this.take();
      const cond = this.parseOr();
      if (!this.isId("else")) throw new EvalError("expected else");
      this.take();
      const other = this.parseExpr();
      node = { kind: "if", cond, yes: node, no: other };
    }
    return node;
  }

  parseOr() {
    let node = this.parseAnd();
    while (this.isId("or")) {
      this.take();
      node = { kind: "or", a: node, b: this.parseAnd() };
    }
    return node;
  }

  parseAnd() {
    let node = this.parseNot();
    while (this.isId("and")) {
      this.take();
      node = { kind: "and", a: node, b: this.parseNot() };
    }
    return node;
  }

  parseNot() {
    if (this.isId("not")) {
      this.take();
      return { kind: "not", a: this.parseNot() };
    }
    return this.parseCmp();
  }

  parseCmp() {
    let left = this.parseAdd();
    const ops = [];
    const rights = [];
    while (
      this.peek().type === "op" &&
      ["==", "!=", "<", "<=", ">", ">="].includes(this.peek().value)
    ) {
      ops.push(this.take().value);
      rights.push(this.parseAdd());
    }
    if (!ops.length) return left;
    return { kind: "cmp", left, ops, rights };
  }

  parseAdd() {
    let node = this.parseMul();
    while (this.isOp("+") || this.isOp("-")) {
      const op = this.take().value;
      node = { kind: "bin", op, a: node, b: this.parseMul() };
    }
    return node;
  }

  parseMul() {
    let node = this.parseUnary();
    while (this.isOp("*") || this.isOp("/") || this.isOp("//") || this.isOp("%")) {
      const op = this.take().value;
      node = { kind: "bin", op, a: node, b: this.parseUnary() };
    }
    return node;
  }

  parseUnary() {
    if (this.isOp("-")) {
      this.take();
      return { kind: "neg", a: this.parseUnary() };
    }
    if (this.isOp("+")) {
      this.take();
      return this.parseUnary();
    }
    return this.parsePower();
  }

  parsePower() {
    const base = this.parseAtom();
    if (this.isOp("**")) {
      this.take();
      return { kind: "bin", op: "**", a: base, b: this.parseUnary() };
    }
    return base;
  }

  parseAtom() {
    const t = this.peek();
    if (t.type === "num") {
      this.take();
      return { kind: "num", value: t.value };
    }
    if (t.type === "id") {
      this.take();
      if (this.isOp("(")) {
        this.take();
        const args = [];
        if (!this.isOp(")")) {
          args.push(this.parseExpr());
          while (this.isOp(",")) {
            this.take();
            args.push(this.parseExpr());
          }
        }
        this.expectOp(")");
        return { kind: "call", name: t.value, args };
      }
      if (CONSTS.has(t.value)) return { kind: "num", value: CONSTS.get(t.value) };
      throw new EvalError(`unknown name ${t.value}`);
    }
    if (this.isOp("(")) {
      this.take();
      const inner = this.parseExpr();
      this.expectOp(")");
      return inner;
    }
    throw new EvalError("unexpected token");
  }
}

function evaluate(node) {
  let v;
  switch (node.kind) {
    case "num":
      v = node.value;
      break;
    case "neg":
      v = -evaluate(node.a);
      break;
    case "if":
      v = evaluate(node.cond) ? evaluate(node.yes) : evaluate(node.no);
      break;
    case "or":
      v = evaluate(node.a) || evaluate(node.b) ? 1 : 0;
      break;
    case "and":
      v = evaluate(node.a) && evaluate(node.b) ? 1 : 0;
      break;
    case "not":
      v = evaluate(node.a) ? 0 : 1;
      break;
    case "cmp": {
      let left = evaluate(node.left);
      let ok = true;
      for (let i = 0; i < node.ops.length; i++) {
        const right = evaluate(node.rights[i]);
        const op = node.ops[i];
        if (op === "==") ok = ok && left === right;
        else if (op === "!=") ok = ok && left !== right;
        else if (op === "<") ok = ok && left < right;
        else if (op === "<=") ok = ok && left <= right;
        else if (op === ">") ok = ok && left > right;
        else ok = ok && left >= right;
        left = right;
      }
      v = ok ? 1 : 0;
      break;
    }
    case "bin": {
      const a = evaluate(node.a);
      const b = evaluate(node.b);
      switch (node.op) {
        case "+":
          v = a + b;
          break;
        case "-":
          v = a - b;
          break;
        case "*":
          v = a * b;
          break;
        case "/":
          if (b === 0) throw new EvalError("division by zero");
          v = a / b;
          break;
        case "//":
          if (b === 0) throw new EvalError("division by zero");
          v = Math.floor(a / b);
          break;
        case "%":
          if (b === 0) throw new EvalError("division by zero");
          v = a - Math.trunc(a / b) * b;
          break;
        case "**":
          v = Math.pow(a, b);
          break;
        default:
          throw new EvalError("bad op");
      }
      break;
    }
    case "call": {
      const args = node.args.map(evaluate);
      v = callFunction(node.name, args);
      break;
    }
    default:
      throw new EvalError("bad node");
  }
  if (!Number.isFinite(v)) throw new EvalError("not finite");
  return v;
}

export function evalNumber(text) {
  if (typeof text !== "string") return null;
  const src = text.trim();
  if (!src) return null;
  try {
    const ast = new Parser(tokenize(src)).parse();
    const value = evaluate(ast);
    return Number.isFinite(value) ? value : null;
  } catch {
    return null;
  }
}
