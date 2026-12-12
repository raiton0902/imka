/**
 * Scan: a person standing on the measuring mat, being scanned. The pointer's
 * height sends a bright ring travelling up and down the body on a spring; the
 * read-out names the zone the ring is on (chest, waist, hip). The ring's reach
 * past the body is the slider. Hit-testing uses the rest pose's screen box and
 * the spring's target, so the ring can never lift out from under the pointer.
 *
 * The pattern: one continuous input on one axis (height), like Tape rotated
 * upright. At rest the ring sits bright at the waist, where the eye starts.
 */
const {
  Cam, circ, clamp, facing, fit, hull, lerp, open, poly, proj, prism, ringAt, rings,
  rrect, run, spring, stepS, disposer, mk, pointer, register,
} = HL;

const HIP_Z = 76, SHOULDER_Z = 140, NECK_Z = 150, HEAD_Z = 174;
const REST_Z = 104;
/* ring radius by height: around both legs, the hip, the waist, the chest, the head */
const RADII = [[0, 25], [70, 25], [90, 34], [115, 32], [140, 35], [150, 18], [174, 17]];
const ZONES = [
  [10, "feet"], [70, "legs"], [92, "hip 98"], [116, "waist 80"], [140, "chest 96"], [150, "neck"], [999, "head"],
];

function radiusAt(z) {
  for (let i = 1; i < RADII.length; i++) {
    if (z <= RADII[i][0]) {
      const [z0, r0] = RADII[i - 1], [z1, r1] = RADII[i];
      return lerp(r0, r1, (z - z0) / (z1 - z0));
    }
  }
  return RADII[RADII.length - 1][1];
}

function zoneAt(z) {
  for (const [upTo, name] of ZONES) if (z < upTo) return name;
  return "head";
}

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  let reach = value;

  const C = Cam(45, 0.5, 1.55);
  fit(C, [[-36, -28, 0], [36, 28, 0], [-28, 10, SHOULDER_Z], [28, -10, SHOULDER_Z], [0, 0, HEAD_Z]], 200, 166);
  const P = proj(C), front = facing(C);

  const g = mk("g", {}, svg);
  const part = (ring, inner, z0, z1) => {
    const s = HL.solid(g);
    HL.put(s, prism(P, front, ring, inner, z0, z1));
    return s;
  };

  /* the mat the figure stands on */
  part(...rings(-36, -28, 36, 28, 10, 2), 0, 2.5);

  /* the far half of the scan ring is painted before the body, so the body
     hides it honestly; the near half is drawn after, bright */
  const ringBack = mk("path", { class: "nf lo" }, g);

  /* legs: two columns either side of the body's centre line */
  part(...rings(-14, 2, -2, 14, 5, 1.4), 2.5, HIP_Z);
  part(...rings(2, -14, 14, -2, 5, 1.4), 2.5, HIP_Z);

  /* arms hang at the sides, tucked against the torso, from shoulder to hip */
  part(...rings(-22, 14, -14, 22, 4, 1.2), HIP_Z + 8, SHOULDER_Z - 2);
  part(...rings(14, -22, 22, -14, 4, 1.2), HIP_Z + 8, SHOULDER_Z - 2);

  /* torso: hips at the foot ring, shoulders wider at the top ring */
  {
    const s = HL.solid(g);
    const foot = rings(-24, -11, 24, 11, 10, 1.8)[0];
    const top = rrect(-27, -11, 27, 11, 10, 12);
    const inner = rrect(-25.2, -9.2, 25.2, 9.2, 8.2, 12);
    HL.put(s, {
      sil: poly(hull(ringAt(P, foot, HIP_Z).concat(ringAt(P, top, SHOULDER_Z)))),
      crease: open(ringAt(P, run(inner, front), SHOULDER_Z)),
    });
  }

  /* neck and head */
  part(...rings(-6, -6, 6, 6, 5, 1.2), SHOULDER_Z, NECK_Z);
  part(...rings(-10, -10, 10, 10, 9.5, 2), NECK_Z, HEAD_Z - 4);

  const ringFront = mk("path", { class: "nf hi" }, g);

  /* rest-pose screen box: the hit test never follows the moving ring (rule 01) */
  const restPts = [[-36, -28, 0], [36, 28, 0], [-28, 10, SHOULDER_Z], [28, -10, SHOULDER_Z],
    [-25, 17, SHOULDER_Z], [25, -17, SHOULDER_Z], [0, 0, HEAD_Z]].map((q) => P(q[0], q[1], q[2]));
  const xs = restPts.map((q) => q[0]), ys = restPts.map((q) => q[1]);
  const BOX = [Math.min(...xs) - 8, Math.max(...xs) + 8, Math.min(...ys) - 8, Math.max(...ys) + 8];
  const yAt = (z) => P(0, 0, z)[1];

  function drawRing(z) {
    const ring = circ(radiusAt(z) + reach, 28);
    ringBack.setAttribute("d", open(ringAt(P, run(ring, (q) => !front(q)), z)));
    ringFront.setAttribute("d", open(ringAt(P, run(ring, front), z)));
  }

  const scanS = spring(REST_Z);
  let shown = -1;
  drawRing(REST_Z);
  read.textContent = "rest";

  const B = register(stage, (dt) => {
    const moving = stepS(scanS, dt);
    const z = Math.round(scanS.x * 10) / 10;
    if (moving || z !== shown) { shown = z; drawRing(z); }
    return moving;
  });
  bag.add(B.unregister);

  let act = false;
  function setActive(on) {
    if (on === act) return;
    act = on;
    if (!on) { scanS.t = REST_Z; read.textContent = "rest"; }
    B.wake();
  }

  bag.add(pointer(stage, {
    move: (p) => {
      const inside = p[0] >= BOX[0] && p[0] <= BOX[1] && p[1] >= BOX[2] && p[1] <= BOX[3];
      setActive(inside);
      if (inside) {
        const z = clamp((p[1] - yAt(0)) / (yAt(HEAD_Z) - yAt(0)) * HEAD_Z, 0, HEAD_Z);
        scanS.t = z;
        read.textContent = zoneAt(z);
      }
      B.wake();
    },
    leave: () => setActive(false),
  }));
  bag.add(() => svg.replaceChildren());

  return {
    set: (v) => { reach = v; drawRing(scanS.x); B.wake(); },
    destroy: bag.dispose,
  };
}

hairline({
  name: "scan",
  means: "A person on the mat being scanned: run the pointer up and down and the scan ring travels the body, naming each zone.",
  rules: [1, 3, 4, 5, 8],
  range: [2, 6, 12],
  tour: [[200, 258], [200, 196], [200, 138], [200, 82], [200, 196], null],
  mount,
});
