"use strict";

const X = require("../striatal-field.js");

// Distal arrivals (ms) from the Meza cable, 200 ms pre-run, stimulus
// at 400 ms for 150 ms (+125 pA) or 280 ms (+300 pA).
function program(high=false,seed=42) {
  const times=high?[257,412,428,449,475,507,542,578,614,651,689,1254,1440]:
    [257,413,450,505,937,1124,1430];
  return X.schedule(times,seed);
}
module.exports={...X,program};
