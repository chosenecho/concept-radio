import { frame } from '../core/art.mjs'

export const alt = '装修队把保证金交进锁柜。约定期限过后，延期赔款转给房主，让承诺带上了违约成本。'
export const beats = []

export function draw(ctx, p) {
  const { I, T, G, R, M, q, z, a, b, box, label, person, coin, clock, lock } = frame(ctx, p)
  person(100,185,T,1.3,1)
  person(540,185,G,1.3,-1)
  box(238,115,164,154,18,M,I,5)
  clock(320,73,4*q,.65)
  lock(320,171,a-b,G,.68)
  for(let i=-1;i<=1;i++) coin(115+205*a+210*z+37*i,267-32*Math.sin(Math.PI*(a+z))-40*a+40*z,.84)
  label(320,330,'延期赔付',R)
}
