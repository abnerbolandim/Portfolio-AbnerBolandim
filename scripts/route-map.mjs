// Builds the dots of the route map once, from Natural Earth land (public domain) via world-atlas.
// usage: node scripts/route-map.mjs   →   src/data/routeMap.json
import { readFileSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { geoContains, geoEquirectangular } from 'd3-geo'
import { feature } from 'topojson-client'

const require = createRequire(import.meta.url)
const land = feature(
  JSON.parse(readFileSync(require.resolve('world-atlas/land-50m.json'), 'utf8')),
  'land',
)

// the Atlantic between the interior of São Paulo and the coast of Aveiro
const WEST = -75
const EAST = 15
const SOUTH = -35
const NORTH = 50
const STEP = 1.6
const WIDTH = 720

// a point at each corner: a polygon this big would be read as the rest of the globe
const projection = geoEquirectangular().fitWidth(WIDTH, {
  type: 'MultiPoint',
  coordinates: [
    [WEST, SOUTH],
    [EAST, NORTH],
  ],
})
const [, top] = projection([WEST, NORTH])
const [, bottom] = projection([WEST, SOUTH])
const round = (n) => Math.round(n * 10) / 10

// one character per lamp, row by row: 1 over land, 0 over the sea
let cells = ''
let rows = 0
let cols = 0
for (let lat = NORTH - STEP / 2; lat > SOUTH; lat -= STEP) {
  rows++
  cols = 0
  for (let lon = WEST + STEP / 2; lon < EAST; lon += STEP) {
    cols++
    cells += geoContains(land, [lon, lat]) ? '1' : '0'
  }
}
const [x0, y0] = projection([WEST + STEP / 2, NORTH - STEP / 2])

const place = (lon, lat) => {
  const [x, y] = projection([lon, lat])
  return [round(x), round(y - top)]
}

const map = {
  width: WIDTH,
  height: round(bottom - top),
  step: round(projection([WEST + STEP, NORTH])[0] - projection([WEST, NORTH])[0]),
  // Americana, Piracicaba and Santa Bárbara d'Oeste sit within 30 km: one stop at this scale
  br: place(-47.4, -22.74),
  // Vagos and Albergaria-a-Velha, near Aveiro
  pt: place(-8.6, 40.62),
  x0: round(x0),
  y0: round(y0 - top),
  cols,
  rows,
  land: cells,
}
writeFileSync(new URL('../src/data/routeMap.json', import.meta.url), JSON.stringify(map) + '\n')
console.log(
  `${cols}×${rows} lamps, ${cells.split('1').length - 1} on land, ${map.width}×${map.height}`,
)
