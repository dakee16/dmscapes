import type { SchoolSummary } from "./types";

/** Names people actually say, for tight spots (cards, tape, headlines). */
const SHORT: Record<string, string> = {
  "penn-state": "Penn State",
  rutgers: "Rutgers",
  "georgia-tech": "Georgia Tech",
  umd: "Maryland",
  unc: "UNC Chapel Hill",
  "ohio-state": "Ohio State",
  "notre-dame": "Notre Dame",
  uga: "Georgia",
  "boston-college": "Boston College",
  uconn: "UConn",
  duke: "Duke",
  dartmouth: "Dartmouth",
  "university-of-michigan": "Michigan",
  ucla: "UCLA",
  "university-of-alabama": "Alabama",
  "virginia-tech": "Virginia Tech",
  cornell: "Cornell",
  northwestern: "Northwestern",
  // Long official names, shortened to what students search ("ucsb dorms").
  "academy-of-art": "Academy of Art",
  "arizona-state": "Arizona State",
  "ave-maria": "Ave Maria",
  "ball-state": "Ball State",
  "bridgewater-state": "Bridgewater State",
  caltech: "Caltech",
  "carnegie-mellon": "Carnegie Mellon",
  "colorado-state": "Colorado State",
  "csu-la": "Cal State LA",
  "cu-boulder": "CU Boulder",
  fsu: "Florida State",
  "harvey-mudd": "Harvey Mudd",
  indiana: "Indiana University",
  "iu-indianapolis": "IU Indianapolis",
  kentucky: "Kentucky",
  lsu: "LSU",
  "michigan-tech": "Michigan Tech",
  "mississippi-state": "Mississippi State",
  mit: "MIT",
  molloy: "Molloy",
  msu: "Michigan State",
  "nc-state": "NC State",
  "north-georgia": "UNG",
  "oklahoma-state": "Oklahoma State",
  "saint-marys-indiana": "Saint Mary's",
  "salve-regina": "Salve Regina",
  snhu: "SNHU",
  "stephen-f-austin": "SFA",
  tamucc: "Texas A&M-Corpus Christi",
  tennessee: "UT Knoxville",
  "texas-tech": "Texas Tech",
  "uc-berkeley": "UC Berkeley",
  "uc-davis": "UC Davis",
  "uc-irvine": "UC Irvine",
  "uc-merced": "UC Merced",
  "uc-riverside": "UC Riverside",
  ucf: "UCF",
  ucsb: "UCSB",
  ucsd: "UCSD",
  uiuc: "UIUC",
  umass: "UMass Amherst",
  umbc: "UMBC",
  umn: "UMN",
  "unc-pembroke": "UNC Pembroke",
  upenn: "UPenn",
  usao: "USAO",
  usc: "USC",
  "ut-austin": "UT Austin",
  "ut-chattanooga": "UT Chattanooga",
  "uw-madison": "UW-Madison",
  vcu: "VCU",
  "western-connecticut-state": "WCSU",
  wustl: "WashU",
};

export function shortName(s: Pick<SchoolSummary, "id" | "name">): string {
  return SHORT[s.id] ?? s.name.replace(/^The /, "").replace(/\s*\(.*\)$/, "");
}

/** Sort key for A to Z: ignores a leading "The". */
export function sortKey(name: string): string {
  return name.replace(/^The\s+/i, "").toLowerCase();
}

/** Everything a list search should match a college by, lower case and split by "|": full name, short name, acronyms. */
export function searchNames(s: Pick<SchoolSummary, "id" | "name" | "aliases">): string {
  return [...new Set([s.name, shortName(s), ...(s.aliases ?? [])].map((n) => n.toLowerCase()))].join("|");
}
