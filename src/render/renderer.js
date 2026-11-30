import { PALETTE } from './palette.js';
import art, { W, H, drawPlayer } from './art.js';

export function canvasPainter(ctx) {
  return {
    r(c, x, y, w, h) {
      ctx.fillStyle = PALETTE[c];
      ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
    },
  };
}

/** Draw one frame. ctx may be null (jsdom) — then nothing is drawn. */
export function renderFrame(ctx, game, player, t) {
  if (!ctx || !game.state.scene) return;
  const p = canvasPainter(ctx);
  ctx.clearRect(0, 0, W, H);
  art[game.state.scene](p, game, t);
  drawPlayer(p, player.x, player.walking ? Math.floor(t / 160) % 2 : 0, player.facing);
}
