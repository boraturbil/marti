'use strict';

(function (root) {
  root.PUSULLA_MANUAL = root.PUSULLA_MANUAL || {};
  root.PUSULLA_MANUAL["tr_romani"] = {
  "verifiedBy": "claude-W2",
  "expectNote": "curated Turkish novels; year confirmed in trwiki book or author article, otherwise empty",
  "drop": [
    "Yeni Hayat",
    "Mahrem"
  ],
  "add": [
    {
      "label": "Yeni Hayat",
      "aliases": [],
      "year": 1994,
      "approx": false,
      "src": "Q31720",
      "sl": 13,
      "note": "sl=0 backfill (Wikidata Q31720)"
    },
    {
      "label": "Mahrem",
      "aliases": [],
      "year": 2000,
      "approx": false,
      "src": "Q6081315",
      "sl": 4,
      "note": "sl=0 backfill (Wikidata Q6081315)"
    }
  ],
  "alias": {},
  "year": {}
};
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = root.PUSULLA_MANUAL;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);
