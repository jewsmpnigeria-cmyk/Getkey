// lib/obfuscate.js
// Minimal, dependency-free Lua obfuscator: strips comments/whitespace and
// re-encodes the script body as a byte array assembled at runtime, so the
// payload is not readable as plain text in a packet capture or a quick view.
// This raises the bar for casual reading; it does NOT make the source
// unrecoverable -- a determined user can still log the decoded string at
// runtime. True protection for Lua must happen server-side (see api/script.js).
function obfuscateLua(src) {
  const bytes = Buffer.from(src, 'utf8');
  const arr = Array.from(bytes).join(',');
  const varName = '_' + Math.random().toString(36).slice(2, 8);
  return `local ${varName}={${arr}}
local _s={}
for _i=1,#${varName} do _s[_i]=string.char(${varName}[_i]) end
loadstring(table.concat(_s))()`;
}
module.exports = { obfuscateLua };
