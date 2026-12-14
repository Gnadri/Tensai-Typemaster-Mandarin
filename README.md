# Tensai Typemaster Mandarin ver.

An offline Mandarin typing trainer for Chrome, Edge and Firefox. It installs separately from Tensai Typemaster Light and has its own saved progress.

## Firefox

Download [the unsigned Firefox XPI](Mandarin-Firefox-unsigned.xpi) using **Download raw file**. For a temporary installation, open `about:debugging#/runtime/this-firefox`, click **Load Temporary Add-on** and select the XPI. Firefox removes it on restart.

For permanent installation in standard Firefox, **Install Add-on From File** requires a [Mozilla-signed XPI](https://extensionworkshop.com/documentation/publish/signing-and-distribution-overview/). The unsigned build can be submitted for unlisted signing.

To rebuild the XPI, run `npm run build` and then `npm run package:firefox` with Python 3 installed.

## Chrome and Edge

1. Open `chrome://extensions` or `edge://extensions` in version 120 or later.
2. Enable **Developer mode** and click **Load unpacked**.
3. Select the **dist** folder in this project. If you received **Tensai Typemaster Mandarin ver.zip**, extract it and select the folder containing `manifest.json`.
4. Open the toolbar popup for a timed drill, or click **Full App** for all practice modes. The popup uses your Focus words when available and otherwise draws from HSK 1.

## Practice

- **Pinyin** has Initials, Finals and Tones. Type the displayed initial or final. In Tones, type the syllable with its tone number. For example, type `ma3` for mǎ and `ma5` for neutral ma.
- **HSK** lists the levels in order. The arrow next to each level opens its 100-word practice sets. The glossary follows syllabus order. Games shuffle the selected set.
- Under **HSK Mode**, select **Pinyin** or **English Translation**. For 你好, enter `nǐ hǎo` or `nihao` in Pinyin, or `hello` in English Translation. Pinyin vocabulary answers ignore tone marks, spaces, apostrophes and capitalization. Enter ü with `ü`, `v` or `u:`. The Tones drill checks tone numbers separately. When a word has several meanings, any listed English meaning works. Many verbs also accept the form without “to”.
- In **Endless** or **TypeMaster**, choose **English Hint (Pinyin Input)** and enable **Show hints** for English clues while typing pinyin.
- **Custom** has 265 cards in five themed sets and four scenes under C5. Select the C5 arrow to choose a set.
- **Tense** practices Mandarin verb phrases using 30 verbs, six forms and positive or negative polarity. For the completed form of 吃, type `chile` for 吃了 or `ate` in English. Tense uses the TypeMaster queue, Rapidfire and Burst, and records results separately.
- **Glossary** searches all HSK and Custom sets by hanzi, pinyin or English. Click a prompt to toggle Focus or hold it for Bottleneck. The information button opens the MDBG Chinese dictionary, an optional online lookup.
- **Settings → Language** switches between Mandarin practice and English copy practice. Keep Mandarin selected to translate Chinese prompts into English using the reading menu.

Quiz, Endless, TypeMaster, Multiple Choice, timers, scoring, pause and resume, leaderboards, analysis, notes, Focus clipboard tools and Save Manager are included. Use this edition's own exports for backups.

## Vocabulary

The [HSK syllabus](https://www.chinesetest.cn/HSK) has one shared vocabulary list for levels 7–9. Each set below contains new syllabus entries at that level.

| Level | Entries | Sets |
| --- | ---: | ---: |
| HSK 1 | 300 | 3 |
| HSK 2 | 200 | 2 |
| HSK 3 | 500 | 5 |
| HSK 4 | 1,000 | 10 |
| HSK 5 | 1,600 | 16 |
| HSK 6 | 1,800 | 18 |
| HSK 7–9 | 5,600 | 56 |
| **Total** | **11,000** | **110** |

HSK 3.0 word data comes from [hsk3-vocabulary by Yujay](https://hanzidrill.com/open-data), version 2026.11.7, under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The word list is based on the November 2025 examination syllabus. This edition selects simplified characters, pinyin, English meanings and levels, cleans glosses, groups the words for practice and adds answer aliases. The packaged extension includes [vocabulary credits](assets/Vocabulary%20credits.txt).

## Development

Use Node.js 20 or later. Run `npm ci` in a standalone checkout. The build can also reuse the tools installed in a sibling TensaiTypemaster project.

- `npm run build` rebuilds the unpacked extension.
- `npm test` checks the vocabulary, answer rules, verb drills, controls, saves, timers and leaderboards.
- `npm run package` produces the installable ZIP on Windows. Double-click **Build Mandarin.cmd** to build and package in one step.
- `node scripts/smoke.cjs` runs browser tests with Chrome and Playwright. Install Playwright separately or point `TENSAI_PLAYWRIGHT_PATH` at its module directory. Set `TENSAI_CHROME_PATH` to override the Chrome executable.

The local word list is checked in. To regenerate it, run `python scripts/import_hsk.py` with Python 3. The importer downloads a pinned CSV and verifies its hash, entry numbers and level counts. Normal builds and practice use the bundled data.
