import world from "@/data/world-dots.json";
import congo from "@/data/congo-dots.json";

/**
 * Projection (équirectangulaire) cohérente avec les cartes de points générées.
 * Le point i de la grille représente le centre de sa cellule, d'où le −0,5.
 * Serveur uniquement (les JSON de points ne doivent pas partir côté client).
 */
export const worldXY = (lon: number, lat: number) => ({
  x: (lon + 180) / 2.5 - 0.5,
  y: (84 - lat) / 2.5 - 0.5,
});

export const worldPct = (lon: number, lat: number) => {
  const { x, y } = worldXY(lon, lat);
  return { x: (x / world.width) * 100, y: (y / world.height) * 100 };
};

export const congoPct = (lon: number, lat: number) => {
  const x = (lon - congo.lon0) / congo.step - 0.5;
  const y = (congo.latTop - lat) / congo.step - 0.5;
  return { x: (x / congo.width) * 100, y: (y / congo.height) * 100 };
};
