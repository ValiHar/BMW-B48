// Shifts are relative to the installed part, in millimetres. Long wiring runs
// use separate projected centres so that each route stays legible at full travel.
export function piece(title, plate, callout, shift, description) {
  return { title, plates: [plate], callout, shift, description };
}

export function placed(title, plate, callout, target, description) {
  return { title, plates: [plate], callout, target, description };
}

export function cable(title, callout, target, description) {
  return { title, plates: ['12_2916'], callout, target, description };
}
