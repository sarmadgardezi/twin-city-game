// The vehicle library. One row per vehicle: add a row and it can appear in traffic, no engine changes needed.
//   [id, make, model, badge, category, shape, [length, width, height, wheelbase], face, tail, era, weight, options]
// category: small sedan suv van bike truck bus rick cart special     era: old | mid | new | lux (decides which city it favours)
// weight:   how common it is inside its category (0 = never spawned at random)
// options:  wr wheel radius, gc ground clearance, wheel 'steel|alloy5|multi|black', x feature flags, o silhouette tweaks, audio, colors
// Dimensions are approximate published figures. Every model is built in code (see assets/ASSET-MANIFEST.json).
'use strict';
{
  const P = { old: [0xe9e7e0, 0xc6c9ca, 0x8f1d1d, 0x2c4c74, 0xd2c4a0, 0x6b7f86], mid: [0xf0f0ec, 0xf0f0ec, 0xb9bdc0, 0xd8d9d6, 0x1c1d20, 0x55606a, 0x7a1b22, 0x2f5f9e], new: [0xf5f5f2, 0xf5f5f2, 0xa9aeb2, 0xc9cccc, 0x17181b, 0x4a5058, 0x9d1820, 0x24507f], lux: [0xf6f6f3, 0xf6f6f3, 0xb4b8bb, 0x0d0e10, 0x3c4148, 0x1f2b3c, 0x5b1218], van: [0xf2f1ea, 0xeeeade, 0xc9ced1], fun: [0xdfe9e2, 0xf1d6dd, 0xbfe0ee, 0xf3e6a8, 0xf5f5f2] };
  const ROWS = [
    // ---- small cars ----
    ['mehran', 'SUZUKI', 'Mehran', 'MEHRAN', 'small', 'hatch', [3.3, 1.405, 1.41, 2.175], 'mehran', 'block', 'old', 16, { wr: .26, x: ['ma', 'band', 'blackbumper', 'flaps'], o: { A: .27, B: .425, ny: .56, hy: .64, by: .645, roof: .78, kF: .12, kR: .1, rakeF: .05, crown: .025, rakeR: .03 }, colors: [0xf0efe9, 0xf0efe9, 0xc9ccce, 0x8f1d24, 0xd7c9a3, 0x2f5370] }],
    ['khyber', 'SUZUKI', 'Khyber', 'KHYBER', 'small', 'hatch', [3.585, 1.545, 1.35, 2.245], 'box80', 'block', 'old', 3, { x: ['blackbumper', 'strip'], o: { kF: .13, rakeF: .07, ny: .54 } }],
    ['alto_old', 'SUZUKI', 'Alto (2000)', 'ALTO', 'small', 'hatch', [3.495, 1.475, 1.455, 2.36], 'oval2000', 'tall', 'old', 7, { o: { ny: .5 } }],
    ['alto', 'SUZUKI', 'Alto 660', 'ALTO VXL', 'small', 'hatch', [3.395, 1.475, 1.49, 2.46], 'gli', 'tall', 'mid', 13, { wr: .27, o: { A: .2, B: .37, ny: .545, fo: .5, kF: .18 } }],
    ['cultus_old', 'SUZUKI', 'Cultus (2000)', 'CULTUS', 'small', 'hatch', [3.69, 1.59, 1.38, 2.365], 'nineties', 'block', 'old', 10, { x: ['strip'], o: { kF: .17 } }],
    ['cultus', 'SUZUKI', 'Cultus', 'CULTUS', 'small', 'hatch', [3.6, 1.6, 1.54, 2.425], 'altis', 'tall', 'mid', 8, { wr: .285, x: ['strip'], wheel: 'alloy5', colors: [0x1e63a8, 0xf2f2ee, 0xa9aeb2, 0x8f1b22] }],
    ['swift', 'SUZUKI', 'Swift', 'SWIFT', 'small', 'hatch', [3.845, 1.735, 1.525, 2.45], 'hex', 'block', 'new', 4, { wr: .3, wheel: 'alloy5', x: ['spoiler'], o: { roof: .75 } }],
    ['wagonr', 'SUZUKI', 'Wagon R', 'WAGON R', 'small', 'hatch', [3.6, 1.475, 1.66, 2.4], 'gli', 'tall', 'mid', 6, { wr: .27, o: { A: .19, B: .3, by: .6, hy: .585, ny: .52, kF: .15, roof: .84 } }],
    ['cuore', 'DAIHATSU', 'Cuore', 'CUORE', 'small', 'hatch', [3.31, 1.395, 1.415, 2.335], 'oval2000', 'tall', 'old', 5, { wr: .25 }],
    ['mira', 'DAIHATSU', 'Mira', 'MIRA', 'small', 'hatch', [3.395, 1.475, 1.5, 2.455], 'gli', 'tall', 'mid', 3, { o: { A: .2, B: .37 } }],
    ['joy', 'CHEVROLET', 'Joy', 'JOY', 'small', 'hatch', [3.495, 1.495, 1.5, 2.34], 'round', 'round', 'old', 2, { o: { A: .21, B: .36 } }],
    ['santro', 'HYUNDAI', 'Santro', 'SANTRO', 'small', 'hatch', [3.495, 1.495, 1.59, 2.38], 'oval2000', 'tall', 'old', 5, { o: { A: .22, B: .35, by: .61 } }],
    ['picanto', 'KIA', 'Picanto', 'PICANTO', 'small', 'hatch', [3.595, 1.595, 1.485, 2.4], 'tiger', 'tall', 'new', 4, { wheel: 'alloy5', o: { A: .215 } }],
    ['kia_classic', 'KIA', 'Classic', 'CLASSIC', 'small', 'hatch', [3.565, 1.605, 1.46, 2.295], 'box80', 'block', 'old', 2, {}],
    ['bravo', 'UNITED', 'Bravo', 'BRAVO', 'small', 'hatch', [3.4, 1.49, 1.47, 2.34], 'hex', 'tall', 'mid', 3, {}],
    ['alpha', 'UNITED', 'Alpha', 'ALPHA', 'small', 'hatch', [3.6, 1.62, 1.525, 2.41], 'tiger', 'tall', 'new', 2, { wheel: 'alloy5' }],
    ['pearl', 'PRINCE', 'Pearl', 'PEARL', 'small', 'hatch', [3.4, 1.55, 1.48, 2.34], 'altis', 'tall', 'mid', 3, {}],
    ['adam_revo', 'ADAM', 'Revo (2005)', 'ADAM REVO', 'small', 'hatch', [3.2, 1.4, 1.4, 2.1], 'nineties', 'block', 'old', 1, { wr: .25 }],
    ['lumin', 'CHANGAN', 'Lumin', 'LUMIN', 'small', 'hatch', [3.27, 1.7, 1.545, 1.98], 'round', 'round', 'new', 1, { audio: 'ev', colors: P.fun, faceO: 0, o: { A: .2, B: .36, faceO: { grille: null } } }],
    ['honri', 'HONRI', 'VE 2.0', 'HONRI VE', 'small', 'hatch', [3.4, 1.65, 1.6, 2.2], 'ev', 'tall', 'new', 1, { audio: 'ev', colors: P.fun }],
    ['honri3', 'HONRI', 'VE 3.0', 'HONRI VE', 'small', 'hatch', [3.8, 1.7, 1.6, 2.5], 'ev', 'bar', 'new', .6, { audio: 'ev', colors: P.fun }],
    ['binguo', 'WULING', 'Binguo E', 'BINGUO', 'small', 'hatch', [3.95, 1.708, 1.58, 2.56], 'round', 'round', 'new', 1, { audio: 'ev', colors: P.fun, wheel: 'multi', o: { faceO: { grille: null } } }],
    ['mg4', 'MG', 'MG 4 EV', 'MG4', 'small', 'hatch', [4.287, 1.836, 1.504, 2.705], 'ev', 'bar', 'new', 1, { audio: 'ev', wr: .33, wheel: 'multi', x: ['spoiler', 'clad'] }],
    ['aqua', 'TOYOTA', 'Aqua', 'AQUA', 'small', 'hatch', [4.05, 1.695, 1.455, 2.55], 'hex', 'sweep', 'mid', 6, { wr: .295, wheel: 'alloy5', x: ['spoiler'], colors: [0xf5f5f2, 0xa9aeb2, 0x1e63a8, 0x9d1820, 0x1c1d20] }],
    ['prius', 'TOYOTA', 'Prius', 'PRIUS', 'sedan', 'hatch', [4.54, 1.76, 1.47, 2.7], 'hex', 'bar', 'mid', 5, { wr: .31, wheel: 'alloy5', x: ['spoiler'], colors: [0xf5f5f2, 0xa9aeb2, 0x17181b, 0x24507f] }],
    // ---- sedans ----
    ['corolla_indus', 'TOYOTA', 'Corolla Indus (1994)', 'COROLLA', 'sedan', 'sedan', [4.27, 1.685, 1.41, 2.465], 'indus', 'wide', 'old', 11, { wr: .285, x: ['strip'], wheel: 'alloy5', o: { kF: .17, kR: .14, ny: .52, by: .65 }, colors: [0x7fb5b8, 0xe9e7e0, 0xb9bdbf, 0x7a1b22, 0x2d4a66] }],
    ['corolla_2002', 'TOYOTA', 'Corolla (2002)', 'COROLLA', 'sedan', 'sedan', [4.53, 1.705, 1.5, 2.6], 'gli', 'block', 'mid', 9, { wr: .295 }],
    ['corolla', 'TOYOTA', 'Corolla GLi (2009)', 'COROLLA GLi', 'sedan', 'sedan', [4.54, 1.76, 1.465, 2.6], 'gli', 'sweep', 'mid', 12, { wr: .305 }],
    ['altis', 'TOYOTA', 'Corolla Altis (2014)', 'ALTIS', 'sedan', 'sedan', [4.62, 1.775, 1.475, 2.7], 'altis', 'sweep', 'new', 12, { wr: .315, wheel: 'multi', x: ['chrome'], colors: [0xf3f4f5, 0xf3f4f5, 0xb5babd, 0x1a1b1e, 0x4d545b] }],
    ['yaris', 'TOYOTA', 'Yaris', 'YARIS', 'sedan', 'sedan', [4.425, 1.73, 1.475, 2.55], 'hex', 'sweep', 'new', 7, { wr: .305, wheel: 'alloy5' }],
    ['city_old', 'HONDA', 'City (2003)', 'CITY', 'sedan', 'sedan', [4.31, 1.69, 1.485, 2.45], 'reborn', 'block', 'mid', 5, { o: { A: .25, B: .4 } }],
    ['city', 'HONDA', 'City', 'CITY', 'sedan', 'sedan', [4.553, 1.748, 1.467, 2.6], 'civicx', 'sweep', 'new', 8, { wr: .31, wheel: 'alloy5' }],
    ['civic_old', 'HONDA', 'Civic (1996)', 'CIVIC', 'sedan', 'sedan', [4.45, 1.705, 1.39, 2.62], 'civic96', 'wide', 'old', 4, {}],
    ['civic_reborn', 'HONDA', 'Civic Reborn', 'CIVIC', 'sedan', 'sedan', [4.54, 1.755, 1.435, 2.7], 'reborn', 'sweep', 'mid', 5, { wheel: 'alloy5', o: { A: .25, B: .42 } }],
    ['civic', 'HONDA', 'Civic X', 'CIVIC', 'sedan', 'sedan', [4.63, 1.8, 1.433, 2.7], 'civicx', 'cshape', 'new', 7, { wr: .33, wheel: 'alloy5', x: ['sun', 'chrome'], o: { C: .73, D: .9, A: .265, B: .425 }, colors: [0xa81e1c, 0xf3f3f0, 0x101114, 0x4a5058, 0x27364d] }],
    ['civic_rs', 'HONDA', 'Civic RS', 'CIVIC', 'sedan', 'sedan', [4.674, 1.802, 1.415, 2.735], 'hexbig', 'wide', 'lux', 2, { wr: .335, wheel: 'multi', x: ['lip'] }],
    ['margalla', 'SUZUKI', 'Margalla', 'MARGALLA', 'sedan', 'sedan', [4.1, 1.59, 1.38, 2.365], 'box80', 'block', 'old', 4, { o: { kF: .14, kR: .12 }, x: ['strip'] }],
    ['baleno', 'SUZUKI', 'Baleno', 'BALENO', 'sedan', 'sedan', [4.195, 1.69, 1.395, 2.48], 'nineties', 'wide', 'old', 4, {}],
    ['liana', 'SUZUKI', 'Liana', 'LIANA', 'sedan', 'sedan', [4.35, 1.69, 1.545, 2.48], 'oval2000', 'block', 'mid', 2, {}],
    ['sunny', 'NISSAN', 'Sunny', 'SUNNY', 'sedan', 'sedan', [4.37, 1.69, 1.395, 2.535], 'nineties', 'wide', 'old', 3, { x: ['strip'] }],
    ['optra', 'CHEVROLET', 'Optra', 'OPTRA', 'sedan', 'sedan', [4.5, 1.725, 1.445, 2.6], 'gli', 'block', 'mid', 1, {}],
    ['spectra', 'KIA', 'Spectra', 'SPECTRA', 'sedan', 'sedan', [4.5, 1.72, 1.415, 2.56], 'oval2000', 'wide', 'old', 1, {}],
    ['alsvin', 'CHANGAN', 'Alsvin', 'ALSVIN', 'sedan', 'sedan', [4.39, 1.725, 1.49, 2.535], 'hexbig', 'sweep', 'new', 5, { wheel: 'alloy5' }],
    ['elantra', 'HYUNDAI', 'Elantra', 'ELANTRA', 'sedan', 'sedan', [4.62, 1.8, 1.45, 2.7], 'hexbig', 'wide', 'new', 4, { wheel: 'multi' }],
    ['sonata', 'HYUNDAI', 'Sonata', 'SONATA', 'sedan', 'sedan', [4.9, 1.86, 1.445, 2.84], 'hex', 'bar', 'lux', 2, { wr: .34, wheel: 'multi', x: ['chrome'] }],
    ['seal', 'BYD', 'Seal', 'SEAL', 'sedan', 'sedan', [4.8, 1.875, 1.46, 2.92], 'ev', 'bar', 'lux', 1, { audio: 'ev', wr: .345, wheel: 'multi', o: { C: .72, D: .9 } }],
    ['l07', 'DEEPAL', 'L07', 'DEEPAL L07', 'sedan', 'sedan', [4.875, 1.89, 1.48, 2.9], 'evbar', 'bar', 'lux', .7, { audio: 'ev', wr: .35, wheel: 'multi', o: { C: .74, D: .92 } }],
    ['merc_e', 'MERCEDES', 'E-Class', 'E-CLASS', 'sedan', 'sedan', [4.935, 1.852, 1.468, 2.939], 'hexbig', 'bar', 'lux', 1.5, { wr: .345, wheel: 'multi', x: ['chrome', 'sun'], colors: [0x0d0e10, 0xf6f6f3, 0xb4b8bb, 0x1f2b3c] }],
    ['bmw_5', 'BMW', '5 Series', '530i', 'sedan', 'sedan', [4.963, 1.868, 1.479, 2.975], 'split', 'wide', 'lux', 1.2, { wr: .345, wheel: 'multi', x: ['lip', 'sun'], colors: [0x0d0e10, 0x1f2b3c, 0xf6f6f3, 0x3c4148] }],
    // ---- SUVs ----
    ['fortuner', 'TOYOTA', 'Fortuner', 'FORTUNER', 'suv', 'suv', [4.795, 1.855, 1.835, 2.745], 'revo', 'sweep', 'lux', 9, { wr: .385, gc: .28, x: ['rails', 'steps', 'chrome'] }],
    ['prado', 'TOYOTA', 'Land Cruiser Prado', 'PRADO', 'suv', 'suv', [4.8, 1.885, 1.88, 2.79], 'tank', 'pick', 'lux', 6, { wr: .39, gc: .28, x: ['rails', 'steps', 'spare', 'clad'], colors: [0xf6f6f3, 0xf6f6f3, 0x0d0e10] }],
    ['landcruiser', 'TOYOTA', 'Land Cruiser V8', 'LAND CRUISER', 'suv', 'suv', [4.95, 1.98, 1.955, 2.85], 'tank', 'tall', 'lux', 4, { wr: .41, gc: .29, x: ['rails', 'steps', 'chrome'], colors: [0xf6f6f3, 0x0d0e10, 0x0d0e10, 0xb4b8bb] }],
    ['potohar', 'SUZUKI', 'Potohar', 'POTOHAR', 'suv', 'suv', [3.43, 1.46, 1.67, 2.03], 'round', 'block', 'old', 2.5, { wr: .33, gc: .26, x: ['spare', 'blackbumper'], o: { A: .29, B: .37, roof: .86, kF: .1 }, colors: [0xf0efe9, 0x2f5f86, 0x6b7f86, 0x8f1d24] }],
    ['audi_etron', 'AUDI', 'e-tron', 'E-TRON', 'suv', 'suv', [4.901, 1.935, 1.629, 2.928], 'evbar', 'bar', 'lux', 1, { audio: 'ev', wr: .37, wheel: 'multi', x: ['rails', 'sun'], colors: [0x3c4148, 0x0d0e10, 0xf6f6f3, 0x1f2b3c] }],
    ['cross', 'TOYOTA', 'Corolla Cross', 'CROSS', 'suv', 'suv', [4.46, 1.825, 1.62, 2.64], 'hexbig', 'wide', 'new', 5, { x: ['clad', 'rails'] }],
    ['brv', 'HONDA', 'BR-V', 'BR-V', 'suv', 'suv', [4.456, 1.735, 1.666, 2.655], 'civicx', 'block', 'new', 5, { wr: .32, x: ['rails', 'clad'] }],
    ['hrv', 'HONDA', 'HR-V', 'HR-V', 'suv', 'suv', [4.385, 1.79, 1.59, 2.61], 'hexbig', 'bar', 'new', 4, { o: { C: .84 } }],
    ['sportage', 'KIA', 'Sportage', 'SPORTAGE', 'suv', 'suv', [4.485, 1.855, 1.635, 2.67], 'tiger', 'bar', 'new', 10, { x: ['clad', 'rails'], wheel: 'alloy5' }],
    ['sorento', 'KIA', 'Sorento', 'SORENTO', 'suv', 'suv', [4.8, 1.89, 1.69, 2.78], 'tiger', 'tall', 'lux', 3, { x: ['rails', 'chrome'] }],
    ['stonic', 'KIA', 'Stonic', 'STONIC', 'suv', 'suv', [4.14, 1.76, 1.52, 2.58], 'tiger', 'wide', 'new', 3, { wr: .32, x: ['clad'], o: { roofCol: 0x15171a } }],
    ['tucson', 'HYUNDAI', 'Tucson', 'TUCSON', 'suv', 'suv', [4.48, 1.85, 1.66, 2.67], 'hexbig', 'wide', 'new', 8, { x: ['clad', 'rails'] }],
    ['santafe', 'HYUNDAI', 'Santa Fe', 'SANTA FE', 'suv', 'suv', [4.83, 1.9, 1.72, 2.815], 'split', 'tall', 'lux', 2, { x: ['rails', 'clad'] }],
    ['oshan_x7', 'CHANGAN', 'Oshan X7', 'OSHAN X7', 'suv', 'suv', [4.73, 1.87, 1.72, 2.786], 'hexbig', 'bar', 'new', 4, { x: ['rails'] }],
    ['mg_hs', 'MG', 'HS', 'MG HS', 'suv', 'suv', [4.574, 1.876, 1.664, 2.72], 'hexbig', 'wide', 'new', 5, { wheel: 'alloy5', x: ['chrome'] }],
    ['mg_hs_phev', 'MG', 'HS PHEV', 'MG HS PHEV', 'suv', 'suv', [4.574, 1.876, 1.664, 2.72], 'hexbig', 'wide', 'lux', 1, { wheel: 'multi', x: ['chrome'], audio: 'ev' }],
    ['mg_zs', 'MG', 'ZS', 'MG ZS', 'suv', 'suv', [4.323, 1.809, 1.653, 2.585], 'hexbig', 'block', 'new', 3, { x: ['rails'] }],
    ['mg_zs_ev', 'MG', 'ZS EV', 'MG ZS EV', 'suv', 'suv', [4.323, 1.809, 1.649, 2.585], 'ev', 'block', 'new', 1, { audio: 'ev', x: ['rails'] }],
    ['jolion', 'HAVAL', 'Jolion', 'JOLION', 'suv', 'suv', [4.472, 1.841, 1.619, 2.7], 'hexbig', 'block', 'new', 4, { x: ['rails'] }],
    ['jolion_hev', 'HAVAL', 'Jolion HEV', 'JOLION HEV', 'suv', 'suv', [4.472, 1.841, 1.619, 2.7], 'hexbig', 'block', 'new', 2, { x: ['rails'], colors: [0x2c5d8f, 0xf5f5f2] }],
    ['h6', 'HAVAL', 'H6', 'H6', 'suv', 'suv', [4.653, 1.886, 1.73, 2.738], 'hexbig', 'bar', 'new', 5, { wheel: 'multi', x: ['rails'] }],
    ['h6_hev', 'HAVAL', 'H6 HEV', 'H6 HEV', 'suv', 'suv', [4.653, 1.886, 1.73, 2.738], 'hexbig', 'bar', 'new', 3, { wheel: 'multi', x: ['rails', 'sun'] }],
    ['h6_phev', 'HAVAL', 'H6 PHEV', 'H6 PHEV', 'suv', 'suv', [4.683, 1.886, 1.73, 2.738], 'split', 'bar', 'lux', 1, { wheel: 'multi', audio: 'ev' }],
    ['dargo', 'HAVAL', 'Dargo', 'DARGO', 'suv', 'suv', [4.62, 1.89, 1.78, 2.738], 'round', 'tall', 'lux', 1, { gc: .24, x: ['clad', 'rails', 'spare'] }],
    ['tank500', 'GWM', 'Tank 500', 'TANK 500', 'suv', 'suv', [5.07, 1.934, 1.905, 2.85], 'tank', 'tall', 'lux', 2, { wr: .4, gc: .28, x: ['clad', 'rails', 'steps', 'spare', 'chrome'] }],
    ['tiggo7', 'CHERY', 'Tiggo 7', 'TIGGO 7', 'suv', 'suv', [4.5, 1.842, 1.746, 2.67], 'hexbig', 'bar', 'new', 2, { x: ['rails'] }],
    ['tiggo8', 'CHERY', 'Tiggo 8', 'TIGGO 8', 'suv', 'suv', [4.722, 1.86, 1.746, 2.71], 'hexbig', 'bar', 'new', 3, { x: ['rails', 'chrome'] }],
    ['tiggo9', 'CHERY', 'Tiggo 9', 'TIGGO 9', 'suv', 'suv', [4.82, 1.93, 1.71, 2.82], 'hexbig', 'bar', 'lux', 1, { x: ['rails', 'chrome'] }],
    ['j7', 'JAECOO', 'J7', 'JAECOO J7', 'suv', 'suv', [4.5, 1.865, 1.68, 2.672], 'split', 'tall', 'new', 2, { x: ['rails', 'clad'] }],
    ['j6', 'JAECOO', 'J6', 'JAECOO J6', 'suv', 'suv', [4.406, 1.91, 1.715, 2.715], 'ev', 'tall', 'lux', .7, { audio: 'ev', gc: .24, x: ['clad', 'spare'], o: { A: .28, B: .36, roof: .84 } }],
    ['omoda_e5', 'OMODA', 'E5', 'OMODA E5', 'suv', 'suv', [4.424, 1.83, 1.588, 2.63], 'ev', 'bar', 'new', 1, { audio: 'ev', o: { C: .82 } }],
    ['omoda_j5', 'JAECOO', 'J5', 'JAECOO J5', 'suv', 'suv', [4.38, 1.86, 1.65, 2.62], 'split', 'tall', 'new', 1, { x: ['rails'] }],
    ['x70', 'JETOUR', 'X70 Plus', 'X70 PLUS', 'suv', 'suv', [4.724, 1.9, 1.72, 2.72], 'hexbig', 'bar', 'new', 2, { x: ['rails'] }],
    ['dashing', 'JETOUR', 'Dashing', 'DASHING', 'suv', 'suv', [4.59, 1.9, 1.685, 2.72], 'hex', 'bar', 'new', 1.5, { wheel: 'multi' }],
    ['t1', 'JETOUR', 'T1', 'JETOUR T1', 'suv', 'suv', [4.706, 1.967, 1.84, 2.81], 'tough', 'tall', 'lux', 1, { gc: .26, wr: .39, x: ['clad', 'rails'], o: { A: .29, B: .37, roof: .85 } }],
    ['t2', 'JETOUR', 'T2', 'JETOUR T2', 'suv', 'suv', [4.785, 2.006, 1.88, 2.8], 'tough', 'tall', 'lux', 1, { gc: .28, wr: .4, x: ['clad', 'rails', 'spare'], o: { A: .29, B: .37, roof: .85 } }],
    ['s05', 'DEEPAL', 'S05', 'DEEPAL S05', 'suv', 'suv', [4.62, 1.9, 1.6, 2.88], 'evbar', 'bar', 'lux', 1, { audio: 'ev', wheel: 'multi', o: { C: .85 } }],
    ['s07', 'DEEPAL', 'S07', 'DEEPAL S07', 'suv', 'suv', [4.75, 1.93, 1.625, 2.9], 'evbar', 'bar', 'lux', 1, { audio: 'ev', wheel: 'multi', x: ['sun'], o: { C: .84 } }],
    ['atto3', 'BYD', 'Atto 3', 'ATTO 3', 'suv', 'suv', [4.455, 1.875, 1.615, 2.72], 'ev', 'bar', 'lux', 2, { audio: 'ev', wheel: 'multi' }],
    ['avatr', 'AVATR', '11', 'AVATR 11', 'suv', 'suv', [4.88, 1.97, 1.601, 2.975], 'evbar', 'bar', 'lux', .4, { audio: 'ev', wr: .37, wheel: 'multi', o: { C: .8, D: .95 } }],
    ['icaur_v23', 'iCAUR', 'V23', 'iCAUR V23', 'suv', 'suv', [4.22, 1.915, 1.845, 2.735], 'round', 'round', 'lux', .6, { audio: 'ev', wr: .39, gc: .26, x: ['clad', 'spare'], o: { A: .28, B: .345, roof: .87, kF: .1 } }],
    ['icaur_v27', 'iCAUR', 'V27', 'iCAUR V27', 'suv', 'suv', [4.909, 1.976, 1.894, 2.91], 'round', 'tall', 'lux', .4, { audio: 'ev', wr: .4, gc: .26, x: ['clad', 'spare'], o: { A: .28, B: .345, roof: .87, kF: .1 } }],
    // ---- vans, people carriers, pickups ----
    ['bolan', 'SUZUKI', 'Bolan', 'BOLAN', 'van', 'van', [3.255, 1.4, 1.85, 1.84], 'bolan', 'tall', 'old', 12, { wr: .27, gc: .22, x: ['blackbumper', 'flaps'], colors: P.van }],
    ['every', 'SUZUKI', 'Every', 'EVERY', 'van', 'van', [3.395, 1.475, 1.895, 2.43], 'gli', 'tall', 'mid', 4, { wr: .275, colors: P.van }],
    ['ravi', 'SUZUKI', 'Ravi', 'RAVI', 'van', 'micro', [3.24, 1.415, 1.765, 1.84], 'bolan', 'pick', 'old', 7, { wr: .27, gc: .24, colors: [0x9c1a20, 0xeeeade, 0x2f5f86], cargo: 'veg', o: { bed: .41 } }],
    ['karvaan', 'CHANGAN', 'Karvaan', 'KARVAAN', 'van', 'van', [3.995, 1.62, 1.9, 2.6], 'oval2000', 'tall', 'mid', 4, { wr: .29, colors: P.van, o: { A: .07, B: .17 } }],
    ['hiace', 'TOYOTA', 'Hiace', 'HIACE', 'van', 'van', [4.695, 1.695, 1.98, 2.57], 'hiace', 'tall', 'mid', 6, { wr: .32, gc: .2, x: ['chrome'], colors: P.van, audio: 'bus', o: { A: .05, B: .17 } }],
    ['m9', 'CHANGAN', 'M9', 'M9', 'van', 'micro', [4.66, 1.6, 1.85, 2.9], 'truckface', 'pick', 'mid', 2, { wr: .3, colors: P.van, cargo: 'boxes' }],
    ['k01', 'PRINCE', 'K01', 'K01', 'van', 'micro', [4.1, 1.56, 1.82, 2.6], 'truckface', 'pick', 'mid', 1, { wr: .29, colors: P.van, cargo: 'sacks' }],
    ['revo', 'TOYOTA', 'Hilux Revo', 'REVO', 'van', 'pickup', [5.33, 1.855, 1.815, 3.085], 'revo', 'pick', 'lux', 5, { wr: .385, gc: .3, wheel: 'alloy5', x: ['rollbar', 'steps', 'chrome'], colors: [0x9c1620, 0xf3f3f0, 0x17191c, 0x8d9296], guards: 1 }],
    ['vigo', 'TOYOTA', 'Hilux Vigo', 'VIGO', 'van', 'pickup', [5.26, 1.835, 1.81, 3.085], 'vigo', 'pick', 'new', 5, { wr: .39, gc: .3, wheel: 'alloy5', x: ['scoop', 'rack', 'steps', 'chrome', 'snork'], colors: [0xf5f5f2, 0xf5f5f2, 0x1a1c1f] }],
    ['imv', 'TOYOTA', 'Hilux single cab', 'HILUX', 'van', 'pickup', [5.25, 1.76, 1.72, 3.085], 'nineties', 'pick', 'mid', 3, { wr: .36, gc: .28, colors: P.van, cargo: 'sacks', o: { A: .26, B: .385, C: .46, D: .485, win: [[.08, .9]] } }],
    ['t9', 'JAC', 'T9 Hunter', 'T9 HUNTER', 'van', 'pickup', [5.33, 1.965, 1.92, 3.11], 'tank', 'pick', 'lux', 1, { wr: .4, gc: .3, x: ['steps', 'clad', 'rollbar'] }],
    ['shark6', 'BYD', 'Shark 6', 'SHARK 6', 'van', 'pickup', [5.457, 1.971, 1.925, 3.26], 'evbar', 'bar', 'lux', 1, { wr: .4, gc: .3, audio: 'ev', x: ['steps', 'clad'] }],
    ['carnival', 'KIA', 'Grand Carnival', 'CARNIVAL', 'van', 'mpv', [5.155, 1.995, 1.775, 3.09], 'tiger', 'bar', 'lux', 2, { wr: .35, x: ['chrome', 'rails'] }],
    ['staria', 'HYUNDAI', 'Staria', 'STARIA', 'van', 'mpv', [5.253, 1.997, 1.99, 3.273], 'staria', 'tall', 'lux', 1, { wr: .35, o: { A: .1, B: .28, hy: .5, ny: .42, by: .5 } }],
    ['porter', 'HYUNDAI', 'Porter H-100', 'PORTER', 'van', 'micro', [4.82, 1.74, 1.97, 2.43], 'truckface', 'pick', 'mid', 4, { wr: .31, gc: .24, colors: P.van, cargo: 'boxes' }],
    ['shehzore', 'HYUNDAI', 'Shehzore', 'SHEHZORE', 'van', 'micro', [4.74, 1.69, 1.97, 2.4], 'truckface', 'pick', 'old', 5, { wr: .31, gc: .26, colors: [0xeeeade, 0x2f5f9e, 0xc9ced1], cargo: 'sacks' }],
    ['shehzore_dewan', 'DEWAN', 'Shahzore', 'SHAHZORE', 'van', 'micro', [4.74, 1.69, 1.97, 2.4], 'truckface', 'pick', 'old', 3, { wr: .31, gc: .26, colors: [0xeeeade, 0x2c6b4a], cargo: 'veg' }],
    ['mazda', 'MAZDA', 'T3500 mini truck', 'MAZDA', 'truck', 'micro', [5.6, 1.95, 2.2, 3], 'truckface', 'pick', 'old', 4, { wr: .38, gc: .3, tw: .24, audio: 'truck', colors: [0x2f5f9e, 0xeeeade, 0x9c1a20], cargo: 'veg' }],
    ['isuzu', 'ISUZU', 'NPR cargo', 'ISUZU', 'truck', 'micro', [6.2, 2.05, 2.35, 3.4], 'truckface', 'pick', 'mid', 3, { wr: .4, gc: .34, tw: .26, audio: 'truck', colors: [0xf2f1ea, 0xeeeade], cargo: 'box' }],
    ['tractor', 'MASSEY', 'MF-240 Tractor', 'MF-240', 'truck', 'micro', [3.65, 1.75, 1.95, 2.1], 'round', 'pick', 'old', 2.5, { wr: .46, gc: .42, tw: .28, audio: 'truck', colors: [0xb5161f, 0x1e5aa8, 0x1f6b3a], phys: { vmax: 6.5, accel: 1.1 } }],
    ['coaster', 'TOYOTA', 'Coaster', 'COASTER', 'bus', 'coach', [6.99, 2.08, 2.63, 3.935], 'hiace', 'tall', 'mid', 3, { wr: .39, gc: .28, tw: .25, audio: 'bus', colors: [0xf2f1ea, 0xe9e4d2], stripe: 0x1c5fa8 }],
    ['metrobus', 'METRO', 'Islamabad Metrobus', 'METRO', 'bus', 'coach', [11.4, 2.5, 3.1, 5.9], 'hiace', 'bar', 'new', 1.2, { wr: .48, gc: .3, tw: .28, audio: 'bus', colors: [0xb5161f], stripe: 0xf4f4f0, mainOnly: 1, o: { win: [[.02, .1], [.12, .21], [.23, .32], [.34, .43], [.45, .54], [.56, .65], [.67, .76], [.78, .87], [.89, .97]] } }],
  ];
  // ---- specials assembled from the models above, and vehicles with their own builders ----
  const OTHER = [ // [id, make, name, category, era, weight, audio, {options}]
    ['taxi', 'SUZUKI', 'Pindi taxi (Mehran)', 'small', 'old', 10, 'small_old'], ['police', 'TOYOTA', 'Police Corolla', 'special', 'mid', 0, 'corolla'], ['ambulance', 'TOYOTA', 'Ambulance 1122 (Hiace)', 'special', 'mid', 0, 'bus'], ['jeep', 'WILLYS', 'Jeep CJ', 'suv', 'old', 4, 'suv'],
    ['cd70', 'HONDA', 'CD 70', 'bike', 'old', 14, 'cd70'], ['family70', 'HONDA', 'CD 70 (family of four)', 'bike', 'old', 6, 'cd70'], ['cg125', 'HONDA', 'CG 125', 'bike', 'old', 10, 'cg125'], ['cg125_se', 'HONDA', 'CG 125 Special Edition', 'bike', 'new', 5, 'cg125'], ['pridor', 'HONDA', 'Pridor', 'bike', 'mid', 3, 'cd70'], ['cb125f', 'HONDA', 'CB 125F', 'bike', 'new', 3, 'cg125'], ['cb150f', 'HONDA', 'CB 150F', 'bike', 'new', 2, 'cg125'], ['ybr125', 'YAMAHA', 'YBR 125', 'bike', 'new', 5, 'cg125'], ['ybr125g', 'YAMAHA', 'YBR 125G', 'bike', 'new', 3, 'cg125'], ['ybz125', 'YAMAHA', 'YBZ 125', 'bike', 'mid', 4, 'cg125'], ['gs150', 'SUZUKI', 'GS 150', 'bike', 'mid', 3, 'cg125'], ['gd110', 'SUZUKI', 'GD 110S', 'bike', 'mid', 3, 'cd70'], ['sp70', 'SUPER POWER', 'SP 70', 'bike', 'old', 4, 'cd70'], ['united70', 'UNITED', 'US 70', 'bike', 'old', 5, 'cd70'], ['roadprince70', 'ROAD PRINCE', 'RP 70', 'bike', 'old', 4, 'cd70'], ['raptor', 'REGAL', 'Raptor cruiser', 'bike', 'lux', 1, 'cg125'], ['delivery', 'HONDA', 'CD 70 delivery rider', 'bike', 'mid', 3, 'cd70'],
    ['rickshaw', '', 'Auto rickshaw', 'rick', 'old', 5, 'rickshaw'], ['chingchi', '', 'Qingqi rickshaw', 'rick', 'old', 5, 'qingqi'],
    ['bedford', 'BEDFORD', 'Rocket truck, tarpaulin load', 'truck', 'old', 5, 'truck', { mainOnly: 1 }], ['bedford_sand', 'BEDFORD', 'Rocket truck, sand and bricks', 'truck', 'old', 3, 'truck', { mainOnly: 1 }], ['bedford_tanker', 'BEDFORD', 'Water tanker', 'truck', 'old', 3, 'truck', { mainOnly: 1 }], ['hino', 'HINO', 'Decorated cargo truck', 'truck', 'old', 3, 'truck', { mainOnly: 1 }],
    ['bus', 'BEDFORD', 'Decorated Bedford bus', 'bus', 'old', 5, 'bus', { mainOnly: 1 }], ['kbus', 'MAZDA', 'W-11 minibus', 'bus', 'old', 5, 'bus'],
    ['tonga', '', 'Tonga', 'cart', 'old', 4, 'hooves'], ['bullcart', '', 'Bullock cart', 'cart', 'old', 3, 'hooves'], ['donkeycart', '', 'Donkey cart', 'cart', 'old', 4, 'hooves'],
  ];
  // handling by category; any row may override a field through options.phys
  const PHYS = RD.PHYSICS_CLASSES = {
    small: { mass: 780, cg: .5, vmax: 12.8, accel: 2.1, brake: 6.5, steerDeg: 36, latG: 2.9, grip: .85, spring: 5, damp: .75, roll: .010 }, sedan: { mass: 1250, cg: .52, vmax: 14.2, accel: 2.4, brake: 7, steerDeg: 35, latG: 3.1, grip: .9, spring: 5, damp: .8, roll: .008 }, suv: { mass: 1900, cg: .68, vmax: 15, accel: 2.4, brake: 6.8, steerDeg: 34, latG: 2.6, grip: .88, spring: 4, damp: .7, roll: .013 }, van: { mass: 1300, cg: .72, vmax: 12, accel: 1.8, brake: 6, steerDeg: 36, latG: 2.4, grip: .8, spring: 4.5, damp: .7, roll: .014 },
    bike: { mass: 180, cg: .6, vmax: 13.2, accel: 2.6, brake: 6, steerDeg: 40, latG: 3.4, grip: .85, spring: 6, damp: .8, roll: 0 }, rick: { mass: 450, cg: .5, vmax: 10, accel: 1.7, brake: 5, steerDeg: 40, latG: 2.2, grip: .75, spring: 5, damp: .65, roll: .016 }, truck: { mass: 9000, cg: 1.3, vmax: 9.5, accel: .95, brake: 4, steerDeg: 33, latG: 1.5, grip: .75, spring: 2.6, damp: .6, roll: .018 }, bus: { mass: 7500, cg: 1.2, vmax: 10, accel: 1.05, brake: 4.2, steerDeg: 34, latG: 1.6, grip: .78, spring: 2.8, damp: .6, roll: .017 },
    cart: { mass: 700, cg: .8, vmax: 3, accel: .7, brake: 2.5, steerDeg: 45, latG: 1.2, grip: .7, spring: 4, damp: .7, roll: 0 }, special: { mass: 1900, cg: .7, vmax: 16.5, accel: 3.4, brake: 7, steerDeg: 36, latG: 3, grip: .9, spring: 4.5, damp: .75, roll: .01 },
  };
  const AUDIO = { small: { old: 'small_old', mid: 'small_old', new: 'small_new', lux: 'small_new' }, sedan: { HONDA: 'civic', TOYOTA: 'corolla', any: 'corolla' }, suv: 'suv', van: 'small_old', truck: 'truck', bus: 'bus' };
  const DB = RD.VEHICLES = {}; let n = 0;
  const finish = v => {
    const p = { ...PHYS[v.category], ...(v.phys || {}) }, wb = v.dim ? v.dim[3] : 1.3;
    v.n = n++; v.physics = p; v.maxSpeed = p.vmax; v.acceleration = p.accel; v.braking = p.brake; v.steeringAngle = p.steerDeg; v.turningRadius = +(wb / Math.sin(p.steerDeg * Math.PI / 180) + (v.dim ? v.dim[1] : .7) / 2).toFixed(1); v.mass = p.mass; v.centreOfGravity = p.cg; v.tyreGrip = p.grip; v.suspension = { stiffness: p.spring, damping: p.damp };
    v.model = { source: 'procedural', builder: v.builder, path: null, approximate: true, licence: 'project-original' }; v.collision = { type: 'capsule', along: 'length' }; v.plate = 1 + v.n % 11; DB[v.id] = v;
  };
  for (const [id, make, model, badge, category, shape, dim, face, tail, era, weight, o = {}] of ROWS) {
    const a = AUDIO[category]; const big = category === 'suv' || shape === 'pickup';
    finish({ id, make, model, name: `${make[0] + make.slice(1).toLowerCase()} ${model}`, badge, category, shape, dim, face, tail, era, spawnWeight: weight, wr: big ? .365 : category === 'sedan' ? .3 : .272, gc: big ? .22 : .17, wheel: big || era === 'new' || era === 'lux' ? 'alloy5' : 'steel', colors: P[era], audio: typeof a === 'string' ? a : a[make] || a[era] || a.any, builder: 'CarBuilder', ...o });
  }
  for (const [id, make, model, category, era, weight, audio, o = {}] of OTHER) finish({ id, make, model, name: `${make ? make[0] + make.slice(1).toLowerCase() + ' ' : ''}${model}`, category, era, spawnWeight: weight, audio, builder: 'custom', ...o });
  RD.VEHICLE_ROWS = ROWS.map(r => r[0]);
}
