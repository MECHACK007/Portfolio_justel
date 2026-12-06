// Lance le site en local SANS la base de données : tout le contenu vient des fichiers du dossier /data.
// Utile pour prévisualiser des modifications de contenu avant de les envoyer en ligne (npm run dev:files).
// La connexion à l'admin et les formulaires qui écrivent en base ne fonctionnent pas dans ce mode.
import { spawn } from "node:child_process";

const child = spawn("npx", ["next", "dev", ...process.argv.slice(2)], {
  stdio: "inherit",
  shell: true,
  env: { ...process.env, DATABASE_URL: "" },
});
child.on("exit", (code) => process.exit(code ?? 0));
