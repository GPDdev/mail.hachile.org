export const domain = "@hachile.org";
const localPart = /^[a-z0-9!#$%&'*+/=?^_\x60{|}~-]+(?:\.[a-z0-9!#$%&'*+/=?^_\x60{|}~-]+)*$/i;

export function requestedName(value) {
  if (typeof value !== "string" || /[\r\n]/.test(value)) return "";
  const trimmed = value.trim();
  const name = trimmed.toLowerCase().endsWith(domain) ? trimmed.slice(0, -domain.length) : trimmed;
  return name.length <= 64 && localPart.test(name) ? name : "";
}

export function contactAddress(value) {
  if (typeof value !== "string" || /[\r\n]/.test(value)) return "";
  const address = value.trim();
  const parts = address.split("@");
  if (address.length > 254 || parts.length !== 2 || parts[0].length > 64 || !localPart.test(parts[0])) return "";
  const label = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/i;
  return parts[1].split(".").every(part => label.test(part)) ? address : "";
}
