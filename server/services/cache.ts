import "server-only";
import { revalidatePath } from "next/cache";

/** Régénère tout le site public (toutes les pages, y compris /expertise/…) après une modification depuis l'admin. */
export const refreshPublic = () => revalidatePath("/", "layout");
