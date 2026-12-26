#!/usr/bin/env python3
"""Generate edge-tts voiceover MP3s and WordBoundary timestamps for Still Signal episodes."""

from __future__ import annotations

import argparse
import asyncio
import json
import sys
from pathlib import Path
from typing import Any

import edge_tts

TICKS_PER_SECOND = 10_000_000.0
TAIL_PADDING_SECONDS = 0.5
DEFAULT_VOICE = "en-US-AndrewNeural"
DEFAULT_RATE = "+0%"

ROOT_DIR = Path(__file__).resolve().parent.parent
AUDIO_DIR = ROOT_DIR / "public" / "audio"
EPISODES_DIR = ROOT_DIR / "episodes"


def build_narration_text(episode: dict[str, Any]) -> tuple[str, list[int] | None]:
    """Return full narration text and per-scene word counts if scene narrations exist."""
    scenes = episode.get("scenes", [])
    scene_narrations = [
        str(scene.get("narration", "")).strip() for scene in scenes
    ]

    if any(scene_narrations):
        non_empty = [text for text in scene_narrations if text]
        full_text = " ".join(non_empty)
        word_counts = [len(text.split()) for text in scene_narrations]
        return full_text, word_counts

    top_script = str(episode.get("script", "")).strip()
    return top_script, None


async def synthesize_with_boundaries(
    text: str, voice: str, rate: str, output_mp3: Path
) -> list[dict[str, Any]]:
    """Stream edge-tts audio to output_mp3 and return WordBoundary timings in seconds."""
    output_mp3.parent.mkdir(parents=True, exist_ok=True)
    communicate = edge_tts.Communicate(
        text=text,
        voice=voice,
        rate=rate,
        boundary="WordBoundary",
    )

    voice_words: list[dict[str, Any]] = []
    audio_chunks = bytearray()

    async for chunk in communicate.stream():
        chunk_type = chunk.get("type")
        if chunk_type == "audio":
            audio_chunks.extend(chunk["data"])
        elif chunk_type == "WordBoundary":
            offset_ticks = float(chunk["offset"])
            duration_ticks = float(chunk["duration"])
            start_sec = round(offset_ticks / TICKS_PER_SECOND, 3)
            end_sec = round((offset_ticks + duration_ticks) / TICKS_PER_SECOND, 3)
            voice_words.append(
                {
                    "word": chunk["text"],
                    "start": start_sec,
                    "end": end_sec,
                }
            )

    output_mp3.write_bytes(bytes(audio_chunks))
    return voice_words


def align_scenes_to_words(
    scenes: list[dict[str, Any]],
    word_counts: list[int],
    voice_words: list[dict[str, Any]],
    total_duration: float,
) -> None:
    """Update each scene's start and end timestamps by matching spoken word counts."""
    if not scenes or not voice_words:
        return

    num_words = len(voice_words)
    cursor = 0

    for idx, scene in enumerate(scenes):
        count = word_counts[idx] if idx < len(word_counts) else 0
        if idx == 0:
            scene["start"] = 0.0
        elif cursor < num_words:
            scene["start"] = voice_words[cursor]["start"]
        else:
            scene["start"] = scenes[idx - 1]["end"]

        cursor = min(cursor + count, num_words)

    for idx, scene in enumerate(scenes):
        if idx < len(scenes) - 1:
            scene["end"] = scenes[idx + 1]["start"]
        else:
            scene["end"] = total_duration


async def process_episode(
    episode_path: Path, voice: str, rate: str
) -> bool:
    """Generate audio and update timestamps for a single episode JSON file."""
    episode = json.loads(episode_path.read_text(encoding="utf-8"))
    episode_id = episode.get("id") or episode_path.stem

    full_text, word_counts = build_narration_text(episode)
    if not full_text:
        print(f"[skip] {episode_path.name}: no narration or script text found.")
        return False

    output_mp3 = AUDIO_DIR / f"{episode_id}.mp3"
    print(f"[tts] Generating {output_mp3.relative_to(ROOT_DIR)} ({voice}, {rate})...")

    voice_words = await synthesize_with_boundaries(
        text=full_text,
        voice=voice,
        rate=rate,
        output_mp3=output_mp3,
    )

    if voice_words:
        total_duration = round(voice_words[-1]["end"] + TAIL_PADDING_SECONDS, 3)
    else:
        total_duration = float(episode.get("durationInSeconds", 12))

    episode["audioFile"] = f"audio/{episode_id}.mp3"
    episode["durationInSeconds"] = total_duration
    episode["voiceWords"] = voice_words

    if word_counts is not None and episode.get("scenes"):
        align_scenes_to_words(
            scenes=episode["scenes"],
            word_counts=word_counts,
            voice_words=voice_words,
            total_duration=total_duration,
        )

    episode_path.write_text(
        json.dumps(episode, indent=2, ensure_ascii=False) + "\n",
        encoding="utf-8",
    )
    print(
        f"[done] {episode_path.name}: {len(voice_words)} words, "
        f"{total_duration}s -> {episode['audioFile']}"
    )
    return True


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(
        description="Generate edge-tts MP3s and WordBoundary timestamps for Still Signal."
    )
    parser.add_argument(
        "episode",
        nargs="?",
        help="Path to a single episode JSON file (e.g. episodes/ep01_demo.json).",
    )
    parser.add_argument(
        "--all",
        action="store_true",
        help="Process all episode JSON files in episodes/.",
    )
    parser.add_argument(
        "--voice",
        default=DEFAULT_VOICE,
        help=f"edge-tts voice name (default: {DEFAULT_VOICE}).",
    )
    parser.add_argument(
        "--rate",
        default=DEFAULT_RATE,
        help=f"edge-tts speaking rate (default: {DEFAULT_RATE}).",
    )
    return parser.parse_args()


async def main() -> int:
    args = parse_args()

    if not args.all and not args.episode:
        print("Error: provide an episode JSON path or --all.", file=sys.stderr)
        return 1

    if args.all:
        targets = sorted(EPISODES_DIR.glob("*.json"))
        if not targets:
            print(f"No episode JSON files found in {EPISODES_DIR}")
            return 0
    else:
        target = Path(args.episode)
        if not target.is_absolute():
            target = (Path.cwd() / target).resolve()
        if not target.exists():
            print(f"Error: episode file not found: {target}", file=sys.stderr)
            return 1
        targets = [target]

    for target in targets:
        await process_episode(target, voice=args.voice, rate=args.rate)

    return 0


if __name__ == "__main__":
    raise SystemExit(asyncio.run(main()))
