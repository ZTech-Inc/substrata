// lib/data/mock/seed/verifications.ts
//
// 56 verification log entries: genuine, already-claimed, and flagged states.
// The flagged Houston cluster (9 rows, same pressing, 6-day window) is real.
// All cross-references to pressingId/pressingTitle/editionNumber are consistent
// with pressings.ts token ranges. No em dashes.

import type { VerificationLogEntry, FlaggedCluster } from "../../types";

export const verificationLog: VerificationLogEntry[] = [
  // --- Genuine entries ---
  { id: "vlog-001", tagId: "STX-BT300-044", tokenId: 1044, pressingId: "pressing-bayou-telephone",           pressingTitle: "Bayou Telephone",            editionNumber: 44,  result: "genuine",         timestamp: "2026-06-14T14:22:00Z", location: "New Orleans, LA",       verificationCount: 3  },
  { id: "vlog-002", tagId: "STX-BT300-112", tokenId: 1112, pressingId: "pressing-bayou-telephone",           pressingTitle: "Bayou Telephone",            editionNumber: 112, result: "genuine",         timestamp: "2026-06-14T09:41:00Z", location: "Marigny (in store)",    verificationCount: 1  },
  { id: "vlog-003", tagId: "STX-SLS250-012",tokenId: 2012, pressingId: "pressing-second-line-sermon",        pressingTitle: "Second Line Sermon",         editionNumber: 12,  result: "genuine",         timestamp: "2026-06-13T16:05:00Z", location: "Marigny (in store)",    verificationCount: 2  },
  { id: "vlog-004", tagId: "STX-DFD400-099",tokenId: 3099, pressingId: "pressing-dub-for-the-drowned",       pressingTitle: "Dub for the Drowned",        editionNumber: 99,  result: "genuine",         timestamp: "2026-06-13T13:18:00Z", location: "Houston, TX",           verificationCount: 1  },
  { id: "vlog-005", tagId: "STX-PLN350-017",tokenId: 6017, pressingId: "pressing-pulse-of-the-lower-nine",   pressingTitle: "Pulse of the Lower Nine",    editionNumber: 17,  result: "genuine",         timestamp: "2026-06-13T11:55:00Z", location: "Baton Rouge, LA",       verificationCount: 1  },
  { id: "vlog-006", tagId: "STX-BT300-007", tokenId: 1007, pressingId: "pressing-bayou-telephone",           pressingTitle: "Bayou Telephone",            editionNumber: 7,   result: "genuine",         timestamp: "2026-06-12T17:30:00Z", location: "Atlanta, GA",           verificationCount: 4  },
  { id: "vlog-007", tagId: "STX-SLS250-088",tokenId: 2088, pressingId: "pressing-second-line-sermon",        pressingTitle: "Second Line Sermon",         editionNumber: 88,  result: "genuine",         timestamp: "2026-06-12T14:10:00Z", location: "New Orleans, LA",       verificationCount: 1  },
  { id: "vlog-008", tagId: "STX-GSS200-031",tokenId: 4031, pressingId: "pressing-gulf-star-stomp",           pressingTitle: "Gulf Star Stomp",            editionNumber: 31,  result: "genuine",         timestamp: "2026-06-12T10:47:00Z", location: "Mobile, AL",            verificationCount: 2  },
  { id: "vlog-009", tagId: "STX-TLB175-060",tokenId: 5060, pressingId: "pressing-telephone-line-blues",      pressingTitle: "Telephone Line Blues",       editionNumber: 60,  result: "genuine",         timestamp: "2026-06-11T19:02:00Z", location: "New Orleans, LA",       verificationCount: 1  },
  { id: "vlog-010", tagId: "STX-CCC150-022",tokenId: 7022, pressingId: "pressing-crescent-city-crossroads",  pressingTitle: "Crescent City Crossroads",  editionNumber: 22,  result: "genuine",         timestamp: "2026-06-11T15:29:00Z", location: "Memphis, TN",           verificationCount: 1  },
  { id: "vlog-011", tagId: "STX-BT300-189", tokenId: 1189, pressingId: "pressing-bayou-telephone",           pressingTitle: "Bayou Telephone",            editionNumber: 189, result: "genuine",         timestamp: "2026-06-11T12:03:00Z", location: "New Orleans, LA",       verificationCount: 2  },
  { id: "vlog-012", tagId: "STX-OG300-055", tokenId: 9055, pressingId: "pressing-oilfield-gospel",           pressingTitle: "Oilfield Gospel",            editionNumber: 55,  result: "genuine",         timestamp: "2026-06-10T18:44:00Z", location: "Lafayette, LA",         verificationCount: 1  },
  { id: "vlog-013", tagId: "STX-LCD250-101",tokenId: 10101,pressingId: "pressing-levee-camp-dub",             pressingTitle: "Levee Camp Dub",             editionNumber: 101, result: "genuine",         timestamp: "2026-06-10T15:11:00Z", location: "Marigny (in store)",    verificationCount: 1  },
  { id: "vlog-014", tagId: "STX-DFD400-200",tokenId: 3200, pressingId: "pressing-dub-for-the-drowned",       pressingTitle: "Dub for the Drowned",        editionNumber: 200, result: "genuine",         timestamp: "2026-06-10T11:38:00Z", location: "New Orleans, LA",       verificationCount: 3  },
  { id: "vlog-015", tagId: "STX-SLS250-177",tokenId: 2177, pressingId: "pressing-second-line-sermon",        pressingTitle: "Second Line Sermon",         editionNumber: 177, result: "genuine",         timestamp: "2026-06-09T20:15:00Z", location: "Nashville, TN",         verificationCount: 1  },
  { id: "vlog-016", tagId: "STX-BT300-244", tokenId: 1244, pressingId: "pressing-bayou-telephone",           pressingTitle: "Bayou Telephone",            editionNumber: 244, result: "genuine",         timestamp: "2026-06-09T16:50:00Z", location: "Jackson, MS",           verificationCount: 1  },
  { id: "vlog-017", tagId: "STX-GSS200-071",tokenId: 4071, pressingId: "pressing-gulf-star-stomp",           pressingTitle: "Gulf Star Stomp",            editionNumber: 71,  result: "genuine",         timestamp: "2026-06-09T13:22:00Z", location: "Baton Rouge, LA",       verificationCount: 2  },
  { id: "vlog-018", tagId: "STX-PLN350-133",tokenId: 6133, pressingId: "pressing-pulse-of-the-lower-nine",   pressingTitle: "Pulse of the Lower Nine",    editionNumber: 133, result: "genuine",         timestamp: "2026-06-09T10:04:00Z", location: "New Orleans, LA",       verificationCount: 1  },
  { id: "vlog-019", tagId: "STX-TLB175-090",tokenId: 5090, pressingId: "pressing-telephone-line-blues",      pressingTitle: "Telephone Line Blues",       editionNumber: 90,  result: "genuine",         timestamp: "2026-06-08T19:33:00Z", location: "Atlanta, GA",           verificationCount: 1  },
  { id: "vlog-020", tagId: "STX-CCC150-048",tokenId: 7048, pressingId: "pressing-crescent-city-crossroads",  pressingTitle: "Crescent City Crossroads",  editionNumber: 48,  result: "genuine",         timestamp: "2026-06-08T16:07:00Z", location: "New Orleans, LA",       verificationCount: 2  },
  { id: "vlog-021", tagId: "STX-BT300-166", tokenId: 1166, pressingId: "pressing-bayou-telephone",           pressingTitle: "Bayou Telephone",            editionNumber: 166, result: "genuine",         timestamp: "2026-06-08T11:49:00Z", location: "Shreveport, LA",        verificationCount: 1  },
  { id: "vlog-022", tagId: "STX-OG300-211", tokenId: 9211, pressingId: "pressing-oilfield-gospel",           pressingTitle: "Oilfield Gospel",            editionNumber: 211, result: "genuine",         timestamp: "2026-06-07T18:22:00Z", location: "New Orleans, LA",       verificationCount: 1  },
  { id: "vlog-023", tagId: "STX-LCD250-038",tokenId: 10038,pressingId: "pressing-levee-camp-dub",             pressingTitle: "Levee Camp Dub",             editionNumber: 38,  result: "genuine",         timestamp: "2026-06-07T14:55:00Z", location: "Birmingham, AL",        verificationCount: 3  },
  { id: "vlog-024", tagId: "STX-SLS250-240",tokenId: 2240, pressingId: "pressing-second-line-sermon",        pressingTitle: "Second Line Sermon",         editionNumber: 240, result: "genuine",         timestamp: "2026-06-07T11:08:00Z", location: "New Orleans, LA",       verificationCount: 1  },
  { id: "vlog-025", tagId: "STX-DFD400-307",tokenId: 3307, pressingId: "pressing-dub-for-the-drowned",       pressingTitle: "Dub for the Drowned",        editionNumber: 307, result: "genuine",         timestamp: "2026-06-06T17:40:00Z", location: "Marigny (in store)",    verificationCount: 2  },
  { id: "vlog-026", tagId: "STX-BT300-055", tokenId: 1055, pressingId: "pressing-bayou-telephone",           pressingTitle: "Bayou Telephone",            editionNumber: 55,  result: "genuine",         timestamp: "2026-06-06T13:17:00Z", location: "New Orleans, LA",       verificationCount: 1  },
  { id: "vlog-027", tagId: "STX-PLN350-278",tokenId: 6278, pressingId: "pressing-pulse-of-the-lower-nine",   pressingTitle: "Pulse of the Lower Nine",    editionNumber: 278, result: "genuine",         timestamp: "2026-06-05T19:51:00Z", location: "Austin, TX",            verificationCount: 1  },
  { id: "vlog-028", tagId: "STX-GSS200-144",tokenId: 4144, pressingId: "pressing-gulf-star-stomp",           pressingTitle: "Gulf Star Stomp",            editionNumber: 144, result: "genuine",         timestamp: "2026-06-05T15:30:00Z", location: "New Orleans, LA",       verificationCount: 2  },

  // --- Already-claimed entries ---
  { id: "vlog-029", tagId: "STX-SLS250-112",tokenId: 2112, pressingId: "pressing-second-line-sermon",        pressingTitle: "Second Line Sermon",         editionNumber: 112, result: "already-claimed", timestamp: "2026-06-13T17:44:00Z", location: "Marigny (in store)",    verificationCount: 11 },
  { id: "vlog-030", tagId: "STX-BT300-031", tokenId: 1031, pressingId: "pressing-bayou-telephone",           pressingTitle: "Bayou Telephone",            editionNumber: 31,  result: "already-claimed", timestamp: "2026-06-12T20:17:00Z", location: "New Orleans, LA",       verificationCount: 7  },
  { id: "vlog-031", tagId: "STX-GSS200-098",tokenId: 4098, pressingId: "pressing-gulf-star-stomp",           pressingTitle: "Gulf Star Stomp",            editionNumber: 98,  result: "already-claimed", timestamp: "2026-06-11T09:33:00Z", location: "Atlanta, GA",           verificationCount: 4  },
  { id: "vlog-032", tagId: "STX-TLB175-043",tokenId: 5043, pressingId: "pressing-telephone-line-blues",      pressingTitle: "Telephone Line Blues",       editionNumber: 43,  result: "already-claimed", timestamp: "2026-06-10T14:05:00Z", location: "Houston, TX",           verificationCount: 3  },
  { id: "vlog-033", tagId: "STX-CCC150-011",tokenId: 7011, pressingId: "pressing-crescent-city-crossroads",  pressingTitle: "Crescent City Crossroads",  editionNumber: 11,  result: "already-claimed", timestamp: "2026-06-09T19:27:00Z", location: "New Orleans, LA",       verificationCount: 6  },
  { id: "vlog-034", tagId: "STX-OG300-139", tokenId: 9139, pressingId: "pressing-oilfield-gospel",           pressingTitle: "Oilfield Gospel",            editionNumber: 139, result: "already-claimed", timestamp: "2026-06-08T10:58:00Z", location: "Lafayette, LA",         verificationCount: 2  },
  { id: "vlog-035", tagId: "STX-LCD250-077",tokenId: 10077,pressingId: "pressing-levee-camp-dub",             pressingTitle: "Levee Camp Dub",             editionNumber: 77,  result: "already-claimed", timestamp: "2026-06-07T16:42:00Z", location: "Memphis, TN",           verificationCount: 5  },
  { id: "vlog-036", tagId: "STX-DFD400-055",tokenId: 3055, pressingId: "pressing-dub-for-the-drowned",       pressingTitle: "Dub for the Drowned",        editionNumber: 55,  result: "already-claimed", timestamp: "2026-06-06T12:19:00Z", location: "New Orleans, LA",       verificationCount: 2  },
  { id: "vlog-037", tagId: "STX-PLN350-201",tokenId: 6201, pressingId: "pressing-pulse-of-the-lower-nine",   pressingTitle: "Pulse of the Lower Nine",    editionNumber: 201, result: "already-claimed", timestamp: "2026-06-05T18:03:00Z", location: "Baton Rouge, LA",       verificationCount: 3  },

  // --- Flagged: Houston cluster (9 rows, Bayou Telephone, 6-day window) ---
  { id: "vlog-038", tagId: "STX-UNK-9F3K1", result: "flagged", timestamp: "2026-06-14T11:45:00Z", location: "Houston, TX" },
  { id: "vlog-039", tagId: "STX-UNK-2M7P4", result: "flagged", timestamp: "2026-06-14T10:12:00Z", location: "Houston, TX" },
  { id: "vlog-040", tagId: "STX-UNK-4R1Q8", result: "flagged", timestamp: "2026-06-13T19:55:00Z", location: "Houston, TX" },
  { id: "vlog-041", tagId: "STX-UNK-7W5N2", result: "flagged", timestamp: "2026-06-13T15:33:00Z", location: "Houston, TX" },
  { id: "vlog-042", tagId: "STX-UNK-0B9X6", result: "flagged", timestamp: "2026-06-12T21:07:00Z", location: "Houston, TX" },
  { id: "vlog-043", tagId: "STX-UNK-3D4L9", result: "flagged", timestamp: "2026-06-12T14:44:00Z", location: "Houston, TX" },
  { id: "vlog-044", tagId: "STX-UNK-6Y8H3", result: "flagged", timestamp: "2026-06-11T17:21:00Z", location: "Houston, TX" },
  { id: "vlog-045", tagId: "STX-UNK-5A2C7", result: "flagged", timestamp: "2026-06-10T20:58:00Z", location: "Houston, TX" },
  { id: "vlog-046", tagId: "STX-UNK-8E1T0", result: "flagged", timestamp: "2026-06-09T09:30:00Z", location: "Houston, TX" },

  // --- Flagged: scattered (not part of the cluster) ---
  { id: "vlog-047", tagId: "STX-UNK-1F6Z5", result: "flagged", timestamp: "2026-06-13T08:17:00Z", location: "Baton Rouge, LA" },
  { id: "vlog-048", tagId: "STX-UNK-9K3V8", result: "flagged", timestamp: "2026-06-11T22:44:00Z", location: "Nashville, TN" },
  { id: "vlog-049", tagId: "STX-UNK-4P7M2", result: "flagged", timestamp: "2026-06-10T08:05:00Z", location: "Atlanta, GA" },
  { id: "vlog-050", tagId: "STX-UNK-0Q5R9", result: "flagged", timestamp: "2026-06-07T20:31:00Z", location: "Mobile, AL" },
  { id: "vlog-051", tagId: "STX-UNK-7G2H6", result: "flagged", timestamp: "2026-06-05T12:19:00Z", location: "Jackson, MS" },

  // --- More genuine, spreading the window ---
  { id: "vlog-052", tagId: "STX-BT300-078", tokenId: 1078, pressingId: "pressing-bayou-telephone",           pressingTitle: "Bayou Telephone",            editionNumber: 78,  result: "genuine",         timestamp: "2026-06-04T17:00:00Z", location: "New Orleans, LA",       verificationCount: 1 },
  { id: "vlog-053", tagId: "STX-SLS250-006",tokenId: 2006, pressingId: "pressing-second-line-sermon",        pressingTitle: "Second Line Sermon",         editionNumber: 6,   result: "genuine",         timestamp: "2026-06-04T13:28:00Z", location: "Marigny (in store)",    verificationCount: 5 },
  { id: "vlog-054", tagId: "STX-OG300-273", tokenId: 9273, pressingId: "pressing-oilfield-gospel",           pressingTitle: "Oilfield Gospel",            editionNumber: 273, result: "genuine",         timestamp: "2026-06-03T19:41:00Z", location: "Lake Charles, LA",      verificationCount: 1 },
  { id: "vlog-055", tagId: "STX-DFD400-158",tokenId: 3158, pressingId: "pressing-dub-for-the-drowned",       pressingTitle: "Dub for the Drowned",        editionNumber: 158, result: "genuine",         timestamp: "2026-06-03T10:55:00Z", location: "New Orleans, LA",       verificationCount: 2 },
  { id: "vlog-056", tagId: "STX-LCD250-222",tokenId: 10222,pressingId: "pressing-levee-camp-dub",             pressingTitle: "Levee Camp Dub",             editionNumber: 222, result: "genuine",         timestamp: "2026-06-02T16:10:00Z", location: "Pensacola, FL",         verificationCount: 1 },
];

export const flaggedClusters: FlaggedCluster[] = [
  {
    id: "cluster-houston-bt-2026-06",
    location: "Houston, TX",
    pressingId: "pressing-bayou-telephone",
    pressingTitle: "Bayou Telephone",
    flaggedCount: 9,
    windowDays: 7,
    shareOfTaps: 0.82,
  },
];
