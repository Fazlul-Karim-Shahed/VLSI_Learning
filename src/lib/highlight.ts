export type TokenType =
  | 'plain'
  | 'comment'
  | 'string'
  | 'number'
  | 'keyword'
  | 'type'
  | 'system'
  | 'directive'
  | 'operator';

export interface HighlightToken {
  type: TokenType;
  value: string;
}

const SV_KEYWORDS = new Set([
  'module', 'endmodule', 'program', 'endprogram', 'interface', 'endinterface',
  'package', 'endpackage', 'class', 'endclass', 'extends', 'implements',
  'function', 'endfunction', 'task', 'endtask', 'virtual', 'pure', 'extern',
  'static', 'automatic', 'local', 'protected', 'const', 'typedef', 'struct',
  'union', 'enum', 'packed', 'tagged', 'super', 'this', 'new', 'null',
  'begin', 'end', 'fork', 'join', 'join_any', 'join_none', 'if', 'else',
  'case', 'casex', 'casez', 'endcase', 'default', 'for', 'foreach', 'while',
  'do', 'repeat', 'forever', 'return', 'break', 'continue', 'disable',
  'always', 'always_ff', 'always_comb', 'always_latch', 'initial', 'final',
  'assign', 'posedge', 'negedge', 'edge', 'or', 'and', 'not', 'xor',
  'input', 'output', 'inout', 'ref', 'modport', 'clocking', 'endclocking',
  'rand', 'randc', 'constraint', 'with', 'inside', 'dist', 'solve', 'before',
  'soft', 'unique', 'priority', 'property', 'endproperty', 'sequence',
  'endsequence', 'assert', 'assume', 'cover', 'covergroup', 'endgroup',
  'coverpoint', 'cross', 'bins', 'ignore_bins', 'illegal_bins', 'import',
  'export', 'parameter', 'localparam', 'genvar', 'generate', 'endgenerate',
  'wait', 'trigger', 'mailbox', 'semaphore', 'process', 'event', 'timescale',
]);

const SV_TYPES = new Set([
  'logic', 'reg', 'wire', 'bit', 'byte', 'shortint', 'int', 'longint',
  'integer', 'time', 'realtime', 'real', 'shortreal', 'string', 'void',
  'chandle', 'tri', 'tri0', 'tri1', 'wand', 'wor', 'supply0', 'supply1',
  'signed', 'unsigned', 'queue',
]);

const VHDL_KEYWORDS = new Set([
  'entity', 'architecture', 'is', 'begin', 'end', 'port', 'signal', 'variable',
  'constant', 'process', 'if', 'then', 'elsif', 'else', 'case', 'when',
  'others', 'for', 'loop', 'while', 'library', 'use', 'all', 'map', 'component',
  'generic', 'in', 'out', 'inout', 'downto', 'to', 'of', 'type', 'subtype',
  'std_logic', 'std_logic_vector', 'unsigned', 'signed', 'integer', 'rising_edge',
  'falling_edge', 'wait', 'until', 'report', 'severity', 'and', 'or', 'not', 'xor',
]);

const TCL_KEYWORDS = new Set([
  'set', 'proc', 'if', 'else', 'elseif', 'for', 'foreach', 'while', 'return',
  'puts', 'expr', 'list', 'dict', 'array', 'source', 'create_clock',
  'set_input_delay', 'set_output_delay', 'get_ports', 'get_pins', 'get_clocks',
  'read_verilog', 'read_sdc', 'set_false_path', 'set_multicycle_path',
]);

export function tokenizeCode(code: string, language: string): HighlightToken[] {
  const lang = language.toLowerCase();
  if (lang === 'text' || lang === 'output' || lang === 'plain') {
    return [{ type: 'plain', value: code }];
  }

  const tokens: HighlightToken[] = [];
  const isVhd = lang === 'vhdl';
  const isTcl = lang === 'tcl' || lang === 'bash' || lang === 'sh' || lang === 'sdc';
  const keywords = isVhd ? VHDL_KEYWORDS : isTcl ? TCL_KEYWORDS : SV_KEYWORDS;

  let i = 0;
  const len = code.length;

  const push = (type: TokenType, value: string) => {
    if (!value) return;
    const prev = tokens[tokens.length - 1];
    if (prev && prev.type === type) {
      prev.value += value;
    } else {
      tokens.push({ type, value });
    }
  };

  while (i < len) {
    const ch = code[i];
    const next = code[i + 1];

    // Comments
    if (!isVhd && !isTcl && ch === '/' && next === '/') {
      const end = code.indexOf('\n', i);
      const slice = end === -1 ? code.slice(i) : code.slice(i, end);
      push('comment', slice);
      i += slice.length;
      continue;
    }
    if (!isVhd && !isTcl && ch === '/' && next === '*') {
      const end = code.indexOf('*/', i + 2);
      const slice = end === -1 ? code.slice(i) : code.slice(i, end + 2);
      push('comment', slice);
      i += slice.length;
      continue;
    }
    if (isVhd && ch === '-' && next === '-') {
      const end = code.indexOf('\n', i);
      const slice = end === -1 ? code.slice(i) : code.slice(i, end);
      push('comment', slice);
      i += slice.length;
      continue;
    }
    if (isTcl && ch === '#') {
      const end = code.indexOf('\n', i);
      const slice = end === -1 ? code.slice(i) : code.slice(i, end);
      push('comment', slice);
      i += slice.length;
      continue;
    }

    // Strings
    if (ch === '"') {
      let j = i + 1;
      while (j < len) {
        if (code[j] === '\\' && j + 1 < len) {
          j += 2;
          continue;
        }
        if (code[j] === '"') {
          j++;
          break;
        }
        if (code[j] === '\n') break;
        j++;
      }
      push('string', code.slice(i, j));
      i = j;
      continue;
    }

    // Preprocessor directive / backtick macro in SV/Verilog
    if (!isVhd && !isTcl && ch === '`') {
      const match = code.slice(i).match(/^`[a-zA-Z_][a-zA-Z0-9_]*/);
      if (match) {
        push('directive', match[0]);
        i += match[0].length;
        continue;
      }
    }

    // System tasks/functions ($display, $fatal, $urandom_range)
    if (!isVhd && !isTcl && ch === '$') {
      const match = code.slice(i).match(/^\$[a-zA-Z_][a-zA-Z0-9_]*/);
      if (match) {
        push('system', match[0]);
        i += match[0].length;
        continue;
      }
    }

    // Sized Verilog/SV literals like 4'b1010, 8'hFF, '0, '1, 'x, 'z
    if (!isVhd && !isTcl) {
      const sizedMatch = code.slice(i).match(/^(?:\d+)?'[sS]?[bBoOdDhH][0-9a-fA-FxXzZ_?]+/);
      if (sizedMatch) {
        push('number', sizedMatch[0]);
        i += sizedMatch[0].length;
        continue;
      }
      const unbasedMatch = code.slice(i).match(/^'[01xXzZ](?![a-zA-Z0-9_])/);
      if (unbasedMatch) {
        push('number', unbasedMatch[0]);
        i += unbasedMatch[0].length;
        continue;
      }
    }

    // Numbers
    if (/[0-9]/.test(ch) && (i === 0 || !/[a-zA-Z_]/.test(code[i - 1]))) {
      const numMatch = code.slice(i).match(/^\d+(?:_\d+)*(?:\.\d+(?:[a-z]+)?)?/);
      if (numMatch) {
        push('number', numMatch[0]);
        i += numMatch[0].length;
        continue;
      }
    }

    // Identifiers / keywords / types
    if (/[a-zA-Z_]/.test(ch)) {
      const idMatch = code.slice(i).match(/^[a-zA-Z_][a-zA-Z0-9_]*/);
      if (idMatch) {
        const word = idMatch[0];
        const lookup = isVhd ? word.toLowerCase() : word;
        if (keywords.has(lookup)) {
          push('keyword', word);
        } else if (!isVhd && !isTcl && SV_TYPES.has(word)) {
          push('type', word);
        } else {
          push('plain', word);
        }
        i += word.length;
        continue;
      }
    }

    // Multi-char operators relevant to HDL
    if (!isVhd && !isTcl) {
      const opMatch = code.slice(i).match(/^(?:<=|>=|==|!=|===|!==|->|=>|::|<<|>>|&&|\|\|)/);
      if (opMatch) {
        push('operator', opMatch[0]);
        i += opMatch[0].length;
        continue;
      }
    }

    push('plain', ch);
    i++;
  }

  return tokens;
}
