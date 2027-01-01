/* PUSULLA v3 — English interface text. Keys must match tr.js one to one (checked by tools/i18n_test.js). */
(function (root) {
  'use strict';
  var d = {
    // tiers
    'tier.tam': 'BULLSEYE', 'tier.cokyakin': 'VERY CLOSE', 'tier.yakin': 'CLOSE', 'tier.uzak': 'FAR', 'tier.zayif': 'WEAK', 'tier.pas': 'PASS', 'tier.sure': 'TIME UP',
    // modes
    'mode.yaygin.name': 'COMMON', 'mode.nadir.name': 'RARE', 'mode.eski.name': 'OLDEST', 'mode.yeni.name': 'NEWEST', 'mode.klasik.name': 'CLASSIC',
    'mode.gundem.name': 'TRENDING', 'mode.antika.name': 'ANTIQUE', 'mode.kesif.name': 'DISCOVERY', 'mode.rota.name': 'PLAY',
    'mode.yaygin.hint': 'Name the most popular answer.',
    'mode.nadir.hint': 'Name the least popular answer that is still valid.',
    'mode.eski.hint': 'Name the answer with the earliest date.',
    'mode.yeni.hint': 'Name the answer with the latest date.',
    'mode.klasik.hint': 'Name an answer that is both old and popular.',
    'mode.gundem.hint': 'Name an answer that is both new and popular.',
    'mode.antika.hint': 'Name an answer that is both old and rare.',
    'mode.kesif.hint': 'Name an answer that is both new and rare.',
    'mode.rota.hint': '3 questions from each of the 8 compass directions: 24 questions.',
    'mode.yaygin.desc': 'Type the answer that most people look up. The higher it ranks in popularity, the more you score.',
    'mode.nadir.desc': 'Find a valid answer that few people look up. The lower it ranks in popularity, the more you score.',
    'mode.eski.desc': 'Type the oldest one in the set. The closer your year is to the target, the more you score.',
    'mode.yeni.desc': 'Type the newest one in the set. The data stops at a fixed date; you can report anything newer.',
    'mode.gundem.desc': 'Type one that is both new and popular. Your score combines the two: the closer you are on both, the higher it is.',
    'mode.kesif.desc': 'Type one that is both new and rare. Your score combines the two: the closer you are on both, the higher it is.',
    'mode.antika.desc': 'Type one that is both old and rare. Your score combines the two: the closer you are on both, the higher it is.',
    'mode.klasik.desc': 'Type one that is both old and popular. Your score combines the two: the closer you are on both, the higher it is.',
    'mode.rota.desc': 'The same day for everyone: 3 questions from each of the 8 directions, clockwise, 24 in total. If you leave, you continue where you stopped.',
    // directions
    'dir.yaygin': 'NORTH', 'dir.gundem': 'NORTHEAST', 'dir.yeni': 'EAST', 'dir.kesif': 'SOUTHEAST', 'dir.nadir': 'SOUTH', 'dir.antika': 'SOUTHWEST', 'dir.eski': 'WEST', 'dir.klasik': 'NORTHWEST',
    'rose.aria': 'Compass: choose a mode', 'rose.mode': '{name} mode', 'rose.play': 'Play: daily game', 'rose.done': 'DONE',
    'spin.turns': 'turns', 'spin.record': 'RECORD!', 'spin.best': 'record {n}', 'spin.rpm': '{n} rpm',
    // eras
    'era.antik': 'Ancient Era', 'era.ortacag': 'Middle Ages', 'era.erken_modern': 'Early Modern', 'era.sanayi': 'Industrial Age', 'era.yy20_basi': 'Early 20th Century',
    'era.elektronik': 'Electronic Age', 'era.dijital': 'Digital Age', 'era.akilli': 'Smart Age', 'era.simdi': 'Now',
    'scene.bogaz': 'BOSPHORUS', 'scene.gobeklitepe': 'GOBEKLI TEPE', 'scene.ur_ziggurat': 'SUMERIAN UR', 'scene.misir': 'ANCIENT EGYPT', 'scene.hattusa': 'HITTITE HATTUSA',
    'scene.truva': 'TROY', 'scene.babil': 'BABYLON', 'scene.atina': 'ATHENS ACROPOLIS', 'scene.antik': 'HELLENISTIC AGE', 'scene.cin_seddi': 'GREAT WALL OF CHINA', 'scene.roma': 'ROME COLOSSEUM',
    'scene.maya': 'MAYAN TIKAL', 'scene.ayasofya': 'BYZANTINE HAGIA SOPHIA', 'scene.bagdat': 'ABBASID BAGHDAD', 'scene.viking': 'VIKING FJORD', 'scene.hacli': 'THE CRUSADES',
    'scene.selcuklu': 'SELJUK ERA', 'scene.mogol': 'MONGOL STEPPE', 'scene.bursa': 'EARLY OTTOMANS', 'scene.yasak_sehir': 'MING FORBIDDEN CITY', 'scene.fetih': 'CONSTANTINOPLE 1453',
    'scene.ronesans': 'RENAISSANCE FLORENCE', 'scene.suleymaniye': 'CLASSICAL OTTOMANS', 'scene.kesif': 'AGE OF DISCOVERY', 'scene.tac_mahal': 'MUGHAL TAJ MAHAL',
    'scene.lale_devri': 'TULIP ERA', 'scene.abd_bagimsizlik': 'AMERICAN INDEPENDENCE', 'scene.fransiz_devrimi': 'FRENCH REVOLUTION', 'scene.sanayi': 'INDUSTRIAL REVOLUTION',
    'scene.tanzimat': 'OTTOMAN REFORM ERA', 'scene.londra': 'VICTORIAN LONDON', 'scene.eyfel': 'BELLE EPOQUE PARIS', 'scene.canakkale': 'GALLIPOLI 1915',
    'scene.cumhuriyet': 'EARLY TURKISH REPUBLIC', 'scene.ikinci_dunya': 'WORLD WAR II', 'scene.bm_newyork': 'POSTWAR NEW YORK', 'scene.uzay': 'SPACE AGE',
    'scene.ay_inisi': 'MOON LANDING', 'scene.tokyo_80': '1980S TOKYO', 'scene.berlin_duvari': 'BERLIN WALL', 'scene.dijital': 'DIGITAL AGE', 'scene.silikon': 'WEB 2.0',
    'scene.kus_yuvasi': 'BEIJING 2008', 'scene.dubai': 'DUBAI', 'scene.yeni_istanbul': 'NEW ISTANBUL', 'scene.mars': 'MARS AGE', 'scene.metropol': 'SMART AGE',
    'scene.stadyum': 'EUROPEAN STADIUM', 'scene.milli_park': 'NATIONAL PARK', 'scene.karadeniz': 'BLACK SEA HIGHLANDS',
    // shared
    'year.bc': '{n} BC', 'btn.menu': 'MENU', 'key.menu': 'menu', 'key.selected': 'selected button',
    'lang.aria': 'Switch to Turkish', 'streak.days': 'Day streak: {n}', 'best': 'Best {n}', 'total': 'Total',
    // menu
    'menu.center': 'Centre · daily', 'menu.diagonal': ' · diagonal', 'menu.play': 'Play', 'menu.today': 'Today', 'menu.streak': 'Streak', 'menu.daysUnit': 'd',
    'menu.seeResult': 'See result', 'menu.continue': 'Continue',
    'menu.todayGame': 'Today’s game', 'menu.doneNext': 'Daily game complete. Next game in {t}', 'menu.howto': 'How to play', 'menu.stats': 'Statistics', 'menu.about': 'About',
    'menu.sound': 'Sound', 'menu.soundTitle': 'Sound on/off (M)', 'menu.pick': 'Choose a direction', 'menu.start': 'Start', 'sound.on': 'Sound: on', 'sound.off': 'Sound: off',
    // countdown
    'cd.h': 'h', 'cd.m': 'min', 'cd.s': 'sec', 'cd.hours': '{n} h ', 'cd.minutes': '{n} min', 'cd.toNew': 'Next game in {t}',
    // question screen
    'q.daily': 'DAILY', 'q.pip': 'Question {n}', 'q.now': ' (now)', 'q.here': 'BOSPHORUS · NOW', 'q.closed': 'Complete list', 'q.open': 'Open list',
    'q.exit': 'Go back to the menu? Your progress is saved.', 'q.toMenu': 'GO TO MENU', 'q.goOn': 'KEEP PLAYING',
    'q.key.toMenu': 'go to menu', 'q.key.goOn': 'keep playing', 'q.key.yes': 'yes', 'q.key.fix': 'no, edit it', 'q.key.modeResult': 'mode result', 'q.key.endRound': 'finish round', 'q.key.next': 'next question',
    'q.progress': 'Round progress', 'q.score': 'SCORE', 'q.timeLeft': 'Time left', 'q.sec': 's', 'q.info': 'About this question', 'q.answer': 'Your answer', 'q.placeholder': 'Type your answer…',
    'q.send': 'Send', 'q.sendTitle': 'Send (Enter)', 'q.pass': 'PASS',
    'q.invalid': 'Invalid answer.', 'q.noneClosed': 'is not in this list. Check the spelling.', 'q.none': 'is not in my list{asof}. Try another one or report it.', 'q.noneAsof': ' (data: {d})',
    'q.newer': 'may be newer than my data. Report it and it can be added.', 'q.report': 'REPORT', 'q.typed': 'You typed “{s}”', 'q.didYouMean': 'Did you mean: ',
    'q.yes': 'YES', 'q.no': 'NO', 'q.reported': 'Reported', 'q.reportedN': ' · {n} in total',
    // result
    'r.passed': 'PASSED', 'r.pts': ' points', 'r.youPassed': 'You passed', 'r.timeUp': 'Time is up', 'r.noAnswer': 'No answer for this question', 'r.examples': '. Example answers are below.',
    'r.countedAs': ' was accepted.', 'r.target': 'Target answer: ', 'r.modeResult': 'Mode result', 'r.endRound': 'Finish round', 'r.next': 'Next',
    'r.modeResultUp': 'MODE RESULT', 'r.endRoundUp': 'FINISH ROUND', 'r.nextUp': 'NEXT',
    't.head': 'One example from each tier', 't.aria': 'Example answers by tier', 't.empty': 'no answer in this tier', 't.timeline': 'Timeline: {list}',
    // charts
    'c.you': 'Your answer', 'c.youLower': 'your answer', 'c.youShort': 'You', 'c.target': 'Target', 'c.targetLower': 'target', 'c.approx': 'approximate', 'c.shareWord': ' share',
    'c.noShare': 'no popularity data', 'c.source': 'Source: {s}', 'c.noYears': 'No year data to show for this question.', 'c.noShares': 'No popularity data to show for this question.', 'c.noBoth': 'No data with both year and popularity for this question.',
    'c.newer': 'newer →', 'c.older': '← older', 'c.time': 'Timeline', 'c.shown': '{n} shown', 'c.noYearN': '{n} without a year', 'c.rank': 'Popularity ranking', 'c.rankRare': 'Popularity ranking · the least popular wins',
    'c.axOld': '← old', 'c.axNew': 'new →', 'c.axCommon': '↑ common', 'c.axRare': 'rare ↓', 'c.map': 'Two-way map',
    'src.wikidata': 'Wikidata', 'src.wikipedia': 'Wikipedia: {s}', 'src.manual': 'compiled by hand', 'src.stub': 'test data',
    'yk.kurulus': 'founded', 'yk.ilk-genel-surum': 'first public release', 'yk.vizyon': 'released', 'yk.ilk-yayin': 'first published', 'yk.piyasa-cikisi': 'launched', 'yk.kesif': 'discovered', 'yk.firlatma': 'launched into space',
    'yk.tahta-cikis': 'took the throne', 'yk.goreve-baslama': 'took office', 'yk.ilk-ev-sahipligi': 'first hosted', 'yk.ilk-sampiyonluk': 'first title', 'yk.icat-yaklasik': 'invented (approx.)',
    'yk.ilk-duzenleme': "first held", 'yk.dogum': "born", 'yk.olay': "event", 'yk.yapim': "made", 'yk.bm-uyelik': "joined the UN", 'yk.ab-uyelik': "joined the EU", 'yk.bagimsizlik': "independence", 'yk.olimpiyat-ilk': "first at the Olympics", 'yk.acilis': "opened", 'yk.nobel': "award", 'yk.ilk-gorunus': "first appearance", 'yk.ilk-ucus': "first flight",
    // summaries
    's.roundOver': 'ROUND OVER', 's.modeRoundOver': '{mode} · round over', 's.roundTable': 'Round summary', 's.timeUp': 'time up', 's.passed': 'passed',
    's.modeN': 'Mode {i} / {n}', 's.modeTable': 'Mode result', 's.dayScore': 'Day score', 's.nextMode': 'NEXT MODE', 's.day': 'Daily result', 's.dayGame': 'Daily game', 's.streak': ' · day streak: {n}',
    's.ofPts': '/ {n} points', 's.newGame': 'Next game', 's.midnight': 'New questions every night at 00:00.', 's.share': 'SHARE', 's.dayDone': 'DAILY GAME COMPLETE', 's.header': 'SUMMARY',
    'st.header': 'STATISTICS', 'st.title': 'Statistics', 'st.played': 'Days played', 'st.streak': 'Streak', 'st.longest': 'Longest streak', 'st.best': 'Best day', 'st.modeAvg': 'Mode average (per question, /100)',
    'st.tiers': 'Tiers', 'st.empty': 'Mode averages and tiers appear here as you play.', 'st.reports': 'MY REPORTS',
    // share image
    'sh.points': 'points', 'sh.streak': '  ·  day streak: {n}', 'sh.playToo': 'Play too: {site}', 'sh.preparing': 'Preparing the image…', 'sh.aria': 'Share image', 'sh.title': 'Share your result',
    'sh.sub': 'Your score and your 24 squares. Your answers are not shown.', 'sh.file': 'day', 'sh.imgAria': 'Pusulla daily result: {s} / {n} points', 'sh.fileLocked': 'To save the image, open the game from a web address (the browser does not allow it from a file).',
    'sh.close': 'CLOSE', 'sh.download': 'DOWNLOAD', 'sh.failed': 'Could not open sharing.', 'sh.downloaded': 'Downloaded: {f}', 'sh.shared': 'Shared.', 'sh.tip': 'Download the image and add it to your Instagram story.',
    // engine
    'g.timeUp': '(time up)', 'g.passed': '(passed)', 'g.type': 'Type something.', 'g.rejected': 'Suggestion rejected. Type your answer again.', 'g.sibling': '“{raw}” belongs to {other}, not {subject}.',
    'm.generic': 'Type a specific name.', 'm.invalid': 'This answer is not valid for this question.', 'e.noYear': 'Valid, but without a year', 'e.noRow': 'Row not found in the pool',
    // dialogs
    'o.close': 'Close', 'o.help': 'How to play', 'o.lead1': 'Every question has the same form: ', 'o.lead2': 'Name a ___.', 'o.lead3': ' Type an answer you know. The direction you choose on the compass decides your score.',
    'o.play': 'Play', 'o.playText': '3 questions from each of the 8 directions, clockwise, 24 in total. The daily game is the same for everyone and counts for your streak; if you leave, you continue where you stopped. New questions come every night at 00:00. Tap a direction to see what that mode asks for.',
    'o.time': 'Time and answers', 'o.timeText': '30 seconds for each question. PASS appears after a few seconds. If you misspell a name, the game may ask “Did you mean?”. If an answer is missing from the list, mark it with REPORT.',
    'o.points': 'Score (per question)', 'o.pointsText': 'The daily game has a maximum of 2400 points (8 modes x 3 questions). The points of each tier are fixed in every mode: 100, 70, 50, 30, 10. Popularity is measured by English Wikipedia page views; it shows interest, not what other players answered.',
    'o.keys': 'Keyboard', 'o.kDir': 'direction (two arrows together: diagonal)', 'o.kDir2': 'direction', 'o.kOr': 'or ', 'o.kPlay': 'play (daily game)', 'o.kStart': 'start / send', 'o.gotIt': 'Got it',
    'o.about': 'About', 'o.aboutLead': ': a daily trivia game with a compass. Do you want the answer everyone knows, or the one nobody knows? Choose a direction and name one.', 'o.data': 'Data and credits',
    'o.attr': 'Answers are compiled from Wikidata (CC0), Wikipedia (CC BY-SA 4.0) and GeoNames (CC BY 4.0). Popularity is measured by English Wikipedia page views; it shows interest, not what other players answered.',
    'o.asof': 'Data date: {d}. Answers newer than this may be missing; you can mark them with REPORT.', 'o.privacy': 'Privacy',
    'o.privacyText': 'Your progress and reports are stored only on this device. The English edition sends nothing about you or your game to us.', 'o.version': 'Version {v}', 'o.reportsN': 'My reports ({n})',
    'o.policy': 'Privacy policy', 'o.landing': 'About the game', 'o.ok': 'OK', 'o.lang': 'Türkçe', 'url.privacy': 'privacy.html', 'url.landing': 'en/how-to-play/',
    'rep.title': 'My reports', 'rep.session': 'Reports in this session: {n}. No saved record was found (test mode, or browser storage is off).',
    'rep.none': 'No reports yet. When you type an answer that is not in the list, you can mark it with REPORT.', 'rep.count': 'Records: {n}. You can copy them and send them to the developer; they contain no identity data.',
    'rep.date': 'Date', 'rep.q': 'Question', 'rep.typed': 'You typed', 'rep.kind': 'Type', 'rep.k.none': 'not in the list', 'rep.k.fuzzy': 'possible wrong match', 'rep.k.wrong': 'wrong match',
    'rep.clear': 'Clear', 'rep.sure': 'Are you sure? Clear', 'rep.cleared': 'Reports cleared.', 'rep.copy': 'Copy (JSON)', 'rep.copied': 'Copied.', 'rep.copyFail': 'Could not copy; the browser did not allow it.'
  };
  root.PUSULLA = root.PUSULLA || {};
  (root.PUSULLA.strings = root.PUSULLA.strings || {}).en = d;
  if (typeof module !== 'undefined' && module.exports) module.exports = d;
})(typeof window !== 'undefined' ? window : globalThis);
