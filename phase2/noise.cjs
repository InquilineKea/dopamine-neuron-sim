"use strict";

const noise = require("../molecular-noise.js");

// node phase2/noise.cjs [seconds trials route copies seed binMs arm dtMs] [--csv]
// Output only the summary or CSV on stdout; keep progress on stderr.
const args = process.argv.slice(2);
const [seconds="300", trials="64", route="peroxide", copies="0", seed="187", binMs="200",
  arm="A", dtMs="20"] = args.filter(x=>x!=="--csv");
const driver = noise.drive({seconds:+seconds,trials:+trials,route,copies:+copies,seed:+seed,
  binMs:+binMs,arm,dtMs:+dtMs});
const rows = [];
for (let i=0; i<driver.o.trials; i++) {
  for (const h of noise.activities) rows.push(noise.simulate(driver,i,h));
  if ((i+1)%128===0) console.error(`${i+1}/${driver.o.trials} matched triplets`);
}
const summary = noise.summarize(rows);
if (args.includes("--csv")) console.log(noise.csv(rows));
else console.log(JSON.stringify({options:driver.o,reference:driver.reference,summary},null,2));
