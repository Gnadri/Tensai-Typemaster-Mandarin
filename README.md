# Tensai Typemaster Light

A separate, offline Chrome/Edge extension with the original text, translations,
game modes and CSS. Quiz, Endless, TypeMaster, Choice, Focus, Bottleneck, timers,
scoring, leaderboards, analysis, clipboard tools, Save Manager and import/export
retain the original implementation.

In **Endless** or **TypeMaster**, choose a JLPT set and select
**English Hint (On/Kun Input)** from **JLPT Mode**. With **Show hints** on,
the English meaning appears above the answer field. Type any listed on’yomi
or kun’yomi reading in romaji to advance.

In **Glossary**, type a word, reading, or meaning to search across all JLPT
and Custom sets, even from Focus or Bottleneck. **Clear** returns to the
selected category.

The **Tense** tab uses TypeMaster's five-card queue, Rapidfire/Burst variants,
timer, hints, and pause/resume controls to practise conjugations of 30 common
beginner (N5-focused) verbs. Each card shows the dictionary form and the requested
form/style—for example, 行く → Past, Plain → 行った / itta. Choose one verb or all
verbs, one form or mixed forms, and plain, polite, or both styles.
**N5 basics** covers non-past, negative, past, and past negative. Broader practice
also includes te-form, progressive/state, desire, potential, volitional,
conditionals, commands/requests, passive, causative, and causative-passive forms;
these broader grammar forms extend beyond N5. **Japanese** answers accept kanji
or hiragana and support IME composition; **Romaji** accepts standard spellings
and long-vowel macrons. Unsupported combinations are disabled.
Select **Tense** in Leaderboard or Analysis to view its records. Match the practice
filters to compare like-for-like scores. Tense records remain separate from
regular TypeMaster records. References: [Irodori conjugation guidance](https://www.irodori.jpf.go.jp/assets/data/Grammar_all.pdf),
[Tae Kim: desire/volition](https://guidetojapanese.org/learn/complete/desire_volition),
and [causative/passive](https://guidetojapanese.org/learn/complete/causative_passive).

Custom quizzes are available under **Custom → C5**: **C5-1 Shapes**,
**C5-2 Smalltalk**, **C5-3 Temporal**, **C5-4 Time**, and **C5-5 Modifiers**, each with 30 entries. Use the arrow beside C5 to choose a
concept. Reading modes, glossary, Focus, and all game types work with these sets.

The same menu includes four levels from [Words by Level](assets/Words%20by%20Level.txt).
All 115 entries are included. The prologue and powers stay with their scenes.

| Level | Scene | Entries |
| --- | --- | ---: |
| C5-L1 | Bedroom | 36 |
| C5-L2 | Kitchen | 25 |
| C5-L3 | Living Room | 25 |
| C5-L4 | Tree | 29 |

The default mode accepts the romaji from the file. Search the glossary by
Japanese spelling, kana reading, romaji, or English meaning.

Temporal covers relative location, distance, directions, and spatial areas with
kanji and phrases such as ここ, そこ, あそこ, どこ, この辺, 近い, and 遠い.
Time covers parts of the day, relative dates, weeks/months/years, and timing words,
including 今日, 昨日, 明日, 今朝, 来週, 今年, いつ, まだ, and すぐ.
Modifiers covers hiragana connectors and clause expressions such as なら, から,
だから, ので, けど, のに, たら, ながら, and だけ. Short glossary notes explain
context-sensitive forms, including しか with a negative predicate. Grammar
references: [Japan Foundation Irodori](https://www.irodori.jpf.go.jp/assets/data/Grammar_all.pdf)
and [NINJAL connector explanations](https://kotoba.ninjal.ac.jp/qa/yokuaru/qa-63/).
Choose **English Translate** to type English meanings, or **Japanese Input** to
type complete Japanese words and phrases, including with a Japanese IME.
Hiragana-only Custom prompts (such as そこ and どこ) accept only their English
meanings in every mode except Japanese Input. This also applies in Focus and
the other game types; kanji and mixed-script prompts retain their reading rules.
Unsupported reading modes are greyed out with a reason. Joyo/onyomi/kunyomi-only
modes are unavailable for sets containing whole-word or kana phrases. Stop an
active or paused round before changing reading mode.
The vocabulary glossary includes English meanings, and English vocabulary prompts
remain clickable to add them to Focus.
C4–C1 are shown as empty levels, matching the regular app.

## Install

1. Use Chrome or Edge version 120 or later and open `chrome://extensions` or `edge://extensions`.
2. Enable Developer mode, choose **Load unpacked**, and select this app's **dist** folder.

The toolbar popup includes the mini trainer and the Full App button.
`Tensai Typemaster Light.zip` contains only the installable app; extract it and
load the extracted folder. No Node.js, dependency installation or network access
is needed to use the packaged extension.

Light has its own extension identity and saved progress, so it can coexist with
the original app. Use the original Save Manager/leaderboard export and Light's
import to transfer existing progress. Installing Light does not migrate it automatically.

## What was reduced

- No bundled media, native mobile runtime, unused analyzers or unused data files.
- A 1.4 KB SVG logo, with small PNG copies for Chrome's extension icons.
- Browser SVG elements replace React Native SVG, preserving working charts and controls.
- A small browser storage adapter replaces the native storage package while preserving
  its key/value format and the original durable database and recovery logic.
- Only three runtime packages: React, React DOM and React Native Web. React Native Web
  retains the existing styling and interaction behavior.
- No copied node_modules, repository history, caches, mobile project or source maps.

## Rebuild and verify

Requires Node.js 20+. Run `npm run build`, `npm test`, then `npm run package`, or
double-click `Build Light.cmd` to build and package on Windows.

When beside the original `TensaiTypemaster` source, these commands reuse its
installed build tools without copying dependencies. For a standalone development
copy, run `npm ci` first. Development dependencies are never included in the ZIP.

The original shared styles and HTML CSS are retained. All vocabulary and translations
are local; there are no remote fonts, images, CDNs or runtime downloads.

For the optional headless integration check, install Playwright separately, set
`TENSAI_PLAYWRIGHT_PATH` to that installed `playwright` module directory, and run
`node scripts/smoke.cjs`. It uses installed Chrome in headless mode and checks
start/pause/resume/stop for all game types, both TypeMaster variants, glossary,
leaderboard, analysis, language persistence, Save Manager and popup loading.
It also checks Custom concepts, reading modes, glossary, Focus, and game controls.
Tense checks include both queue variants, correct-form matching, Japanese IME,
saved records, analysis separation, and timer expiry.
Set `TENSAI_CHROME_PATH` if Chrome is not installed in its standard location.
