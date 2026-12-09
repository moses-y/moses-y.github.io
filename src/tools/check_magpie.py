# /// script
# requires-python = ">=3.10"
# dependencies = ["nvidia-riva-client>=2.17"]
# ///
"""
Check whether an NVIDIA API key can reach a hosted Magpie TTS model, and save
one spoken sentence to a WAV file if it can.

Hosted speech models on build.nvidia.com are not on the chat API
(integrate.api.nvidia.com/v1); they are served over gRPC at
grpc.nvcf.nvidia.com, addressed by a function ID. The ID is on the model's
page: build.nvidia.com/nvidia/magpie-tts-multilingual -> "Try API" / "Get API
Key" tab, in the example command after `function-id`.

The key is never printed. It is found in this order:
  1. NVIDIA_API_KEY in the environment;
  2. ~/.config/nvidia/api_key (yours only, mode 600);
  3. otherwise you are asked once, with hidden input, and it is saved to (2).

    uv run check_magpie.py             # speak one sentence -> magpie-check.wav
    uv run check_magpie.py --voices    # list the voices
    uv run check_magpie.py --new-key   # replace a wrong or expired key
"""

import argparse
import getpass
import os
import sys
import wave
from pathlib import Path

import grpc
import riva.client
from riva.client.proto import riva_tts_pb2

SERVER = "grpc.nvcf.nvidia.com:443"
SAMPLE_RATE = 44100
# Magpie TTS Multilingual on the hosted endpoint, from NVIDIA's model page.
MAGPIE_MULTILINGUAL = "877104f7-e885-42b9-8de8-f6e4c6303969"
KEY_FILE = Path.home() / ".config" / "nvidia" / "api_key"


def load_key(renew: bool = False) -> str:
    """Environment, then the key file, then ask once and save it there.
    With renew, skip both and ask again, replacing the saved key."""
    key = "" if renew else os.environ.get("NVIDIA_API_KEY", "").strip()
    if key:
        return key
    if KEY_FILE.exists() and not renew:
        return KEY_FILE.read_text().strip()
    if not sys.stdin.isatty():
        return ""
    # Hidden input shows nothing, so an empty answer is usually a paste that
    # did not land (Ctrl+V in a terminal); ask again rather than give up.
    for _ in range(3):
        key = getpass.getpass("NVIDIA API key (hidden; paste with Ctrl+Shift+V, then Enter): ").strip()
        if key:
            break
        print("Nothing was entered. Try the paste again.")
    if key:
        KEY_FILE.parent.mkdir(parents=True, exist_ok=True, mode=0o700)
        # Create it private before writing, so the key is never world-readable.
        fd = os.open(KEY_FILE, os.O_WRONLY | os.O_CREAT | os.O_TRUNC, 0o600)
        with os.fdopen(fd, "w") as f:
            f.write(key + "\n")
        print(f"Saved to {KEY_FILE} (readable only by you).")
    return key

# What each gRPC failure most likely means here, in plain words.
HINTS = {
    grpc.StatusCode.UNAUTHENTICATED: "The key was rejected. Check it is a current nvapi- key.",
    grpc.StatusCode.PERMISSION_DENIED: "Bad key, or this account cannot use this model. NVIDIA reports both the same way.",
    grpc.StatusCode.NOT_FOUND: "No model at that function ID. Copy it again from the model's API tab.",
    grpc.StatusCode.RESOURCE_EXHAUSTED: "Rate limit or free credits used up.",
    grpc.StatusCode.INVALID_ARGUMENT: "The model refused the request, often an unknown voice or language.",
    grpc.StatusCode.UNAVAILABLE: "Could not reach the server. Check the network.",
}


def connect(function_id: str, key: str) -> riva.client.SpeechSynthesisService:
    auth = riva.client.Auth(
        use_ssl=True,
        uri=SERVER,
        metadata_args=[["function-id", function_id], ["authorization", f"Bearer {key}"]],
    )
    return riva.client.SpeechSynthesisService(auth)


def list_voices(tts: riva.client.SpeechSynthesisService) -> None:
    config = tts.stub.GetRivaSynthesisConfig(
        riva_tts_pb2.RivaSynthesisConfigRequest(), metadata=tts.auth.get_auth_metadata()
    )
    for model in config.model_config:
        params = model.parameters
        print(f"{params.get('language_code', '?'):8} {params.get('voice_name', '?')}")


def speak(tts: riva.client.SpeechSynthesisService, text: str, voice: str | None,
          language: str, out: str) -> None:
    response = tts.synthesize(text, voice_name=voice, language_code=language,
                              sample_rate_hz=SAMPLE_RATE)
    with wave.open(out, "wb") as wav:
        wav.setnchannels(1)
        wav.setsampwidth(2)  # 16-bit PCM
        wav.setframerate(SAMPLE_RATE)
        wav.writeframes(response.audio)
    seconds = len(response.audio) / 2 / SAMPLE_RATE
    print(f"OK: {seconds:.1f}s of audio saved to {out}")


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__.split("\n\n")[0])
    parser.add_argument("--function-id", default=MAGPIE_MULTILINGUAL, help="default: Magpie TTS Multilingual")
    parser.add_argument("--voices", action="store_true", help="list the model's voices and stop")
    parser.add_argument("--voice", help="voice name from --voices; default is the model's own")
    parser.add_argument("--language", default="en-US")
    parser.add_argument("--text", default="This is a test of natural speech for the essays on the site.")
    parser.add_argument("--new-key", action="store_true", help="ask for the key again and replace the saved one")
    parser.add_argument("--out", default="magpie-check.wav")
    args = parser.parse_args()

    key = load_key(renew=args.new_key)
    if not key:
        print(f"No key: set NVIDIA_API_KEY or put it in {KEY_FILE}.", file=sys.stderr)
        return 2

    tts = connect(args.function_id, key)
    try:
        if args.voices:
            list_voices(tts)
        else:
            speak(tts, args.text, args.voice, args.language, args.out)
    except grpc.RpcError as err:
        print(f"FAILED: {err.code().name}. {HINTS.get(err.code(), err.details())}", file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
