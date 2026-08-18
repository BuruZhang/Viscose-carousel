import gsap from "gsap";
import { PROJECTS } from "./projects";

const SIDES = ["left", "right"];

const slotsOf = (row) => row?.firstElementChild?.children;

function createGroup(side, groups, params) {
  let ready = false;

  const paint = (parts) => {
    const row = groups[side]?.plain;
    const slots = slotsOf(row);
    if (!row || !slots?.length) return;

    const next = [parts[0] ?? "", parts[1] ?? ""];
    gsap.killTweensOf(row);

    const assign = () => {
      slots[0].textContent = next[0];
      slots[1].textContent = next[1];
    };

    if (!ready) {
      ready = true;
      assign();
      gsap.set(row, { opacity: 1, y: 0 });
      return;
    }

    const outTime = Math.max(0.08, params.nameMorphTime * 0.42);
    const inTime = Math.max(0.12, params.nameMorphTime * 0.58);

    gsap.to(row, {
      opacity: 0,
      y: -6,
      duration: outTime,
      ease: "power2.in",
      overwrite: true,
      onComplete: () => {
        assign();
        gsap.fromTo(
          row,
          { opacity: 0, y: 6 },
          {
            opacity: 1,
            y: 0,
            duration: inTime,
            ease: params.nameEase,
            overwrite: true,
          },
        );
      },
    });
  };

  return { paint };
}

export function createMeta(refs, params) {
  const { groups, list, loader, live } = refs;
  const left = createGroup("left", groups, params);
  const right = createGroup("right", groups, params);

  const style = ({ textK, tight, viewW }) => {
    const bigVw = params.nameSize * textK * (tight ? params.tightName : 1);
    const big = `${bigVw}vw`;
    const small = `${params.idxSize * textK}vw`;
    const nameFace = `"${params.nameFont}", Georgia, serif`;
    const indexFace = `"${params.idxFont}", Georgia, serif`;
    const bigWeight = `${params.nameWeight}`;
    const smallWeight = `${params.idxWeight}`;
    const h = bigVw * 3;

    for (const side of SIDES) {
      const g = groups[side];
      if (!g?.box || !g.plain) continue;
      const isRight = side === "right";
      const corner = tight && !isRight;

      if (tight && isRight) {
        g.box.style.display = "none";
        continue;
      }
      g.box.style.display = "";
      g.box.style.width = `${corner ? params.tightMetaWidth : params.metaWidth}vw`;
      g.box.style.height = `${h}vw`;

      if (corner) {
        const boxPx = (h * viewW) / 100;
        const emPx = (bigVw * viewW) / 100;
        g.box.style.top = "auto";
        g.box.style.left = "auto";
        g.box.style.right = `${params.tightNameRight}px`;
        g.box.style.bottom = `${params.tightNameBottom + emPx * 0.5 - boxPx * 0.5}px`;
        g.box.style.transform = "none";
      } else {
        g.box.style.top = "";
        g.box.style.bottom = "";
        g.box.style.transform = "";
        g.box.style.left = isRight ? "auto" : `${params.metaLeft}vw`;
        g.box.style.right = isRight ? `${params.metaRight}vw` : "auto";
      }

      const layer = g.plain;
      layer.style.justifyContent =
        corner || isRight ? "flex-end" : "flex-start";
      const row = layer.firstElementChild;
      row.style.gap = `${isRight ? params.metaGapR : params.metaGapL}vw`;
      const [lead, trail] = row.children;
      lead.style.display = corner ? "none" : "";
      lead.style.fontFamily = isRight ? nameFace : indexFace;
      lead.style.fontSize = isRight ? big : small;
      lead.style.fontWeight = isRight ? bigWeight : smallWeight;
      trail.style.fontFamily = isRight ? indexFace : nameFace;
      trail.style.fontSize = isRight ? small : big;
      trail.style.fontWeight = isRight ? smallWeight : bigWeight;
    }

    if (list) {
      list.style.fontFamily = nameFace;
      list.style.fontSize = `${params.listSize * textK}vw`;
    }
    if (loader) {
      loader.style.bottom = `${params.loaderBottom}vh`;
      loader.style.fontFamily = indexFace;
      loader.style.fontSize = small;
      loader.style.fontWeight = smallWeight;
    }
  };

  const show = (i) => {
    const p = PROJECTS[i];
    if (!p) return;
    left.paint([String(i + 1).padStart(2, "0"), p.name]);
    right.paint([p.type, p.year]);
    if (live) live.textContent = `${p.name}. ${p.type}, ${p.year}.`;
  };

  const dispose = () => {
    for (const side of SIDES) {
      const row = groups[side]?.plain;
      if (row) gsap.killTweensOf(row);
    }
  };

  return { show, style, dispose };
}
