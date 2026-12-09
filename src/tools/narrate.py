# /// script
# requires-python = ">=3.10"
# dependencies = ["nvidia-riva-client>=2.17", "lameenc>=1.7"]
# ///
"""
Narrate the insights articles with NVIDIA Magpie TTS.

For each insights/<slug>.html this writes:
  audio/insights/<slug>.mp3    the whole article, one voice, 64 kbps mono
  audio/insights/<slug>.json   when each block starts, so the page can
                               highlight the paragraph being read

A block is a heading, paragraph or list item inside .post-narrated, in page
order, skipping any nested inside another block. listen-audio.js selects the
same blocks in the same order; the two must agree, so change both together.

An article is only voiced again when its text or the voice changes: the JSON
keeps a hash of both. Runs in GitHub Actions with the project key (see
.github/workflows/narrate.yml); locally it uses the same key lookup as
check_magpie.py.

    uv run src/tools/narrate.py              # every article that changed
    uv run src/tools/narrate.py --only rag-vs-fine-tuning
"""

import argparse
import hashlib
import json
import re
import sys
from html.parser import HTMLParser
from pathlib import Path

import grpc
import lameenc

sys.path.insert(0, str(Path(__file__).parent))
from check_magpie import HINTS, MAGPIE_MULTILINGUAL, connect, load_key

ROOT = Path(__file__).resolve().parents[2]
PAGES = ROOT / "insights"
OUT = ROOT / "audio" / "insights"
RATE = 44100
GAP_S = 0.45            # pause between blocks
HEADING_GAP_S = 0.8     # a longer pause before a heading
MAX_CHARS = 600         # Magpie takes short inputs; long blocks are split by sentence
VOICE = None            # the model's default voice; set a name to change it
BLOCK_TAGS = {"h2", "h3", "p", "li"}


class Blocks(HTMLParser):
    """Text of each top-level h2/h3/p/li inside the .post-narrated element."""

    def __init__(self) -> None:
        super().__init__(convert_charrefs=True)
        self.depth = 0          # element depth inside .post-narrated; 0 = outside
        self.block = None       # (tag, depth) of the block being read
        self.text: list[str] = []
        self.blocks: list[tuple[str, str]] = []

    def handle_starttag(self, tag, attrs):
        if self.depth == 0:
            if "post-narrated" in (dict(attrs).get("class") or "").split():
                self.depth = 1
            return
        if tag in {"br", "img", "hr", "input", "meta", "link", "source", "wbr"}:
            return
        self.depth += 1
        if self.block is None and tag in BLOCK_TAGS:
            self.block, self.text = (tag, self.depth), []

    def handle_endtag(self, tag):
        if self.depth == 0 or tag in {"br", "img", "hr", "input", "meta", "link", "source", "wbr"}:
            return
        if self.block and self.block[1] == self.depth:
            words = " ".join("".join(self.text).split())
            if words:
                self.blocks.append((self.block[0], words))
            self.block = None
        self.depth -= 1

    def handle_data(self, data):
        if self.block:
            self.text.append(data)


def blocks_of(html: str) -> list[tuple[str, str]]:
    parser = Blocks()
    parser.feed(html)
    return parser.blocks


def chunks(text: str) -> list[str]:
    """Split a long block at sentence ends so each request stays short."""
    if len(text) <= MAX_CHARS:
        return [text]
    out, cur = [], ""
    for sentence in re.split(r"(?<=[.!?])\s+", text):
        if cur and len(cur) + len(sentence) + 1 > MAX_CHARS:
            out.append(cur)
            cur = sentence
        else:
            cur = f"{cur} {sentence}".strip()
    return out + ([cur] if cur else [])


def silence(seconds: float) -> bytes:
    return b"\x00\x00" * int(RATE * seconds)


def narrate(tts, slug: str, blocks: list[tuple[str, str]], digest: str) -> float:
    pcm, starts = bytearray(), []
    for i, (tag, text) in enumerate(blocks):
        if i:
            pcm += silence(HEADING_GAP_S if tag in {"h2", "h3"} else GAP_S)
        starts.append(round(len(pcm) / 2 / RATE, 2))
        for part in chunks(text):
            pcm += tts.synthesize(part, voice_name=VOICE, language_code="en-US", sample_rate_hz=RATE).audio
    encoder = lameenc.Encoder()
    encoder.set_bit_rate(64)
    encoder.set_in_sample_rate(RATE)
    encoder.set_channels(1)
    encoder.set_quality(2)
    mp3 = encoder.encode(bytes(pcm)) + encoder.flush()
    duration = round(len(pcm) / 2 / RATE, 2)
    OUT.mkdir(parents=True, exist_ok=True)
    (OUT / f"{slug}.mp3").write_bytes(mp3)
    meta = {"hash": digest, "voice": VOICE or "Magpie-Multilingual default",
            "duration": duration, "starts": starts}
    (OUT / f"{slug}.json").write_text(json.dumps(meta, indent=1) + "\n")
    return duration


def main() -> int:
    parser = argparse.ArgumentParser(description="Narrate the insights articles with Magpie TTS.")
    parser.add_argument("--only", help="one article slug")
    parser.add_argument("--force", action="store_true", help="voice again even if unchanged")
    args = parser.parse_args()

    pages = sorted(p for p in PAGES.glob("*.html") if p.stem != "index")
    if args.only:
        pages = [p for p in pages if p.stem == args.only]
        if not pages:
            print(f"No insights page called {args.only}.", file=sys.stderr)
            return 2

    tts = None
    for page in pages:
        blocks = blocks_of(page.read_text())
        if not blocks:
            print(f"skip  {page.stem}: no .post-narrated blocks")
            continue
        digest = hashlib.sha256(json.dumps([blocks, VOICE]).encode()).hexdigest()[:16]
        meta_file = OUT / f"{page.stem}.json"
        if not args.force and meta_file.exists() and json.loads(meta_file.read_text()).get("hash") == digest:
            print(f"same  {page.stem}")
            continue
        if tts is None:
            key = load_key()
            if not key:
                print("No NVIDIA key.", file=sys.stderr)
                return 2
            tts = connect(MAGPIE_MULTILINGUAL, key)
        try:
            seconds = narrate(tts, page.stem, blocks, digest)
        except grpc.RpcError as err:
            print(f"FAILED {page.stem}: {err.code().name}. {HINTS.get(err.code(), err.details())}", file=sys.stderr)
            return 1
        print(f"voiced {page.stem}: {len(blocks)} blocks, {seconds / 60:.1f} min")
    return 0


if __name__ == "__main__":
    sys.exit(main())
