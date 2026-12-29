import { Game } from "./core/Game.js";

document.addEventListener("DOMContentLoaded", () => {
  const canvas = document.getElementById("game-canvas");
  const statusEl = document.getElementById("hud-status");

  if (!canvas) {
    throw new Error("Missing #game-canvas element.");
  }

  const game = new Game(canvas, statusEl);
  game.start();

  // Expose for quick console inspection during development
  window.__JADE_PYROMETER__ = game;
});
