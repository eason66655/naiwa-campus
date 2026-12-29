import { northModels } from './northBuildings.js'
import { auditorium } from './auditorium.js'
import { xiude } from './xiude.js'
import { diningHall } from './dining.js'
import { residence } from './residence.js'
import { buildings } from './map.js'
import { gymnasium } from './gymnasium.js'
import { training, market } from './training.js'

const renderers = {
  ...northModels,
  auto: training,
  elect: training,
  cnc: training,
  info: training,
  workshop: training,
  food3: market,
  teach: xiude,
  gym: gymnasium,
  center: auditorium,
  dorm: residence,
  food: diningHall,
}
export function campusBuildings(k) {
  for (const b of buildings) {
    const render = renderers[b.id] ?? renderers[b.style]
    if (!render) throw new Error('Missing campus facade: ' + b.id)
    render(k, b)
  }
  k.frame()
}
