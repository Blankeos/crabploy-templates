/** `${VAR}` references in a string, ignoring the compose-style escape `$${VAR}`. Returns [name, hasDefault]. */
export function refs(s: string): [string, boolean][] {
  const out: [string, boolean][] = [];
  const re = /(\$+)\{([A-Za-z_][A-Za-z0-9_]*)(:?[-+?][^}]*)?\}/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(s))) {
    if (m[1].length % 2 === 0) continue; // `$${X}` is a literal
    out.push([m[2], !!m[3]]);
  }
  return out;
}

export function* strings(v: unknown): Generator<string> {
  if (typeof v === "string") yield v;
  else if (Array.isArray(v)) for (const x of v) yield* strings(x);
  else if (v && typeof v === "object") for (const x of Object.values(v)) yield* strings(x);
}

/** Split on ":" except inside `${...}` (so `${VOL:-./data}:/data` keeps its default). */
export function splitColon(str: string): string[] {
  const out: string[] = [];
  let cur = "";
  let depth = 0;
  for (let i = 0; i < str.length; i++) {
    const c = str[i];
    if (c === "$" && str[i + 1] === "{") { depth++; cur += "${"; i++; continue; }
    if (c === "}" && depth > 0) depth--;
    if (c === ":" && depth === 0) { out.push(cur); cur = ""; continue; }
    cur += c;
  }
  out.push(cur);
  return out;
}
