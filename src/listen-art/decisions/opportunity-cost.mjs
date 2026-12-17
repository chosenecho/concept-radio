import { brushes, ease, ink, teal, paper, red, skin } from './_shared.mjs'

export const alt = '把唯一的时钟放在包裹上，两份兼职同时变暗，报酬最高的那摞金币被划掉。'
export const beats = [[0, 0], [1, .09], [2, .62], [3, .79], [4, .92]]

export function draw(ctx, p) {
  const { fill, box, line, oval, at, gradient, sparkle } = brushes(ctx)
  const choose = ease(p, .09, .34)
  const spent = ease(p, .41, .69)
  const missed = ease(p, .65, .79)
  const mark = ease(p, .8, .91)
  box(gradient(0, 0, 370, 400, '#a6d2b5', '#67a99a'), 0, 0, 640, 400)
  fill('#fff7be44', 'M0 0H211L0 298Z M258 0H300L0 400V353Z')
  line('#256e6044', 2, 'M0 79H640M0 211H640M0 355H640')

  function parcel() {
    oval('#ddceac', 0, 132, 73, 13)
    fill('#dd8738', 'M-71 31L0 56L71 31V120L0 146L-71 119Z')
    fill('#b95c2c', 'M0 56L71 31V120L0 146Z')
    fill('#ffc462', 'M-71 31L-2 8L71 31L0 56Z')
    line('#c27230', 3, 'M-65 31L0 53L66 31')
    fill('#ffe6a8', 'M-49 24L-27 16L46 39L46 75L39 72L33 79L24 77V47Z')
    fill(paper, 'M-60 57L-17 73V106L-60 90Z')
    line(ink, 3, 'M-53 67L-26 77M-53 75L-39 80')
    line('#753e28', 4, 'M43 117V96M37 105L43 96L49 101M34 125L55 118')
  }
  function laptop() {
    box(ink, -65, 3, 130, 87, 8)
    box('#9fd8cc', -57, 11, 114, 68, 3)
    fill('#c0ebd7', 'M-57 69L-9 11H18L-38 79H-57Z M-26 79L30 11H43L-14 79Z')
    box(paper, -33, 21, 66, 58, [4, 4, 0, 0])
    line(teal, 6, 'M-19 36H0M-19 49H19M-19 61H12')
    fill('#648c85', 'M-65 86H65L80 100H-80Z')
    box(ink, -80, 99, 160, 9, [0, 0, 9, 9])
    box('#a6beb0', -15, 99, 30, 4, 2)
  }
  function coins(n) {
    oval('#ddceac', 1, 194, 57, 9)
    for (let i = 0; i < n; i++) {
      const y = 175 - i * 16
      box('#a55a24', -46, y, 92, 20, 8)
      box(gradient(-44, 0, 44, 0, '#e4851c', '#ffd04c', '#f9af25', '#d67816'), -43, y, 86, 16, 6)
      box('#fff29e', -30, y + 2, 11, 12, 2)
    }
    oval('#aa5c1d', 0, 191 - n * 16, 46, 11)
    oval('#ffe780', 0, 191 - n * 16, 43, 8)
    oval('#efaa20', 0, 191 - n * 16, 31, 4)
  }

  // One movable clock lets the viewer assign the same time only once.
  for (const i of [0, 1, 2]) {
    const x = 118 + i * 202
    const y = 37 + (i === 0 ? 6 * choose : i === 1 ? -9 * missed : 0)
    at(x, y, 0, () => {
      box('#1c625951', -88, -7, 186, 241, 24)
      box('#dfcd9e', -92, -13, 184, 238, 20)
      box(paper, -92, -18, 184, 238, 20)
      if (i === 0) parcel()
      else {
        laptop()
        coins(i === 1 ? 4 : 2)
        const fade = ease(p, .39, .5) - (i === 1 ? missed : 0)
        box('rgba(78,101,93,' + fade * .55 + ')', -92, -18, 184, 238, 20)
      }
      if (i === 1 && missed > 0) {
        ctx.globalAlpha *= missed
        const border = new Path2D()
        border.roundRect(-92, -18, 184, 238, 20)
        line(red, 7, border)
        if (mark > 0) {
          const d = 'M-62 199l' + 124 * mark + ' ' + -88 * mark
          line(paper, 17, d)
          line(red, 11, d)
        }
      }
      if (i === 1 && p < .35) sparkle(42, 115, 8 + 6 * Math.sin(p * 20), '#ffb513')
    })
  }

  const lift = Math.sin(Math.PI * choose)
  const x = 320 - 202 * choose
  const y = 320 - 64 * choose - 17 * lift
  oval('#173f3c45', x + 8, y + 8 + lift * 10, 65, 64)
  at(x, y, -.15 * lift, () => {
    oval(ink, 0, 0, 68)
    oval('#74b5a5', 0, -1, 62)
    oval(paper, 0, -2, 57)
    for (let j = 0; j < 12; j++) {
      at(0, 0, j * Math.PI / 6, () => line(ink, j % 3 ? 3 : 5, 'M0 -45V-50'))
    }
    at(0, 0, spent * Math.PI * 4, () => line(red, 5, 'M0 0V-39'))
    at(0, 0, (.67 + spent / 3) * Math.PI, () => line(ink, 8, 'M0 0V-28'))
    oval(ink, 0, 0, 6)
  })

  const withdraw = ease(p, .35, .47)
  at(x + 46 + 50 * withdraw, y + 34 + 145 * withdraw, -.35, () => {
    fill('#cb6b43', 'M7 1Q8 -28 29 -24Q44 -21 47 16L45 55L65 182H-8L-10 50Q-24 38 -24 20Z')
    fill(skin, 'M40 37Q39 55 49 89H-4L-12 54Q-23 44 -29 22L-37 -4Q-44 -25 -27 -26Q-14 -27 -10 -12L-3 3Q25 25 36 9L43 5Z')
    box('#ffcf9d', -34, -22, 16, 17, 8)
    box(ink, -18, 67, 79, 130, 10)
    box(teal, -19, 65, 80, 23, 6)
  })
}
