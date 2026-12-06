// Turns a pasted text message into list items.
// Handles the ways a grocery list actually gets typed:
//   "6 bananas ( green or less ripe)"  -> qty 6, note "green or less ripe"
//   "Cream cheese 3"                    -> qty 3
//   "Milk 2 gallons"                    -> qty 2, unit "gallons"
//   "8 tomatoes 🍅"                     -> emoji dropped
//   "- eggs", "1. bread", "☐ rice"      -> bullets dropped

const NUM_WORDS = {
  a: 1, an: 1, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6,
  seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, couple: 2, '½': 0.5,
};
const NUM = '(\\d+(?:[.,]\\d+)?|½|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|an|a)';
const UNIT =
  '(half gallons?|gallons?|gal|lbs?|pounds?|oz|ounces?|packs?|pks?|packages?|pkgs?|boxes|box|bags?|cans?|bottles?|cartons?|' +
  'dozen|doz|bunch(?:es)?|loaves|loaf|jars?|cases?|heads?|containers?|tubs?|rolls?|liters?|kg|bars?|blocks?|bricks?|sticks?)';

const RE_EMOJI = /[\p{Extended_Pictographic}\p{Regional_Indicator}️‍⃣]/gu;
const RE_BULLET = /^\s*(?:[-*•·–—>]+|\d+[.)](?=\s)|\[\s?[xX]?\s?\]|[☐☑✓✔])\s*/;
const RE_NUM_UNIT = new RegExp(`(^|\\s)${NUM}\\s*${UNIT}\\b(\\s+of\\b)?`, 'i');
const RE_LEAD_QTY = /^(?:(\d+(?:\.\d+)?)\s*x?|x\s*(\d+)|(one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve))\s+/i;
const RE_TRAIL_QTY = /\s+(?:x\s*)?(\d+(?:\.\d+)?)\s*(?:x|pcs|pieces|ct|count)?$/i;
const RE_SIZE = /\b(?:size|sz|#|no\.?|number)\s*$/i;
const RE_NOT_ITEM =
  /^(?:thanks?|thank you|ty|thx|love(?: you)?|love,? mom|mom|that'?s (?:it|all)|please|pls|ok(?:ay)?|grocery list|shopping list|list|aldi(?: list)?)[!.\s]*$/i;

function toNum(s) {
  const k = String(s).toLowerCase();
  if (k in NUM_WORDS) return NUM_WORDS[k];
  const n = parseFloat(k.replace(',', '.'));
  return Number.isFinite(n) ? n : null;
}

function tidy(s) {
  return s
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/^(?:of|a|an|some|the)\s+/i, '')
    .replace(/^[\s,.;:\-–—]+|[\s,.;:\-–—]+$/g, '')
    .trim();
}

export function parseLine(raw) {
  let s = String(raw ?? '');
  s = s.replace(RE_EMOJI, ' ');
  s = s.replace(/[“”„‟"]/g, ' ').replace(/^[\s'‘’]+|[\s'‘’]+$/g, '');
  s = s.replace(RE_BULLET, '');
  if (!s.trim() || /:\s*$/.test(s) || RE_NOT_ITEM.test(s.trim())) return null;

  // Notes: anything in parentheses (closing paren optional), or after a spaced dash.
  const notes = [];
  s = s.replace(/\(([^)]*)\)?/g, (_, n) => {
    if (n.trim()) notes.push(n.trim());
    return ' ';
  });
  const dash = s.match(/\s[-–—]\s+(.+)$/);
  if (dash) {
    notes.push(dash[1].trim());
    s = s.slice(0, dash.index);
  }

  let qty = null;
  let unit = null;

  // "2 gallons", "a bag of", "3 cans" anywhere in the line
  const nu = s.match(RE_NUM_UNIT);
  if (nu) {
    const rest = tidy(s.slice(0, nu.index) + ' ' + s.slice(nu.index + nu[0].length));
    if (rest) {
      qty = toNum(nu[2]);
      unit = nu[3].toLowerCase();
      s = rest;
    }
  }

  if (qty == null) {
    const lead = s.trim().match(RE_LEAD_QTY);
    if (lead) {
      const rest = tidy(s.trim().slice(lead[0].length));
      if (rest) {
        qty = toNum(lead[1] || lead[2] || lead[3]);
        s = rest;
      }
    }
  }

  if (qty == null) {
    const t = s.trim();
    const trail = t.match(RE_TRAIL_QTY);
    if (trail && !RE_SIZE.test(t.slice(0, trail.index))) {
      const rest = tidy(t.slice(0, trail.index));
      if (rest) {
        qty = toNum(trail[1]);
        s = rest;
      }
    }
  }

  const name = tidy(s.replace(/^\s*(?:a|an|some)\s+/i, ''));
  if (!name || !/[a-z]/i.test(name)) return null;

  return {
    raw: String(raw).trim(),
    name: name.charAt(0).toUpperCase() + name.slice(1),
    qty,
    unit,
    note: notes.join('; '),
  };
}

export function parseList(text) {
  let lines = String(text ?? '').split(/\r?\n|;/);
  const filled = lines.filter((l) => l.trim());
  // "milk, eggs, bread" typed on one line
  if (filled.length === 1 && filled[0].includes(',')) lines = filled[0].split(',');
  return lines.map(parseLine).filter(Boolean);
}

export function qtyLabel(item) {
  if (item.qty == null) return '';
  const n = Number.isInteger(item.qty) ? String(item.qty) : String(item.qty);
  return item.unit ? `${n} ${item.unit}` : `×${n}`;
}
