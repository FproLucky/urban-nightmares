/* =========================================================================
   URBAN LEGEND FIGHT — ALPHA 0.1
   ENTRY POINT (Bootstraps Game Engine on DOMContentLoaded)
   ========================================================================= */

(function () {
  window.addEventListener("DOMContentLoaded", () => {
    const canvas = document.getElementById("game-canvas");
    if (!canvas) {
      console.error("[URBAN LEGEND FIGHT] Missing #game-canvas element.");
      return;
    }

    const game = new window.ULF.Game(canvas);
    window.ULF.instance = game;
    game.start();
  });
})();
