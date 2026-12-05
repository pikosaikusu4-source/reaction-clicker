// 一般向け素材とゲーム設定。ファイル名、クリック加算値、演出時間を変更できます。
// ファイルを直接開く場合も動くように、JSONの通信読み込みは使いません。
window.GAME_CONFIG = {
  character: {
    idle: "assets/characters/idle.svg",
    reaction: "assets/characters/reaction.svg",
    strain: "assets/characters/strain.svg",
    relief: "assets/characters/relief.svg",
    name: "ポム"
  },
  background: "assets/backgrounds/park.svg",
  effect: "assets/effects/poop.svg",
  gauge: { max: 100, slow: 5, normal: 10, fast: 15, fastMs: 250, normalMs: 500 },
  timing: { reactionMs: 155, eventMs: 1300, recoveryMs: 550 },
};
