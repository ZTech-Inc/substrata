// lib/data/mock/seed/collectors.ts
//
// 2 collectors with 6 and 3 owned editions respectively (totaling 9 editions).
// All pressingId/pressingSlug/tokenId cross-reference pressings.ts.
// Marcus Trahan: 6 editions, 3 perks unclaimed.
// Renata Diaz: 3 editions, 1 perk unclaimed.
// No em dashes.

import type { Collector } from "../../types";

export const collectors: Collector[] = [
  // -----------------------------------------------------------------------
  // Marcus Trahan (serious collector, Houston TX)
  // Wallet: 0x9F2b44E1...77Ad
  // 6 owned editions, 3 perks unclaimed
  // -----------------------------------------------------------------------
  {
    walletAddress: "0x9F2b44E1...77Ad",
    totalPerksUnclaimed: 3,
    ownedEditions: [
      {
        id: "edition-bt-044",
        tokenId: 1044,
        pressingId: "pressing-bayou-telephone",
        pressingSlug: "bayou-telephone",
        pressingTitle: "Bayou Telephone",
        pressingArtist: "The Soul Brothers Inc.",
        editionNumber: 44,
        runSize: 300,
        mintDate: "2026-03-02",
        coverVariant: {
          tokenId: 1044,
          seed: "bayou-1044",
          traits: [
            { traitCategory: "Palette",        traitValue: "Marigold + Coral",    count: 210, percentOfRun: 70,   isScarce: false },
            { traitCategory: "Grain density",  traitValue: "Standard",            count: 220, percentOfRun: 73.3, isScarce: false },
            { traitCategory: "Foil treatment", traitValue: "Foil run-out spiral", count: 45,  percentOfRun: 15,   isScarce: true  },
            { traitCategory: "Groove motif",   traitValue: "Concentric grooves",  count: 195, percentOfRun: 65,   isScarce: false },
            { traitCategory: "Label variant",  traitValue: "Center disc, espresso", count: 240, percentOfRun: 80, isScarce: false },
          ],
          isScarce: true,
        },
        perks: [
          { id: "perk-bt-dub-cut", label: "Dub-plate cut of the A-side",                       description: "24-bit transfer of the original A-side dub-plate, yours to download.", claimed: true  },
          { id: "perk-bt-master",  label: "24-bit master download",                              description: "The full 24-bit/96kHz master of the reissue, uncompressed.",          claimed: false },
          { id: "perk-bt-early",   label: "Early access to the next Soul Brothers Inc. pressing",description: "First access to mint before public sale opens.",                       claimed: false },
          { id: "perk-bt-riso",    label: "Numbered riso print",                                 description: "A signed, numbered riso print of the sleeve, mailed to you.",         claimed: true  },
        ],
        provenance: [
          { date: "2026-03-02", event: "minted",      txHash: "0x9f3c44a1...77ab" },
          { date: "2026-03-05", event: "perk-claimed", note: "Dub-plate cut claimed" },
          { date: "2026-05-11", event: "perk-claimed", note: "Numbered riso print claimed" },
          { date: "2026-06-14", event: "verified" },
        ],
      },
      {
        id: "edition-sls-012",
        tokenId: 2012,
        pressingId: "pressing-second-line-sermon",
        pressingSlug: "second-line-sermon",
        pressingTitle: "Second Line Sermon",
        pressingArtist: "Treme Brass Collective",
        editionNumber: 12,
        runSize: 250,
        mintDate: "2024-09-14",
        coverVariant: {
          tokenId: 2012,
          seed: "sls-2012",
          traits: [
            { traitCategory: "Palette",        traitValue: "Coral + Overprint",   count: 63,  percentOfRun: 25.2, isScarce: false },
            { traitCategory: "Grain density",  traitValue: "Heavy halftone",      count: 75,  percentOfRun: 30,   isScarce: false },
            { traitCategory: "Foil treatment", traitValue: "None",                count: 212, percentOfRun: 84.8, isScarce: false },
            { traitCategory: "Groove motif",   traitValue: "Lathe-cut spiral",    count: 100, percentOfRun: 40,   isScarce: false },
            { traitCategory: "Label variant",  traitValue: "Center disc, espresso", count: 200, percentOfRun: 80, isScarce: false },
          ],
          isScarce: false,
        },
        perks: [
          { id: "perk-sls-stems",  label: "Unreleased horn stems",                   description: "Isolated trumpet and trombone stems from the session, 48kHz WAV.",   claimed: true  },
          { id: "perk-sls-master", label: "24-bit master download",                   description: "The full 24-bit/96kHz master of the original pressing.",             claimed: true  },
          { id: "perk-sls-early",  label: "Presale pass for the next Treme pressing", description: "Guaranteed spot in the presale before the public window opens.",     claimed: false },
        ],
        provenance: [
          { date: "2024-09-14", event: "minted",       txHash: "0x3e7d91f0...c2a8" },
          { date: "2024-09-18", event: "perk-claimed",  note: "Horn stems claimed" },
          { date: "2024-10-02", event: "perk-claimed",  note: "24-bit master claimed" },
          { date: "2026-06-13", event: "verified" },
        ],
      },
      {
        id: "edition-dfd-099",
        tokenId: 3099,
        pressingId: "pressing-dub-for-the-drowned",
        pressingSlug: "dub-for-the-drowned",
        pressingTitle: "Dub for the Drowned",
        pressingArtist: "King Hollow",
        editionNumber: 99,
        runSize: 400,
        mintDate: "2025-06-21",
        coverVariant: {
          tokenId: 3099,
          seed: "dfd-3099",
          traits: [
            { traitCategory: "Palette",        traitValue: "Teal overprint pass", count: 24,  percentOfRun: 6,    isScarce: true  },
            { traitCategory: "Grain density",  traitValue: "Standard",            count: 280, percentOfRun: 70,   isScarce: false },
            { traitCategory: "Foil treatment", traitValue: "Foil run-out spiral", count: 52,  percentOfRun: 13,   isScarce: true  },
            { traitCategory: "Groove motif",   traitValue: "Concentric grooves",  count: 260, percentOfRun: 65,   isScarce: false },
            { traitCategory: "Label variant",  traitValue: "Center disc, oxblood",  count: 80,  percentOfRun: 20, isScarce: false },
          ],
          isScarce: true,
        },
        perks: [
          { id: "perk-dfd-dub",    label: "Alternate dub mix of side B",                  description: "A King Hollow alternate dub mix never released on wax, 24-bit WAV.", claimed: false },
          { id: "perk-dfd-master", label: "24-bit master download",                        description: "Full uncompressed 24-bit/96kHz master of the reissue.",              claimed: true  },
          { id: "perk-dfd-early",  label: "Early access to the next King Hollow pressing", description: "Presale priority before the public window.",                         claimed: false },
        ],
        provenance: [
          { date: "2025-06-21", event: "minted",      txHash: "0xd4f2a8b1...9cc5" },
          { date: "2025-06-25", event: "perk-claimed", note: "24-bit master claimed" },
          { date: "2026-06-13", event: "verified" },
        ],
      },
      {
        id: "edition-gss-031",
        tokenId: 4031,
        pressingId: "pressing-gulf-star-stomp",
        pressingSlug: "gulf-star-stomp",
        pressingTitle: "Gulf Star Stomp",
        pressingArtist: "Celestine Arceneaux and the Lowland Four",
        editionNumber: 31,
        runSize: 200,
        mintDate: "2025-02-08",
        coverVariant: {
          tokenId: 4031,
          seed: "gss-4031",
          traits: [
            { traitCategory: "Palette",        traitValue: "Marigold + Coral",    count: 146, percentOfRun: 73,   isScarce: false },
            { traitCategory: "Grain density",  traitValue: "Heavy halftone",      count: 60,  percentOfRun: 30,   isScarce: false },
            { traitCategory: "Foil treatment", traitValue: "None",                count: 170, percentOfRun: 85,   isScarce: false },
            { traitCategory: "Groove motif",   traitValue: "Lathe-cut spiral",    count: 70,  percentOfRun: 35,   isScarce: false },
            { traitCategory: "Label variant",  traitValue: "Center disc, espresso", count: 160, percentOfRun: 80, isScarce: false },
          ],
          isScarce: false,
        },
        perks: [
          { id: "perk-gss-stems", label: "Isolated vocal stems, side A", description: "Celestine Arceneaux's isolated vocal track from the original session.", claimed: true  },
          { id: "perk-gss-riso",  label: "Numbered riso print",          description: "A signed, numbered riso print of the sleeve, mailed to you.",         claimed: true  },
        ],
        provenance: [
          { date: "2025-02-08", event: "minted",       txHash: "0x5b9a1c7e...2f88" },
          { date: "2025-02-10", event: "perk-claimed",  note: "Vocal stems claimed" },
          { date: "2025-03-01", event: "perk-claimed",  note: "Riso print claimed" },
          { date: "2026-06-12", event: "verified" },
        ],
      },
      {
        id: "edition-ccc-022",
        tokenId: 7022,
        pressingId: "pressing-crescent-city-crossroads",
        pressingSlug: "crescent-city-crossroads",
        pressingTitle: "Crescent City Crossroads",
        pressingArtist: "Marcelle Fontenot Quartet",
        editionNumber: 22,
        runSize: 150,
        mintDate: "2024-05-31",
        coverVariant: {
          tokenId: 7022,
          seed: "ccc-7022",
          traits: [
            { traitCategory: "Palette",        traitValue: "Coral + Overprint",   count: 35,  percentOfRun: 23.3, isScarce: false },
            { traitCategory: "Grain density",  traitValue: "Standard",            count: 105, percentOfRun: 70,   isScarce: false },
            { traitCategory: "Foil treatment", traitValue: "Foil run-out spiral", count: 22,  percentOfRun: 14.7, isScarce: true  },
            { traitCategory: "Groove motif",   traitValue: "Concentric grooves",  count: 97,  percentOfRun: 64.7, isScarce: false },
            { traitCategory: "Label variant",  traitValue: "Center disc, espresso", count: 120, percentOfRun: 80, isScarce: false },
          ],
          isScarce: true,
        },
        perks: [
          { id: "perk-ccc-stems",  label: "Isolated rhythm section stems",            description: "Bass and drums separated from the original 2-track, 48kHz WAV.", claimed: true  },
          { id: "perk-ccc-master", label: "24-bit master download",                   description: "Full 24-bit/96kHz reissue master.",                              claimed: false },
        ],
        provenance: [
          { date: "2024-05-31", event: "minted",      txHash: "0x9e4f1c2a...8d73" },
          { date: "2024-06-03", event: "perk-claimed", note: "Rhythm section stems claimed" },
          { date: "2025-09-17", event: "transferred", from: "0x7C3B1A9D...8eF4", to: "0x9F2b44E1...77Ad", txHash: "0x2a8f5c3e...b16d" },
          { date: "2026-06-11", event: "verified" },
        ],
      },
      {
        id: "edition-og-055",
        tokenId: 9055,
        pressingId: "pressing-oilfield-gospel",
        pressingSlug: "oilfield-gospel",
        pressingTitle: "Oilfield Gospel",
        pressingArtist: "Thadeus Moncrief and the Golden Gate Choir",
        editionNumber: 55,
        runSize: 300,
        mintDate: "2025-01-18",
        coverVariant: {
          tokenId: 9055,
          seed: "og-9055",
          traits: [
            { traitCategory: "Palette",        traitValue: "Marigold + Coral",    count: 210, percentOfRun: 70,   isScarce: false },
            { traitCategory: "Grain density",  traitValue: "Standard",            count: 210, percentOfRun: 70,   isScarce: false },
            { traitCategory: "Foil treatment", traitValue: "None",                count: 255, percentOfRun: 85,   isScarce: false },
            { traitCategory: "Groove motif",   traitValue: "Lathe-cut spiral",    count: 105, percentOfRun: 35,   isScarce: false },
            { traitCategory: "Label variant",  traitValue: "Center disc, oxblood",  count: 60, percentOfRun: 20,  isScarce: false },
          ],
          isScarce: false,
        },
        perks: [
          { id: "perk-og-master", label: "24-bit master download",             description: "Full 24-bit/96kHz reissue master, uncompressed.", claimed: true  },
          { id: "perk-og-riso",   label: "Numbered riso print of the sleeve", description: "A signed, numbered riso print mailed to you.",    claimed: false },
        ],
        provenance: [
          { date: "2025-01-18", event: "minted",      txHash: "0xb2c7e9f3...1d56" },
          { date: "2025-01-22", event: "perk-claimed", note: "24-bit master claimed" },
          { date: "2026-06-10", event: "verified" },
        ],
      },
    ],
  },

  // -----------------------------------------------------------------------
  // Renata Diaz (Marigny record shop owner, New Orleans)
  // Wallet: 0x7c30F1A9...Ee52
  // 3 owned editions, 1 perk unclaimed
  // -----------------------------------------------------------------------
  {
    walletAddress: "0x7c30F1A9...Ee52",
    totalPerksUnclaimed: 1,
    ownedEditions: [
      {
        id: "edition-sls-112",
        tokenId: 2112,
        pressingId: "pressing-second-line-sermon",
        pressingSlug: "second-line-sermon",
        pressingTitle: "Second Line Sermon",
        pressingArtist: "Treme Brass Collective",
        editionNumber: 112,
        runSize: 250,
        mintDate: "2024-09-14",
        coverVariant: {
          tokenId: 2112,
          seed: "sls-2112",
          traits: [
            { traitCategory: "Palette",        traitValue: "Teal overprint pass", count: 25,  percentOfRun: 10,   isScarce: true  },
            { traitCategory: "Grain density",  traitValue: "Standard",            count: 175, percentOfRun: 70,   isScarce: false },
            { traitCategory: "Foil treatment", traitValue: "Foil run-out spiral", count: 38,  percentOfRun: 15.2, isScarce: true  },
            { traitCategory: "Groove motif",   traitValue: "Concentric grooves",  count: 150, percentOfRun: 60,   isScarce: false },
            { traitCategory: "Label variant",  traitValue: "Center disc, espresso", count: 200, percentOfRun: 80, isScarce: false },
          ],
          isScarce: true,
        },
        perks: [
          { id: "perk-sls-stems",  label: "Unreleased horn stems",                   description: "Isolated trumpet and trombone stems from the session, 48kHz WAV.", claimed: true  },
          { id: "perk-sls-master", label: "24-bit master download",                   description: "The full 24-bit/96kHz master of the original pressing.",           claimed: true  },
          { id: "perk-sls-early",  label: "Presale pass for the next Treme pressing", description: "Guaranteed spot in the presale before the public window opens.",   claimed: true  },
        ],
        provenance: [
          { date: "2024-09-14", event: "minted",       txHash: "0x7a1b45e3...f6c1" },
          { date: "2024-09-16", event: "perk-claimed",  note: "Horn stems claimed" },
          { date: "2024-09-20", event: "perk-claimed",  note: "24-bit master claimed" },
          { date: "2025-01-10", event: "perk-claimed",  note: "Presale pass claimed" },
          { date: "2026-06-13", event: "verified" },
        ],
      },
      {
        id: "edition-lcd-101",
        tokenId: 10101,
        pressingId: "pressing-levee-camp-dub",
        pressingSlug: "levee-camp-dub",
        pressingTitle: "Levee Camp Dub",
        pressingArtist: "Sidonie Arcand",
        editionNumber: 101,
        runSize: 250,
        mintDate: "2024-11-09",
        coverVariant: {
          tokenId: 10101,
          seed: "lcd-10101",
          traits: [
            { traitCategory: "Palette",        traitValue: "Coral + Overprint",   count: 56,  percentOfRun: 22.4, isScarce: false },
            { traitCategory: "Grain density",  traitValue: "Heavy halftone",      count: 75,  percentOfRun: 30,   isScarce: false },
            { traitCategory: "Foil treatment", traitValue: "None",                count: 213, percentOfRun: 85.2, isScarce: false },
            { traitCategory: "Groove motif",   traitValue: "Lathe-cut spiral",    count: 87,  percentOfRun: 34.8, isScarce: false },
            { traitCategory: "Label variant",  traitValue: "Center disc, oxblood",  count: 50, percentOfRun: 20,  isScarce: false },
          ],
          isScarce: false,
        },
        perks: [
          { id: "perk-lcd-dub",    label: "Sidonie's alternate dub version", description: "A version Sidonie Arcand made for sound-system play, never distributed, 24-bit WAV.", claimed: true  },
          { id: "perk-lcd-master", label: "24-bit master download",           description: "Full 24-bit/96kHz reissue master.",                                              claimed: false },
        ],
        provenance: [
          { date: "2024-11-09", event: "minted",      txHash: "0x6c3f9d1a...b87e" },
          { date: "2024-11-12", event: "perk-claimed", note: "Alternate dub version claimed" },
          { date: "2026-06-10", event: "verified" },
        ],
      },
      {
        id: "edition-pln-017",
        tokenId: 6017,
        pressingId: "pressing-pulse-of-the-lower-nine",
        pressingSlug: "pulse-of-the-lower-nine",
        pressingTitle: "Pulse of the Lower Nine",
        pressingArtist: "Desmond Broussard",
        editionNumber: 17,
        runSize: 350,
        mintDate: "2025-04-19",
        coverVariant: {
          tokenId: 6017,
          seed: "pln-6017",
          traits: [
            { traitCategory: "Palette",        traitValue: "Marigold + Coral",    count: 245, percentOfRun: 70,   isScarce: false },
            { traitCategory: "Grain density",  traitValue: "Standard",            count: 245, percentOfRun: 70,   isScarce: false },
            { traitCategory: "Foil treatment", traitValue: "None",                count: 297, percentOfRun: 84.9, isScarce: false },
            { traitCategory: "Groove motif",   traitValue: "Concentric grooves",  count: 227, percentOfRun: 64.9, isScarce: false },
            { traitCategory: "Label variant",  traitValue: "Center disc, espresso", count: 280, percentOfRun: 80, isScarce: false },
          ],
          isScarce: false,
        },
        perks: [
          { id: "perk-pln-session", label: "Session photos and liner notes PDF",       description: "High-res scans of the studio photos and Desmond's original liner notes.", claimed: true  },
          { id: "perk-pln-master",  label: "24-bit master download",                   description: "Full 24-bit/96kHz master, uncompressed.",                                claimed: true  },
          { id: "perk-pln-early",   label: "Early access to the next Broussard pressing", description: "First in line when the follow-up drops.",                             claimed: true  },
          { id: "perk-pln-riso",    label: "Numbered riso print",                      description: "A signed, numbered riso print of the sleeve art, mailed.",               claimed: true  },
        ],
        provenance: [
          { date: "2025-04-19", event: "minted",       txHash: "0xa3b7c2e1...5f89" },
          { date: "2025-04-21", event: "perk-claimed",  note: "Session photos and liner notes claimed" },
          { date: "2025-04-23", event: "perk-claimed",  note: "24-bit master claimed" },
          { date: "2025-05-02", event: "perk-claimed",  note: "Presale pass claimed" },
          { date: "2025-06-10", event: "perk-claimed",  note: "Riso print claimed" },
          { date: "2026-06-13", event: "verified" },
        ],
      },
    ],
  },
];
