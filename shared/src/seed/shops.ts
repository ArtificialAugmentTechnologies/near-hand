import { localityById } from '../places';
import type { ServiceShop } from '../roadside';

type Prices = [
  tubeless: number | null,
  tube: number | null,
  tyre: number | null,
  air: number | null,
];
type Row = [
  name: string,
  owner: string,
  locality: string,
  /** Metres east and north of the area's centre, so shops in one area don't sit on top of each other. */
  offset: [number, number],
  address: string,
  prices: Prices,
  hours: [opens: number, closes: number],
  radiusKm: number,
  rating: number,
  jobs: number,
  verified: 0 | 1,
];

const SERVICE_IDS = ['tubeless_puncture', 'tube_puncture', 'tyre_replacement', 'air_fill'];
const H = 60;

// prettier-ignore
const ROWS: Row[] = [
  ['Murugan Puncture Works', 'Murugan K', 'five_roads', [120, -80], '4 Saradha College Road', [150, 100, 220, 20], [7 * H, 21 * H], 5, 4.8, 640, 1],
  ['Sri Vinayaga Tyres', 'Ganesan R', 'new_bus_stand', [-150, 90], 'Shop 11, Bus Stand Complex', [160, 110, 250, 20], [0, 24 * H], 6, 4.6, 910, 1],
  ['Kongu Tubeless Centre', 'Senthil P', 'fairlands', [80, 140], '22 Meyyanur Road', [140, null, 240, 10], [8 * H, 20 * H], 4, 4.7, 388, 1],
  ['Anbu Two-Wheeler Care', 'Anbalagan S', 'hasthampatti', [-90, -110], '9 Cherry Road', [150, 100, 200, 20], [8 * H, 21 * H], 3, 4.4, 215, 1],
  ['Salem Highway Puncture', 'Rafiq M', 'junction', [200, 60], 'Near the railway goods shed', [170, 120, 260, 30], [0, 24 * H], 8, 4.3, 1204, 1],
  ['Velan Bike Point', 'Velmurugan T', 'ammapet', [60, 120], '3 Ammapet Main Road', [140, 90, 210, 20], [9 * H, 20 * H], 4, 4.5, 302, 1],
  ['Kaveri Tyre House', 'Kumaresan V', 'shevapet', [-70, 50], '15 Second Agraharam', [null, 100, 230, 20], [8 * H, 21 * H], 3, 4.2, 176, 0],
  ['Jothi Puncture & Air', 'Jothi Lakshmi', 'swarnapuri', [110, -60], '7 Swarnapuri Ring Road', [150, 100, null, 10], [7 * H, 22 * H], 4, 4.9, 512, 1],
  ['Gugai Tyre Doctor', 'Prakash N', 'gugai', [-40, -90], '28 Gugai Main Road', [130, 90, 200, 20], [8 * H, 20 * H], 0, 4.1, 98, 0],
  ['Alagapuram Bike Clinic', 'Saravanan D', 'alagapuram', [90, 70], '5 Alagapuram Pudur', [160, 110, 240, 20], [9 * H, 21 * H], 5, 4.6, 260, 1],
  ['Suramangalam Puncture Shop', 'Mani A', 'suramangalam', [-120, 40], '41 Steel Plant Road', [150, 100, 220, 20], [8 * H, 21 * H], 6, 4.3, 330, 1],
  ['Kondalampatti Tyre Works', 'Ravi Shankar', 'kondalampatti', [60, -100], 'By-pass Road, near the toll gate', [170, 110, 250, 30], [6 * H, 22 * H], 7, 4.4, 418, 1],
];

const METRES_PER_DEGREE = 111_320;

/** Invented shops for the demo. Two are open all day, so there is always someone to send. */
export const SEED_SHOPS: readonly ServiceShop[] = ROWS.map((row, index) => {
  const [
    name,
    ownerName,
    localityId,
    [east, north],
    address,
    prices,
    [opensAt, closesAt],
    serviceRadiusKm,
    rating,
    jobsDone,
    verified,
  ] = row;
  const centre = localityById(localityId)?.centre ?? { lat: 11.6643, lng: 78.146 };
  return {
    id: `s${index + 1}`,
    name,
    ownerName,
    localityId,
    location: {
      lat: centre.lat + north / METRES_PER_DEGREE,
      lng: centre.lng + east / (METRES_PER_DEGREE * Math.cos((centre.lat * Math.PI) / 180)),
    },
    address,
    rating,
    ratingCount: Math.ceil(jobsDone * 0.4),
    verified: verified === 1,
    jobsDone,
    services: prices.flatMap((price, at) =>
      price === null ? [] : [{ serviceTypeId: SERVICE_IDS[at] ?? '', price }],
    ),
    opensAt,
    closesAt,
    serviceRadiusKm,
  };
});
