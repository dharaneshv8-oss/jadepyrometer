export const CONFIG = Object.freeze({
  TITLE: "Jade Pyrometer",
  LOGICAL_WIDTH: 1280,
  LOGICAL_HEIGHT: 720,
  MAX_DT: 0.05,
  COLORS: Object.freeze({
    BACKGROUND: "#06100e",
    GRID: "rgba(47, 209, 159, 0.08)",
    JADE: "#2fd19f",
    JADE_SOFT: "rgba(47, 209, 159, 0.22)",
    EMBER: "#ff9a3c",
    TEXT: "#e6f7f1",
    MUTED: "#8ab8a8",
  }),
  GAME_STATES: Object.freeze({
    MENU: "menu",
    PLAYING: "playing",
    PAUSED: "paused",
    GAME_OVER: "game_over",
  }),
});
