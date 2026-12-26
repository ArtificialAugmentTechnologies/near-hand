/** Invented riders, who send demo call-outs to a partner's shop. */
export interface SeedRider {
  name: string;
  vehicle: { number: string; model: string };
  localityId: string;
  /** Written by the rider, in their own language. */
  landmark: string;
  serviceTypeId: string;
}

// prettier-ignore
export const SEED_RIDERS: readonly SeedRider[] = (
  [
    ['Priya Ramesh', 'TN30AK4821', 'Honda Activa 6G', 'fairlands', 'Opposite the Fairlands post office', 'tubeless_puncture'],
    ['Karthikeyan M', 'TN30BC1907', 'Hero Splendor Plus', 'five_roads', 'Near the petrol bunk at Five Roads', 'tube_puncture'],
    ['ரம்யா சுந்தர்', 'TN30AZ7733', 'TVS Jupiter', 'swarnapuri', 'ஸ்வர்ணபுரி பார்க் வாசல்', 'tubeless_puncture'],
    ['Abdul Rahman', 'TN54Q2210', 'Bajaj Pulsar 150', 'new_bus_stand', 'Platform 3 exit, New Bus Stand', 'tyre_replacement'],
    ['Deepa Venkat', 'TN30BM5566', 'Suzuki Access 125', 'hasthampatti', 'Outside the Hasthampatti bank ATM', 'air_fill'],
    ['சுரேஷ் பாலு', 'TN27X8890', 'TVS XL100', 'ammapet', 'அம்மாபேட்டை மாரியம்மன் கோவில் அருகில்', 'tube_puncture'],
    ['Nithin Joseph', 'TN30CA0412', 'Royal Enfield Classic 350', 'junction', 'Salem Junction parking, gate 2', 'tubeless_puncture'],
    ['Kavya Srinivasan', 'TN30BF3184', 'Ather 450X', 'alagapuram', 'Alagapuram bus stop, by the tea shop', 'tubeless_puncture'],
  ] as const
).map(([name, number, model, localityId, landmark, serviceTypeId]) => ({
  name,
  vehicle: { number, model },
  localityId,
  landmark,
  serviceTypeId,
}));
