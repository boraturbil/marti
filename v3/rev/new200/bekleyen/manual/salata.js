'use strict';

(function (root) {
  root.PUSULLA_MANUAL = root.PUSULLA_MANUAL || {};
  root.PUSULLA_MANUAL["salata"] = {
    "verifiedBy": "k3-2027-01-01",
    "drop": [
      "Salata",
      "Havuçlu kek",
      "Balzamik sirke",
      "kruton",
      "Cezerye",
      "relish",
      "Salata barı",
      "Kumpir",
      "poke",
      "Buddha bowl",
      "macaroni salad"
    ],
    "add": [
      {
        "label": "Gavurdağı salatası",
        "aliases": ["Gavurdağı"],
        "src": "Q6030071",
        "sl": 3,
        "note": "Wikidata (Q6030071)"
      },
      {
        "label": "Mevsim salatası",
        "aliases": ["Mevsim salata", "Mevsim"],
        "src": "m",
        "sl": 1,
        "note": "Türk mutfağı (klasik salata)"
      },
      {
        "label": "Roka salatası",
        "aliases": ["Roka"],
        "src": "m",
        "sl": 1,
        "note": "Türk mutfağı (klasik salata)"
      },
      {
        "label": "Semizotu salatası",
        "aliases": ["Semizotu"],
        "src": "m",
        "sl": 1,
        "note": "Türk mutfağı (klasik salata)"
      }
    ],
    "alias": {
      "çoban salatası": ["Çoban"],
      "Rus salatası": ["Rus"],
      "Sezar salatası": ["Sezar"],
      "Yunan salatası": ["Yunan"],
      "Patates salatası": ["Patates"],
      "tuna salad": ["Ton balıklı salata"],
      "pasta salad": ["Makarna salatası"]
    }
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = root.PUSULLA_MANUAL;
})(typeof window !== 'undefined' ? window : globalThis);
