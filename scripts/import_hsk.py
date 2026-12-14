"""Rebuild the offline word list with Python 3 using Yujay's CC BY 4.0 CSV."""
import csv
import hashlib
import io
import re
from pathlib import Path
from urllib.request import urlopen

SOURCE = "https://raw.githubusercontent.com/itsyujay/hsk3-vocabulary/cdc6b4f0d27d2c490895e25e1ed2f0320985623f/dist/hsk3_words.csv"
SHA256 = "3ea9728cee8fbf14b6b103e3422da9f9da6b23737bc6d5f724f4a626f4e513fd"
OUTPUT = Path(__file__).resolve().parents[1] / "mobile/src/data/hsk.txt"
COUNTS = {"1": 300, "2": 200, "3": 500, "4": 1000, "5": 1600, "6": 1800, "7-9": 5600}

CORRECTIONS = {
    "公寓": "apartment; flat; apartment block",
    "密切": "close; closely; intimate",
    "目光": "gaze; look; sight; vision",
    "把": "handle; measure word for objects with handles; disposal marker",
    "被": "passive marker; quilt",
    "员": "personnel suffix; member",
    "子": "noun suffix",
    "者": "a person who; person suffix",
}


def convert(data):
    if hashlib.sha256(data).hexdigest() != SHA256:
        raise ValueError("Unexpected vocabulary revision")
    rows = list(csv.DictReader(io.StringIO(data.decode("utf-8-sig"))))
    expected = [level for level, size in COUNTS.items() for _ in range(size)]
    if [row["level"] for row in rows] != expected:
        raise ValueError("Incorrect HSK sequence")
    lines = []
    for number, row in enumerate(rows, 1):
        fields = [row[key].strip() for key in ("level", "hanzi", "pinyin", "en")]
        if int(row["no"]) != number or not all(fields) or any(c in "".join(fields) for c in "\r\n\t"):
            raise ValueError(f"Invalid entry {number}")
        # Strip repeated headwords and source annotations from the English field.
        word = fields[1]
        english = CORRECTIONS.get(word, fields[3])
        if word == "面" and fields[0] == "2":
            english = "suffix forming location words; side; surface"
        english = re.sub(r" \(" + re.escape(word) + r"\d?(?:, [^)]*)?\)", "", english)
        fields[3] = "; ".join(dict.fromkeys(part.strip() for part in english.split(";")))
        lines.append("\t".join(fields))
    OUTPUT.write_bytes(("\n".join(lines) + "\n").encode("utf-8"))


if __name__ == "__main__":
    with urlopen(SOURCE, timeout=60) as response:
        convert(response.read())
