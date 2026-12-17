// Gera os ícones e as telas de abertura a partir da logo.
// Rode `npm run pwa:assets` quando a logo ou a cor de fundo mudar.
import { mkdir, readFile, writeFile } from "node:fs/promises";
import sharp from "sharp";

const LOGO = "public/img/logo-fundo-transparente.png";
const { backgroundColor, startupScreens } = JSON.parse(
  await readFile("src/lib/pwa/app-info.json", "utf8"),
);

const logo = await sharp(LOGO).trim().png().toBuffer();

/** Centraliza a logo em uma área, ocupando `scale` do menor lado. */
async function render(width, height, scale, background) {
  const size = Math.round(Math.min(width, height) * scale);
  const resized = await sharp(logo)
    .resize(size, size, { fit: "inside" })
    .toBuffer();

  return sharp({
    create: {
      width,
      height,
      channels: 4,
      background: background ?? { r: 0, g: 0, b: 0, alpha: 0 },
    },
  })
    .composite([{ input: resized, gravity: "centre" }])
    .png({ compressionLevel: 9, palette: true })
    .toBuffer();
}

/** Monta um .ico com imagens PNG, formato aceito por todos os navegadores atuais. */
function toIco(images) {
  const header = Buffer.alloc(6 + images.length * 16);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(images.length, 4);

  let offset = header.length;
  images.forEach(({ size, data }, index) => {
    const entry = 6 + index * 16;
    header.writeUInt8(size, entry);
    header.writeUInt8(size, entry + 1);
    header.writeUInt16LE(1, entry + 4);
    header.writeUInt16LE(32, entry + 6);
    header.writeUInt32LE(data.length, entry + 8);
    header.writeUInt32LE(offset, entry + 12);
    offset += data.length;
  });

  return Buffer.concat([header, ...images.map(({ data }) => data)]);
}

await mkdir("public/icons/startup", { recursive: true });

for (const size of [192, 512]) {
  await writeFile(
    `public/icons/icon-${size}.png`,
    await render(size, size, 0.8, backgroundColor),
  );
  // O Android recorta até 20% das bordas: a logo precisa caber no círculo central.
  await writeFile(
    `public/icons/maskable-${size}.png`,
    await render(size, size, 0.58, backgroundColor),
  );
}

await writeFile(
  "src/app/apple-icon.png",
  await render(180, 180, 0.74, backgroundColor),
);

const favicons = await Promise.all(
  [16, 32, 48].map(async (size) => ({ size, data: await render(size, size, 1) })),
);
await writeFile("src/app/favicon.ico", toIco(favicons));

for (const { width, height, ratio } of startupScreens) {
  await writeFile(
    `public/icons/startup/${width}x${height}@${ratio}.png`,
    await render(width * ratio, height * ratio, 0.4, backgroundColor),
  );
}
