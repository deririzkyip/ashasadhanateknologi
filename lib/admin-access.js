export const ADMIN_COOKIE = 'asht_private_admin';

export function isValidAdminKey(value) {
  const key = process.env.ADMIN_ACCESS_KEY || '';
  if (!key || typeof value !== 'string') return false;
  if (key.length !== value.length) return false;
  let difference = 0;
  for (let index = 0; index < key.length; index += 1) {
    difference |= key.charCodeAt(index) ^ value.charCodeAt(index);
  }
  return difference === 0;
}

