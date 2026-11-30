// Déclarations des bibliothèques de conversion d'images sans types fournis.
declare module "heic-convert" {
  export default function convert(opts: { buffer: Buffer | ArrayBuffer | Uint8Array; format: "JPEG" | "PNG"; quality?: number }): Promise<ArrayBuffer>;
}
declare module "bmp-js" {
  const bmp: { decode(buffer: Buffer): { width: number; height: number; data: Buffer } };
  export default bmp;
}
