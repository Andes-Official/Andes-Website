import React, { useEffect, useRef, useState } from "react";
import { FaLinkedinIn } from "react-icons/fa";
import Aryan from "../assets/AryanGupta.png";
import Gaurav from "../assets/Gaurav_Bind.jpeg";
import Pranay from "../assets/Pranaysingh.jpeg";
import prathamesh from "../assets/prathmesh.jpeg";

const LEADERSHIP = [
  {
    src: Aryan,
    name: "Aryan Gupta",
    shortName: "Aryan",
    thawedMsg: "Aryan thawed out!",
    title: "Chief Executive Officer",
    linkedin: "https://www.linkedin.com/in/aryangupta164/",
  },
  {
    src: Gaurav,
    name: "Gaurav Bind",
    shortName: "Gaurav",
    thawedMsg: "Gaurav defrosted!",
    title: "Chief Technology Officer",
    linkedin: "https://www.linkedin.com/in/gauravbind/",
  },
  {
    src: prathamesh,
    name: "Prathamesh Birajdar",
    shortName: "Prathamesh",
    thawedMsg: "Prathamesh broke free!",
    title: "Chief Operating Officer",
    linkedin: "https://www.linkedin.com/in/prathmesh-birajdar-96a763249/",
  },
  {
    src: Pranay,
    name: "Pranay Singh",
    shortName: "Pranay",
    thawedMsg: "Pranay un-iced!",
    title: "Chief Financial Officer",
    linkedin: "https://www.linkedin.com/in/pranay-singh-aa381a249/",
  },
];

const SHARD_PRESETS = [
  { sx: "-86px", sy: "-78px", sr: "-140deg", w: 22, h: 18, clip: "polygon(15% 0%, 100% 30%, 60% 100%, 0% 65%)" },
  { sx: "74px", sy: "-92px", sr: "160deg", w: 18, h: 24, clip: "polygon(50% 0%, 100% 45%, 70% 100%, 0% 55%)" },
  { sx: "-104px", sy: "18px", sr: "-210deg", w: 20, h: 16, clip: "polygon(0% 25%, 85% 0%, 100% 85%, 20% 100%)" },
  { sx: "102px", sy: "12px", sr: "190deg", w: 24, h: 16, clip: "polygon(10% 10%, 95% 0%, 80% 100%, 0% 70%)" },
  { sx: "-54px", sy: "-104px", sr: "-95deg", w: 16, h: 20, clip: "polygon(40% 0%, 100% 65%, 25% 100%, 0% 30%)" },
  { sx: "32px", sy: "-112px", sr: "110deg", w: 14, h: 18, clip: "polygon(20% 0%, 100% 35%, 65% 100%, 0% 80%)" },
  { sx: "-62px", sy: "88px", sr: "-165deg", w: 20, h: 14, clip: "polygon(0% 15%, 75% 0%, 100% 90%, 15% 100%)" },
  { sx: "64px", sy: "82px", sr: "145deg", w: 18, h: 20, clip: "polygon(25% 0%, 100% 20%, 75% 100%, 0% 70%)" },
  { sx: "-18px", sy: "102px", sr: "-120deg", w: 16, h: 14, clip: "polygon(10% 0%, 90% 25%, 70% 100%, 0% 75%)" },
  { sx: "94px", sy: "-36px", sr: "220deg", w: 16, h: 22, clip: "polygon(45% 0%, 100% 40%, 60% 100%, 0% 50%)" },
  { sx: "-92px", sy: "-34px", sr: "-185deg", w: 18, h: 14, clip: "polygon(0% 40%, 80% 0%, 100% 75%, 20% 100%)" },
  { sx: "22px", sy: "96px", sr: "90deg", w: 14, h: 16, clip: "polygon(50% 0%, 100% 60%, 30% 100%, 0% 40%)" },
];

function playIceSfx(audioCtxRef, kind) {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    if (!audioCtxRef.current || audioCtxRef.current.state === "closed") {
      audioCtxRef.current = new AudioCtx();
    }
    const ctx = audioCtxRef.current;
    if (ctx.state === "suspended") ctx.resume().catch(() => {});

    const now = ctx.currentTime;
    const gain = ctx.createGain();
    gain.connect(ctx.destination);

    if (kind === "freeze") {
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.09, now + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.42);
      [1318, 1760, 2349].forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, now + idx * 0.035);
        osc.frequency.exponentialRampToValueAtTime(freq * 1.06, now + 0.36);
        osc.connect(gain);
        osc.start(now + idx * 0.035);
        osc.stop(now + 0.44);
      });
    } else if (kind === "crack") {
      gain.gain.setValueAtTime(0.11, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
      const osc = ctx.createOscillator();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(1950, now);
      osc.frequency.exponentialRampToValueAtTime(420, now + 0.11);
      osc.connect(gain);
      osc.start(now);
      osc.stop(now + 0.15);
    } else if (kind === "shatter") {
      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.34);
      [2600, 3150, 1980, 3680, 1480].forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        osc.type = idx % 2 === 0 ? "triangle" : "sine";
        osc.frequency.setValueAtTime(freq, now + idx * 0.018);
        osc.frequency.exponentialRampToValueAtTime(freq * 0.62, now + 0.25 + idx * 0.02);
        osc.connect(gain);
        osc.start(now + idx * 0.018);
        osc.stop(now + 0.35);
      });
    }
  } catch {
    // audio optional
  }
}

const DEFAULT_MEMBER_STATE = {
  taps: 0,
  phase: "normal", // 'normal' | 'frozen'
  crackLevel: 0, // 0, 1, 2
  shiverKey: 0,
  shardBurstKey: 0,
  thawedMsg: "",
};

const TeamSection = () => {
  const [iceMap, setIceMap] = useState({});
  const audioCtxRef = useRef(null);
  const timersRef = useRef({});

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      Object.values(timers).forEach((t) => window.clearTimeout(t));
      if (audioCtxRef.current && audioCtxRef.current.state !== "closed") {
        audioCtxRef.current.close().catch(() => {});
      }
    };
  }, []);

  const frozenCount = LEADERSHIP.filter((m) => iceMap[m.name]?.phase === "frozen").length;

  const handlePortraitTap = (member) => {
    const key = member.name;
    setIceMap((prev) => {
      const curr = prev[key] || DEFAULT_MEMBER_STATE;

      // Normal state: taps 1-2 silent, 3-4 subtle frost creep, 5 -> FREEZE!
      if (curr.phase === "normal") {
        const nextTaps = curr.taps + 1;
        if (nextTaps >= 5) {
          playIceSfx(audioCtxRef, "freeze");
          return {
            ...prev,
            [key]: {
              ...curr,
              taps: 0,
              phase: "frozen",
              crackLevel: 0,
              shiverKey: curr.shiverKey + 1,
              thawedMsg: "",
            },
          };
        }
        return {
          ...prev,
          [key]: {
            ...curr,
            taps: nextTaps,
            shiverKey: nextTaps >= 3 ? curr.shiverKey + 1 : curr.shiverKey,
          },
        };
      }

      // Frozen state: crack 1, crack 2, then SHATTER on 3rd tap!
      if (curr.crackLevel < 2) {
        playIceSfx(audioCtxRef, "crack");
        return {
          ...prev,
          [key]: {
            ...curr,
            crackLevel: curr.crackLevel + 1,
            shiverKey: curr.shiverKey + 1,
          },
        };
      }

      // SHATTER!
      playIceSfx(audioCtxRef, "shatter");
      const burstKey = curr.shardBurstKey + 1;
      if (timersRef.current[`shard_${key}`]) window.clearTimeout(timersRef.current[`shard_${key}`]);
      if (timersRef.current[`msg_${key}`]) window.clearTimeout(timersRef.current[`msg_${key}`]);

      timersRef.current[`shard_${key}`] = window.setTimeout(() => {
        setIceMap((latest) => {
          const entry = latest[key];
          if (!entry || entry.shardBurstKey !== burstKey) return latest;
          return { ...latest, [key]: { ...entry, shardBurstKey: 0 } };
        });
      }, 720);

      timersRef.current[`msg_${key}`] = window.setTimeout(() => {
        setIceMap((latest) => {
          const entry = latest[key];
          if (!entry || !entry.thawedMsg) return latest;
          return { ...latest, [key]: { ...entry, thawedMsg: "" } };
        });
      }, 2400);

      return {
        ...prev,
        [key]: {
          ...DEFAULT_MEMBER_STATE,
          shiverKey: curr.shiverKey + 1,
          shardBurstKey: burstKey,
          thawedMsg: member.thawedMsg,
        },
      };
    });
  };

  return (
    <section className="py-16 sm:py-24 bg-[#F6F4EF] border-b border-[#E5E1D8] font-sans">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-10 sm:mb-12">
          <div className="max-w-xl space-y-2">
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#081B33] tracking-[-0.035em]">
              The people behind Andes.
            </h2>
            <p className="text-sm sm:text-base text-[#526071]">
              Our leadership team in Pune running daily store operations, logistics, and engineering.
            </p>
          </div>
          {frozenCount === LEADERSHIP.length && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sky-100 border border-sky-300 text-sky-900 text-xs font-bold shadow-xs">
              All 4 in deep freeze
            </span>
          )}
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-7">
          {LEADERSHIP.map((member) => {
            const st = iceMap[member.name] || DEFAULT_MEMBER_STATE;
            const isFrozen = st.phase === "frozen";
            const frostCreep = st.phase === "normal" && st.taps >= 3 ? (st.taps === 3 ? 0.28 : 0.56) : 0;

            return (
              <div key={member.name} className="group">
                <div className="relative mb-4">
                  <div
                    key={st.shiverKey > 0 ? `s-${st.shiverKey}` : "idle"}
                    onClick={() => handlePortraitTap(member)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        handlePortraitTap(member);
                      }
                    }}
                    aria-label={member.name}
                    className={`aspect-[4/4.5] rounded-3xl overflow-hidden bg-[#EAE5DB] relative border select-none cursor-pointer transition-all duration-300 ${
                      st.shiverKey > 0 ? "andes-ice-shiver" : ""
                    } ${
                      isFrozen
                        ? "border-sky-300/90 ring-2 ring-sky-300/70 shadow-[0_14px_34px_-12px_rgba(14,165,233,0.45)]"
                        : "border-[#E5E1D8]"
                    }`}
                  >
                    <img
                      src={member.src}
                      alt={member.name}
                      draggable={false}
                      className={`w-full h-full object-cover object-top transition-all duration-500 ${
                        isFrozen ? "scale-[1.03]" : "group-hover:scale-[1.03]"
                      }`}
                      style={
                        isFrozen
                          ? {
                              filter:
                                "saturate(0.32) brightness(1.12) contrast(1.08) hue-rotate(175deg)",
                            }
                          : undefined
                      }
                    />

                    {/* Subtle corner frost creep on taps 3-4 */}
                    {frostCreep > 0 && (
                      <div
                        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
                        style={{
                          opacity: frostCreep,
                          background:
                            "radial-gradient(circle at center, transparent 42%, rgba(186,230,253,0.85) 100%)",
                        }}
                      />
                    )}

                    {/* Solid translucent ice-block overlay when frozen */}
                    {isFrozen && (
                      <>
                        <div
                          className="pointer-events-none absolute inset-0"
                          style={{
                            background:
                              "linear-gradient(135deg, rgba(224,242,254,0.48) 0%, rgba(125,211,252,0.22) 45%, rgba(240,249,255,0.52) 100%)",
                            boxShadow:
                              "inset 0 0 28px rgba(255,255,255,0.75), inset 0 -18px 26px rgba(14,116,144,0.22)",
                          }}
                        />
                        {/* Diagonal specular gloss */}
                        <div
                          className="pointer-events-none absolute inset-0 opacity-60"
                          style={{
                            background:
                              "linear-gradient(122deg, transparent 22%, rgba(255,255,255,0.68) 34%, rgba(255,255,255,0.08) 43%, transparent 56%)",
                          }}
                        />
                        {/* Hanging top icicles */}
                        <svg
                          aria-hidden="true"
                          viewBox="0 0 240 42"
                          preserveAspectRatio="none"
                          className="pointer-events-none absolute top-0 inset-x-0 w-full h-9"
                        >
                          <path
                            d="M0,0 L240,0 L240,8 L226,28 L216,10 L198,22 L188,8 L168,36 L156,10 L138,24 L126,9 L108,32 L95,11 L78,21 L64,9 L46,38 L34,12 L18,24 L8,9 L0,18 Z"
                            fill="rgba(224,242,254,0.86)"
                            stroke="rgba(255,255,255,0.9)"
                            strokeWidth="1"
                          />
                        </svg>

                        {/* Crack lines (level 1 & level 2) */}
                        {st.crackLevel >= 1 && (
                          <svg
                            aria-hidden="true"
                            viewBox="0 0 200 225"
                            className="pointer-events-none absolute inset-0 w-full h-full"
                          >
                            <g stroke="rgba(255,255,255,0.95)" strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round">
                              <path d="M102,110 L84,84 L62,64 L40,34" />
                              <path d="M102,110 L128,88 L158,72 L182,42" />
                              <path d="M102,110 L116,144 L138,176 L154,210" />
                              <path d="M102,110 L76,136 L52,158" />
                            </g>
                            <g stroke="rgba(14,116,144,0.45)" strokeWidth="1" fill="none">
                              <path d="M102,110 L84,84 L62,64 L40,34" />
                              <path d="M102,110 L128,88 L158,72 L182,42" />
                              <path d="M102,110 L116,144 L138,176 L154,210" />
                            </g>
                            {st.crackLevel >= 2 && (
                              <g stroke="rgba(255,255,255,0.96)" strokeWidth="2" fill="none" strokeLinecap="round">
                                <path d="M102,110 L96,60 L108,16" />
                                <path d="M102,110 L152,118 L194,132" />
                                <path d="M102,110 L44,104 L12,92" />
                                <path d="M84,84 L128,88 L116,144 L76,136 Z" strokeWidth="1.4" />
                                <path d="M62,64 L96,60 M128,88 L142,115 M76,136 L94,174 L82,216" strokeWidth="1.3" />
                              </g>
                            )}
                          </svg>
                        )}

                        <span className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 whitespace-nowrap px-2.5 py-1 rounded-full bg-white/85 border border-sky-200 text-[#0C4A6E] text-[10.5px] font-bold shadow-xs backdrop-blur-xs">
                          {st.crackLevel === 0
                            ? "Frozen · tap to crack"
                            : st.crackLevel === 1
                            ? "Cracking… tap again"
                            : "One more tap!"}
                        </span>
                      </>
                    )}

                    {/* Brief thawed caption pill after shatter */}
                    {st.thawedMsg && !isFrozen && (
                      <span className="pointer-events-none andes-frost-pop absolute bottom-3 left-1/2 whitespace-nowrap px-3 py-1 rounded-full bg-[#081B33]/88 text-white text-[11px] font-bold shadow-md backdrop-blur-xs">
                        {st.thawedMsg}
                      </span>
                    )}
                  </div>

                  {/* Bursting translucent ice shards on shatter */}
                  {st.shardBurstKey > 0 && (
                    <div
                      key={`burst-${st.shardBurstKey}`}
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 z-20 overflow-visible"
                    >
                      {SHARD_PRESETS.map((sh, idx) => (
                        <span
                          key={idx}
                          className="andes-ice-shard absolute left-1/2 top-1/2 bg-gradient-to-br from-white/95 via-sky-200/90 to-sky-400/75 border border-white/80 shadow-sm"
                          style={{
                            width: `${sh.w}px`,
                            height: `${sh.h}px`,
                            clipPath: sh.clip,
                            "--sx": sh.sx,
                            "--sy": sh.sy,
                            "--sr": sh.sr,
                          }}
                        />
                      ))}
                    </div>
                  )}
                </div>

                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="font-display text-base sm:text-lg font-bold text-[#081B33] leading-snug">
                      {member.name}
                    </h3>
                    <p className="text-xs sm:text-sm text-[#526071] mt-0.5">{member.title}</p>
                  </div>
                  {member.linkedin && (
                    <a
                      href={member.linkedin}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${member.name} on LinkedIn`}
                      title={`${member.name} on LinkedIn`}
                      className="w-8 h-8 rounded-full bg-white border border-[#E5E1D8] text-[#526071] hover:text-[#0A66C2] hover:border-[#0A66C2]/40 flex items-center justify-center shrink-0 transition-colors"
                    >
                      <FaLinkedinIn size={13} />
                    </a>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default TeamSection;
