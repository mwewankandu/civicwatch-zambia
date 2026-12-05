import type { Category, Status } from "@/lib/types";

/**
 * Invented sample reports so a demo is not an empty map.
 * Landmarks are well-known Lusaka places. They are not an official ward list,
 * and they are not records of real complaints.
 */
export type SeedItem = {
  place: string;
  category: Category;
  area: string;
  landmark: string;
  description: string;
  status: Status;
  createdDaysAgo: number;
  resolveDays?: number;
  note?: string;
  rejectionReason?: string;
  duplicateOfPlace?: string;
  reporterName?: string;
  reporterPhone?: string;
};

export const seedPlan: SeedItem[] = [
  {
    place: "cathedral-pothole",
    category: "pothole",
    area: "Lusaka Central",
    landmark: "Church Road, near the Anglican Cathedral",
    description:
      "A wide pothole in the left lane. Cars are swinging out to avoid it, and it fills with water after rain.",
    status: "resolved",
    createdDaysAgo: 16,
    resolveDays: 9,
    note: "Pothole filled. The crew will check it again after the next heavy rain.",
  },
  {
    place: "kanyama-dump-old",
    category: "dumping",
    area: "Kanyama",
    landmark: "Kanyama, open plot near the market",
    description:
      "Household waste dumped on an open plot beside the market path. The pile had been there for more than a week.",
    status: "resolved",
    createdDaysAgo: 15,
    resolveDays: 6,
    note: "The heap was loaded and removed. The spot will be watched this week.",
  },
  {
    place: "chelstone-bins",
    category: "waste",
    area: "Munali",
    landmark: "Chelstone shops, bins by the rank",
    description:
      "The green bins at the Chelstone rank were overflowing and waste was blowing toward the shops.",
    status: "resolved",
    createdDaysAgo: 12,
    resolveDays: 5,
    note: "Bins emptied and the rank swept. The Monday round will include this rank.",
  },
  {
    place: "chilenje-bin",
    category: "waste",
    area: "Kabwata",
    landmark: "Chilenje South, near the clinic",
    description: "The communal bin near the clinic was full, with waste piled on the ground beside it.",
    status: "resolved",
    createdDaysAgo: 11,
    resolveDays: 4,
    note: "Bin emptied and the corner cleaned.",
  },
  {
    place: "chawama-market-cleared",
    category: "waste",
    area: "Chawama",
    landmark: "Chawama market, front entrance",
    description: "Market bins were full by mid-morning and waste was spilling into the walkway.",
    status: "resolved",
    createdDaysAgo: 10,
    resolveDays: 3,
    note: "Bins emptied. An extra Friday collection was added for this market.",
  },
  {
    place: "lilanda-dump",
    category: "dumping",
    area: "Matero",
    landmark: "Lilanda, empty stand near the school",
    description:
      "Builders' rubble and household bags dumped on the empty stand children use as a shortcut.",
    status: "resolved",
    createdDaysAgo: 9,
    resolveDays: 3,
    note: "Dumped waste loaded and removed.",
  },
  {
    place: "kanyama-pothole",
    category: "pothole",
    area: "Kanyama",
    landmark: "Los Angeles Road, right lane near the market turn",
    description:
      "A deep pothole in the right lane. Minibuses are slowing suddenly and riders are complaining.",
    status: "in_progress",
    createdDaysAgo: 7,
    note: "Roads crew has marked it for patching this week.",
  },
  {
    place: "roma-lights",
    category: "streetlight",
    area: "Munali",
    landmark: "Roma, streetlights out near the roundabout",
    description: "Three streetlights on the Roma roundabout have been off for several nights.",
    status: "in_progress",
    createdDaysAgo: 7,
    note: "Fault logged with the lighting crew. A cable fault is suspected.",
  },
  {
    place: "kanyama-assigned-bin",
    category: "waste",
    area: "Kanyama",
    landmark: "Kanyama compound, communal bin on the main road",
    description:
      "The communal bin on the main road has not been emptied. Waste is now in the road itself.",
    status: "assigned",
    createdDaysAgo: 5,
    note: "Assigned to the Kanyama waste round.",
  },
  {
    place: "chawama-drain",
    category: "drainage",
    area: "Chawama",
    landmark: "Chawama, drain along the market road",
    description:
      "The drain along the market road is choked with plastic and silt. Water stands in the road after a short rain.",
    status: "in_progress",
    createdDaysAgo: 5,
    note: "Team is on site clearing silt.",
  },
  {
    place: "matero-culvert",
    category: "drainage",
    area: "Matero",
    landmark: "Matero main market, culvert at the entrance",
    description:
      "The culvert at the market entrance is blocked. Traders are stepping through dirty water to reach the stalls.",
    status: "in_progress",
    createdDaysAgo: 4,
    note: "Drainage crew is clearing the market culvert.",
  },
  {
    place: "freedom-drain",
    category: "drainage",
    area: "Lusaka Central",
    landmark: "Freedom Way, drain beside the market entrance",
    description:
      "The drain beside the market entrance is blocked and smelling. Water pools across the pavement.",
    status: "assigned",
    createdDaysAgo: 4,
    note: "Passed to the drainage team for Lusaka Central.",
  },
  {
    place: "mandevu-lights",
    category: "streetlight",
    area: "Mandevu",
    landmark: "Mandevu, two poles out near the market",
    description: "Two streetlights near the Mandevu market have been out for about a week.",
    status: "assigned",
    createdDaysAgo: 6,
    note: "Passed to the street lighting crew.",
  },
  {
    place: "kanyama-drain",
    category: "drainage",
    area: "Kanyama",
    landmark: "Kanyama, lane off Los Angeles Road",
    description:
      "The drain in the lane is blocked with plastic and silt. When it rains, water enters the houses.",
    status: "under_review",
    createdDaysAgo: 3,
    note: "Photo received. A site visit is booked for this week.",
    reporterName: "Mwansa",
    reporterPhone: "0971000002",
  },
  {
    place: "northmead-bin",
    category: "waste",
    area: "Lusaka Central",
    landmark: "Northmead shops, near the filling station",
    description: "The bin at the Northmead shops is overflowing onto the pavement and into the gutter.",
    status: "in_progress",
    createdDaysAgo: 3,
    note: "Waste crew will clear it on this morning's round.",
  },
  {
    place: "ngombe-dump",
    category: "dumping",
    area: "Mandevu",
    landmark: "Ngombe compound, vacant plot beside the road",
    description:
      "A vacant plot is being used as a dump. Fresh bags were added overnight and the smell reaches the houses.",
    status: "under_review",
    createdDaysAgo: 2,
    note: "Desk is checking whether this plot is council land.",
  },
  {
    place: "libala-bin",
    category: "waste",
    area: "Kabwata",
    landmark: "Libala Stage 2, Chilimbulu Road, by the shops",
    description:
      "The bin by the shops on Chilimbulu Road is full. Waste has spread onto the walkway.",
    status: "under_review",
    createdDaysAgo: 2,
    note: "Photo received. Desk will confirm it is a council bin.",
  },
  {
    place: "chawama-bin",
    category: "waste",
    area: "Chawama",
    landmark: "Chawama, communal bins at the market",
    description: "The communal bins at Chawama market have been full since Monday. Waste is in the road.",
    status: "received",
    createdDaysAgo: 2,
  },
  {
    place: "kanyama-dump",
    category: "dumping",
    area: "Kanyama",
    landmark: "Kanyama, beside the drainage reserve off Los Angeles Road",
    description:
      "Sacks of household waste have been dumped on the open ground beside the drainage reserve. The pile is growing.",
    status: "received",
    createdDaysAgo: 2,
  },
  {
    place: "kabwata-dump",
    category: "dumping",
    area: "Kabwata",
    landmark: "Kabwata market, behind the vegetable stalls",
    description:
      "A heap of waste has been dumped behind the vegetable stalls. It is blocking the path traders use.",
    status: "received",
    createdDaysAgo: 1,
  },
  {
    place: "chawama-dump",
    category: "dumping",
    area: "Chawama",
    landmark: "Chawama market, behind the bus stop",
    description:
      "Illegal dumping behind the Chawama bus stop. Bags and food waste are piled against the wall.",
    status: "received",
    createdDaysAgo: 1,
  },
  {
    place: "mandevu-bin",
    category: "waste",
    area: "Mandevu",
    landmark: "Mandevu, communal bin near the main market",
    description: "The communal bin near Mandevu market is overflowing and has not been collected.",
    status: "received",
    createdDaysAgo: 1,
  },
  {
    place: "matero-bin",
    category: "waste",
    area: "Matero",
    landmark: "Matero, bin at the bus stop",
    description: "The bin at the Matero bus stop is full. People are leaving bags beside it.",
    status: "received",
    createdDaysAgo: 1.2,
  },
  {
    place: "kalundu-drain",
    category: "drainage",
    area: "Munali",
    landmark: "Kalundu market, drain along the shop fronts",
    description:
      "The drain along the Kalundu shop fronts is blocked with plastic. Water stands in front of the butcher.",
    status: "received",
    createdDaysAgo: 1.5,
  },
  {
    place: "kabulonga-dump",
    category: "dumping",
    area: "Munali",
    landmark: "Kabulonga, Alick Nkhata Road, verge opposite the shops",
    description:
      "Sacks of waste dumped on the verge along Alick Nkhata Road in Kabulonga. It is on the council verge, not inside a yard.",
    status: "received",
    createdDaysAgo: 1.3,
  },
  {
    place: "mandevu-drain",
    category: "drainage",
    area: "Mandevu",
    landmark: "Mandevu, blocked drain on the main road",
    description: "The drain on the main road is blocked. Water is standing and smelling.",
    status: "received",
    createdDaysAgo: 1.1,
  },
  {
    place: "libala-bin-again",
    category: "waste",
    area: "Kabwata",
    landmark: "Libala, Chilimbulu Road, same bin by the shops",
    description: "The same overflowing bin on Chilimbulu Road in Libala, reported again this morning.",
    status: "rejected",
    createdDaysAgo: 0.8,
    rejectionReason: "This is the same bin as an existing report.",
    duplicateOfPlace: "libala-bin",
  },
  {
    place: "kalundu-wall",
    category: "other",
    area: "Munali",
    landmark: "Kalundu, broken boundary wall at a private house",
    description: "The boundary wall of a private house has fallen into the side path.",
    status: "rejected",
    createdDaysAgo: 4,
    rejectionReason:
      "This wall is on a private plot, so the council cannot repair it. Please speak to the property owner.",
  },
  {
    place: "kanyama-market-bin",
    category: "waste",
    area: "Kanyama",
    landmark: "Kanyama market, main entrance",
    description:
      "The bins at the main entrance of Kanyama market are overflowing into the path. Flies are heavy and the waste has been there since yesterday.",
    status: "received",
    createdDaysAgo: 0.6,
  },
  {
    place: "cairo-bin",
    category: "waste",
    area: "Lusaka Central",
    landmark: "Cairo Road, outside the shops near the main post office",
    description:
      "The public bin is overflowing onto the pavement. Rubbish has been sitting since yesterday and is spreading into the road.",
    status: "received",
    createdDaysAgo: 0.4,
    reporterName: "T. Banda",
    reporterPhone: "0971000001",
  },
];
