import * as phy from './phy.js';
import * as chem from './chem.js';
import * as bio from './bio.js';
import * as body from './body.js';
import * as math from './math.js';
import * as earth from './earth.js';
import * as astro from './astro.js';
import * as eng from './eng.js';
import * as cs from './cs.js';
import * as energy from './energy.js';

const groups = [phy, chem, bio, body, math, earth, astro, eng, cs, energy];
const merge = (key) => Object.assign({}, ...groups.map((group) => group[key]));
export const palettes = merge('palettes');
export const scenes = merge('scenes');
export const paths = merge('paths');
