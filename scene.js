function seeded(seed){
 return ()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
}
const noise=createNoise2D(seeded(47))

