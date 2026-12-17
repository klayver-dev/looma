/**
 * Desenha o fogo em faixas: quanto mais alto, mais a chama balança, e a base
 * fica presa. `seconds` em `null` desenha parado.
 */
export function drawFlame(
  canvas: HTMLCanvasElement,
  image: HTMLImageElement,
  seconds: number | null,
  large: boolean,
) {
  const context = canvas.getContext("2d");
  const { clientWidth, clientHeight } = canvas;
  if (!context || !clientWidth || !image.naturalWidth) return;

  const ratio = Math.min(devicePixelRatio || 1, 2);
  const width = Math.round(clientWidth * ratio);
  const height = Math.round(clientHeight * ratio);
  if (canvas.width !== width || canvas.height !== height) {
    canvas.width = width;
    canvas.height = height;
  }
  context.clearRect(0, 0, width, height);

  const t = seconds ?? 0;
  const moves = seconds === null ? 0 : 1;

  const layer = (
    layerWidth: number,
    layerHeight: number,
    swing: number,
    speed: number,
  ) => {
    const strips = large ? Math.round(layerHeight) : 32;
    const breath =
      0.05 * Math.sin(t * 5.3 * speed) + 0.035 * Math.sin(t * 11.7 * speed);
    const total = layerHeight * (1 + moves * breath);
    for (let index = 0; index < strips; index++) {
      const y = index / strips;
      const loose = moves * y ** 1.35;
      const shift =
        swing *
        loose *
        (Math.sin(y * 6 - t * 6.5 * speed) +
          0.55 * Math.sin(y * 13 - t * 10.4 * speed));
      const stripWidth =
        layerWidth * (1 + loose * 0.13 * Math.sin(y * 8 - t * 8.2 * speed));
      const top = Math.round(total * (index + 1) / strips);
      context.drawImage(
        image,
        0,
        image.naturalHeight * (1 - (index + 1) / strips),
        image.naturalWidth,
        image.naturalHeight / strips,
        width / 2 - stripWidth / 2 + shift,
        height - top,
        stripWidth,
        top - Math.round(total * y),
      );
    }
  };

  layer(width * 0.74, height * 0.8, width * 0.07, 1);
  if (!moves) return;

  // Miolo mais claro e, no fogo grande, as fagulhas.
  context.globalCompositeOperation = "lighter";
  context.globalAlpha = 0.5 + 0.18 * Math.sin(t * 9);
  layer(width * 0.42, height * 0.5, width * 0.06, 1.45);
  if (large)
    for (let index = 0; index < 9; index++) {
      const age = (t * (0.32 + (index % 3) * 0.09) + index * 0.37) % 1;
      context.globalAlpha = (1 - age) * 0.9;
      context.fillStyle = index % 2 ? "#ffb347" : "#fd7209";
      context.beginPath();
      context.arc(
        width *
          (0.5 +
            ((index % 5) - 2) * 0.1 +
            0.06 * Math.sin(t * 3 + index * 2)),
        height * (0.55 - age * 0.55),
        width * 0.011 * (1.4 - age),
        0,
        7,
      );
      context.fill();
    }
  context.globalAlpha = 1;
  context.globalCompositeOperation = "source-over";
}
