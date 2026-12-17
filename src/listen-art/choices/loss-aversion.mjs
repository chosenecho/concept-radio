import { brushes, cream, ease, gold, ink, mix } from './_shared.mjs'

export const alt = '两个一样的钱包，左边收进一枚金币后微笑，右边失去同样一枚金币后却大哭起来。'
export const beats = [[0, 0], [3, .05], [4, .35], [5, .65]]

export function draw(ctx, p) {
  const { at, fill, line, oval, box, grad } = brushes(ctx)
  box(grad(0, 0, 0, 300, '#f6dfb4', '#fff6de'), 0, 0, 640, 400)
  fill('#fff4cd91', 'M0 0H150L560 287H358Z M207 0H250L640 270V287H614Z')
  box('#87b9a0', 0, 287, 640, 113)
  fill('#b9d1a5', 'M0 287H355L509 400H0Z M562 287H614L640 305V342Z')

  function coin(y) {
    at(0, y, 0, () => {
      oval('#ae5722', 0, 4, 51)
      oval(gold, 0, 0, 51)
      oval('#ffea86', 0, -2, 48)
      oval('#ca7422', 0, 0, 41)
      oval(grad(0, -35, 0, 35, '#ffdb53', '#ffa929'), 0, 3, 40)
      line('#9b4518', 7, 'M-18 -20L0 1L18 -20M0 0V24M-15 1H15M-15 13H15')
      line(cream, 4, 'M-41 -20Q-36 -32 -23 -39')
    })
  }

  // Identical purses and coins. Hold the small smile through the whole withdrawal.
  for (const loss of [false, true]) {
    const x = loss ? 474 : 166
    const travel = loss ? ease(p, .44, .61) : ease(p, .055, .225)
    const reaction = loss ? ease(p, .49, .6) : ease(p, .195, .258)
    const open = loss ? ease(p, .36, .451) - ease(p, .56, .63) : 1 - ease(p, .21, .276)
    const shiver = loss ? reaction * Math.sin(115 * p) * (1 - ease(p, .69, .85)) : 0
    const lift = loss ? 0 : Math.sin(Math.PI * (ease(p, .205, .31))) * 8
    oval('#204b4340', x + 14, 348, 124, 18)
    oval('#204b4366', x, 347, 99, 10)
    at(x + shiver * 3, 192 - lift, shiver * .026, () => {
      const rim = 'M-102 46C-94 -21 -70 -24 0 -24S94 -21 102 46'
      fill('#722d20', rim)
      line('#893e1d', 20, rim)
      line(gold, 13, rim)
      line('#9f5325', 10, 'M-18 -24L4 -45')
      oval('#a55723', 7, -49, 16)
      oval(gold, 7, -51, 14)
      oval(cream, 3, -57, 5, 3, -.6)
      const hover = loss ? 0 : 6 * Math.sin(335 * p) * (1 - ease(p, .045, .055))
      coin(mix(-116 + hover, 64, loss ? 1 - travel : travel))

      const body = 'M-94 27C-143 81 -130 159 -74 159H74C130 159 143 81 94 27Q74 -18 0 -18T-94 27'
      fill(grad(-30, -10, 15, 165, '#ff8e50', '#ec6336', '#bf4027'), body)
      fill('#ac3825', 'M-111 54Q-145 156 -74 159H74Q138 155 115 65Q117 142 68 142H-70Q-116 138 -111 54')
      line('#ffaf6b', 6, 'M-106 80Q-102 64 -94 55')
      at(0, open * 24, 0, () => {
        const front = 'M-102 41C-92 -16 -68 -22 0 -22S92 -16 102 41'
        fill('#ee6c39', front)
        line('#9a4822', 22, front)
        line(gold, 15, front)
        line('#ffdf81', 5, front)
        line('#a55723', 10, 'M19 -21L-7 -43')
        oval('#a55723', -10, -46, 16)
        oval(gold, -10, -49, 15)
        oval(cream, -14, -54, 5, 3, -.5)
      })
      const pain = loss ? reaction : 0
      const joy = loss ? 0 : reaction
      for (const s of [-1, 1]) {
        at(44 * s, 66, 0, () => {
          ctx.scale(s, 1)
          oval('#ff9a70', 15, 18, 18, 10)
          if (pain > .42) {
            line(ink, 8, 'M13 -10L-10 1L13 9')
            line('#7a261f', 5, 'M-18 -26Q-8 -17 9 -20')
            for (const start of [.548, .66, .772, .884]) {
              const t = (p - start) / .112
              if (t < 0 || t > 1) continue
              at(11 + 57 * t, 12 - 42 * t + 123 * t * t, -.45, () => {
                fill('#8ee3ee', 'M0 -18Q-19 9 0 12Q19 9 0 -18')
                oval(cream, -3, 3, 3, 4)
              }, Math.sin(t * Math.PI) ** .4)
            }
          } else if (joy > .55) {
            line(ink, 7, 'M-11 3Q0 -13 11 3')
          } else {
            const blink = (p < .05 && Math.cos(p * 409 + x) > .977)
            if (blink) {
              line(ink, 5, 'M-8 -4H8')
              return
            }
            oval(ink, 0, -4, 8, 12)
            oval(cream, -2, -8, 3)
          }
        })
      }
      at(0, 91 + 13 * pain, 0, () => {
        if (pain > 0) {
          fill('#622524', 'M-33 6C-32 -33 32 -33 33 6Q35 26 0 18Q-35 26 -33 6')
          fill('#ff8c79', 'M-23 16Q0 -3 23 16Q18 21 0 18Q-17 21 -23 16')
        } else line(ink, 6, 'M-14 0q14 ' + (2 + 17 * joy) + ' 28 0')
      }, pain || 1)
    })
    if (loss || travel < 1) {
      at(x + 88, 72, loss ? Math.PI : 0, () => {
        ctx.globalAlpha *= loss ? open + (1 - open) * reaction : 1 - travel
        line(loss ? '#bf4027' : '#298277', 10, 'M0 -23V23M-15 7L0 23L15 7')
      })
    }
    if (loss && reaction) {
      at(x, 191, 0, () => {
        ctx.globalAlpha *= reaction
        line('#bf4027', 8, 'M-105 -34L-130 -57L-119 -67L-143 -90M105 -34L130 -57L119 -67L143 -90')
      })
    } else if (!loss && reaction) {
      for (const [u, v, r] of [[-60, 105, 12], [-34, 77, 8], [62, 87, 16]]) {
        at(x + u, v, 0, () => fill('#e89a17', 'M0 -1.5Q.12 -.13 1 0Q.12 .13 0 1.5Q-.12 .13 -1 0Q-.12 -.13 0 -1.5'), r * reaction)
      }
    }
  }
}
