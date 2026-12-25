// Self-check for flight assist and the tutorial. Open the game, stay in the hangar, and run this in the browser console:
//   await import('/.claude/check.js')
const { game, Game, save, PLANES, Input, Tutorial, applyPlayerControls } = window.FA;
const assert = (ok, msg) => { if (!ok) throw new Error(`CHECK FAILED: ${msg}`); };
const fly = (secs, keys = [], each = () => {}) => {
  Input.keys = Object.fromEntries(keys.map(k => [k, true]));
  for (let t = 0; t < secs && game.state === 'PLAYING'; t += 1 / 60) { applyPlayerControls(1 / 60); Game.update(1 / 60); each(); }
};
const start = () => { Tutorial.i = 0; Game.start(true); return game.player; };

const { plane, settings: { assist } } = save, career = JSON.stringify([save.money, save.stats]);
try {
  save.settings.assist = true;
  for (const key in PLANES) {
    save.plane = key;

    // no held keys may put the aircraft on its back
    for (const keys of [['KeyD'], ['KeyW'], ['KeyS'], ['KeyD', 'KeyW'], ['KeyA', 'KeyW'], ['KeyD', 'KeyS']]) {
      const P = start();
      P.placeAirborne(P.pos.clone().setY(6000), 0, P.cfg.cornerSpeed);
      fly(15, keys, () => assert(Math.abs(P.bank()) < 2, `${key} rolled past 115 degrees holding ${keys}`));
    }

    // doing what each lesson says finishes it, and the last one ends the flight
    const P = start(), lessons = {
      'Open the throttle': () => fly(3, ['ShiftLeft']),
      'Take off': () => { P.speed = P.rotateSpeed(); fly(4, ['KeyW']); },
      'Climb to 1,500 ft': () => { P.placeAirborne(P.pos.clone().setY(600), Math.PI, 110); fly(0.1); },
      'Turn around': () => fly(12, ['KeyD']),
      'Shoot down the target': () => { fly(4); game.enemies[0].destroy('check', P); fly(0.1); }, // 4 s to roll out of the turn
      'Fire a missile': () => { fly(1.5); assert(P.seeker === 2, `${key} got no missile lock`); P.fireMissile(); fly(9); },
      'Drop a bomb': () => { P.dropBomb(); fly(0.1); },
      'Drop flares': () => { P.dropFlares(); fly(0.1); },
      'Land': () => { P.placeOnRunway(); fly(6); },
    };
    Tutorial.list.forEach((l, i) => {
      assert(Tutorial.i === i, `${key} is on lesson ${Tutorial.i + 1}, expected "${l.title}"`);
      lessons[l.title]();
    });
    assert(game.state === 'RESULTS', `${key} landed but the tutorial did not end`);
  }
  assert(career === JSON.stringify([save.money, save.stats]), 'the tutorial changed money or career stats');
  console.log('Check passed');
} finally {
  Input.keys = {}; save.plane = plane; save.settings.assist = assist;
  game.state = 'PLAYING'; Game.abort(); // back to the hangar from wherever it stopped
}
