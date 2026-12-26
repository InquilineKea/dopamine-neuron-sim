"use strict";

const { condition, profiles, patterns, summary, csv } = require("./assay.cjs");
const rows = [];
const mode = process.argv[2] || "grid";
function measure(name, settings, seconds = 300, competition = "lab", dt = .005, pattern = "continuous") {
  const a = condition(settings, seconds, competition, dt, patterns[pattern]);
  rows.push({ name, ...settings, seconds, competition, dt, pattern, ...summary(a) });
}
if (mode === "grid") {
  for (const th of [0.5, 1, 2]) for (const vmat of [0.75, 1, 1.5, 2])
    for (const aldh of [1, 2]) for (const gsh of [1, 2]) for (const nqo1 of [1, 2])
      measure("grid", {th, vmat, aldh, gsh, nqo1});
} else if (mode === "checks") {
  for (const [name, settings] of Object.entries(profiles)) {
    measure(name, settings, 300, "qc");
    measure(name, settings, 300, "lab", .0025);
    measure(name, settings, 1800);
  }
} else if (mode === "patterns") {
  for (const name of ["reference", "combined", "lowTH", "highTH"])
    for (const pattern of Object.keys(patterns).filter(k => k !== "spaced9"))
      measure(name, profiles[name], 300.8, "lab", .001, pattern);
} else if (mode === "spaced9") {
  for (const name of ["reference", "combined", "lowTH", "highTH"])
    measure(name, profiles[name], 300.8, "lab", .001, "spaced9");
} else throw Error(mode);
csv(rows);
