import { existsSync } from "node:fs";
import { join } from "node:path";
import type { NextConfig } from "next";

// Le moteur du teckel bascule sur Rive dès qu'un fichier public/rive/teckel.riv est déposé
const hasRive = existsSync(join(__dirname, "public", "rive", "teckel.riv"));

const nextConfig: NextConfig = {
  env: { NEXT_PUBLIC_HAS_RIVE: hasRive ? "1" : "" },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    // Un package-lock.json existe plus haut dans le dossier utilisateur : on fixe la racine du projet
    root: __dirname,
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
