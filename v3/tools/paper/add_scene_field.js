'use strict';
/* PUSULLA v3 — Adds/updates scene and era_walk fields on all 72 questions in data/q_demo.js and data/q_demo2.js
 * from rev/levha72_manifest.json.
 * Usage: node v3/tools/paper/add_scene_field.js
 */
var fs = require('fs');
var path = require('path');

var V3_DIR = path.resolve(__dirname, '..', '..');
var MANIFEST_PATH = path.join(V3_DIR, 'rev', 'levha72_manifest.json');
var FILES = [
  path.join(V3_DIR, 'data', 'q_demo.js'),
  path.join(V3_DIR, 'data', 'q_demo2.js')
];

var manifest = JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf8'));
var byId = {};
manifest.questions.forEach(function (q) {
  byId[q.id] = { plate_id: q.plate_id, era_walk: Boolean(q.era_walk) };
});

// Confirm special renames from the plan match the manifest
var renames = { ist_ilce_01: 'bogaz', ankara_ilce_01: 'ankara', turk_universitesi_01: 'kampus' };
Object.keys(renames).forEach(function (qid) {
  if (!byId[qid] || byId[qid].plate_id !== renames[qid]) {
    throw new Error('Manifest mismatch for ' + qid + ': expected ' + renames[qid]);
  }
});

var updatedCount = 0;
var eraWalkCount = 0;

FILES.forEach(function (filePath) {
  var raw = fs.readFileSync(filePath, 'utf8');
  var eol = raw.indexOf('\r\n') >= 0 ? '\r\n' : '\n';
  var lines = raw.split(/\r?\n/);
  var outLines = lines.map(function (line) {
    var m = /^(\s*r\.PUSULLA_QUESTIONS\.push\()(\{.+\})(\);\s*)$/.exec(line);
    if (!m) return line;
    var obj = JSON.parse(m[2]);
    var info = byId[obj.id];
    if (!info) throw new Error('Question not found in manifest: ' + obj.id);

    var rebuilt = {};
    var keys = Object.keys(obj);
    var placedScene = false;
    keys.forEach(function (k) {
      if (k === 'scene' || k === 'era_walk') return;
      rebuilt[k] = obj[k];
      if (k === 'pool') {
        rebuilt.scene = info.plate_id;
        if (info.era_walk) {
          rebuilt.era_walk = true;
          eraWalkCount++;
        }
        placedScene = true;
      }
    });
    if (!placedScene) {
      rebuilt.scene = info.plate_id;
      if (info.era_walk) {
        rebuilt.era_walk = true;
        eraWalkCount++;
      }
    }
    updatedCount++;
    return m[1] + JSON.stringify(rebuilt) + m[3];
  });
  fs.writeFileSync(filePath, outLines.join(eol), 'utf8');
});

console.log('Updated', updatedCount, 'questions across q_demo.js and q_demo2.js (era_walk: true on', eraWalkCount, 'questions).');
