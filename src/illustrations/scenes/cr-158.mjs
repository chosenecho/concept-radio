import { frame } from '../core/art.mjs'

export const alt = '冒充客服的电话催着索要验证码。验证码被递给来电者后，他拿到凭证直接通过登录。经官方渠道核验时，原有账号保护继续有效。'
export const beats = []

export function draw(ctx, p) {
  const { I, G, R, W, q, b, e, dot, fade, label, mark, person, page, lock, phone } = frame(ctx, p)
  phone(131,171,.94)
  person(201,126,R,.88,-1)
  page(112,277,.46,R,1)
  label(112,275,'验证码',W,18)
  for(let i=0;i<4;i++){
   const t=e(.09+i*.1,.31+i*.1)
   fade(t,()=>{dot(224+91*t,252-48*Math.sin(Math.PI*t),13,G);dot(445,166,14,G)})
  }
  lock(480,214,1-q,R,.85)
  fade(b,()=>{person(530,112,R,.8);mark(512,278,false,19)})
  label(317,354,'挂断并通过官方渠道核验',I,22)
}
