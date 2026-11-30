import "server-only";
import bcrypt from "bcryptjs";

const COST = 12;
export const hashPassword = (p: string) => bcrypt.hash(p, COST);
// Hash factice : on compare toujours, même si l'email est inconnu (temps de réponse constant).
const DUMMY = bcrypt.hashSync("dummy-password-for-constant-time", COST);
export async function verifyPassword(p: string, hash: string | undefined) {
  const ok = await bcrypt.compare(p, hash ?? DUMMY);
  return Boolean(hash) && ok;
}
