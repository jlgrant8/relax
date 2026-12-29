"""Build history.json: one "this day in history" card per date.

Setup:   pip install requests
Gemini:  set the GEMINI_API_KEY environment variable, then  python build_history.py
Ollama:  install Ollama, run `ollama pull gemma3`, then      python build_history.py --ollama
Test:    add  --limit 3

Safe to stop and rerun: dates already in history.json are skipped.
"""
import argparse
import json
import os
import time
from datetime import date, timedelta
from pathlib import Path

import requests

OUT = Path("history.json")
GEMINI_MODEL = "gemini-3.5-flash-lite"
OLLAMA_MODEL = "gemma3"
# Wikimedia asks for a descriptive User-Agent. Put your own contact here.
HEADERS = {"User-Agent": "MorningApp/1.0 (your-email@example.com)"}

PROMPT = """You are choosing a "this day in history" card for a cheerful morning app.
Pick ONE event that is interesting and widely significant. Avoid murders, massacres,
terrorism, disasters and other grim topics. Then pick the page that is most directly
about that event (not a broad background topic).

Reply with JSON only:
{{"event": <event number>, "page": <page number>,
  "title": "<punchy title, max 8 words>",
  "description": "<2 or 3 sentences, using only facts given below>"}}

Events:
{events}"""


def fetch_events(day):
    url = ("https://en.wikipedia.org/api/rest_v1/feed/onthisday/selected/"
           f"{day:%m/%d}")
    r = requests.get(url, headers=HEADERS, timeout=30)
    r.raise_for_status()
    return [e for e in r.json()["selected"] if e.get("pages")]


def format_events(events):
    lines = []
    for i, e in enumerate(events):
        lines.append(f"\nEVENT {i} ({e.get('year')}): {e['text']}")
        for j, p in enumerate(e["pages"][:5]):
            image = "has image" if p.get("thumbnail") else "no image"
            lines.append(f"  page {j} [{image}] {p['titles']['normalized']}: "
                         f"{p.get('extract', '')[:300]}")
    return "\n".join(lines)


def ask_model(prompt, use_ollama):
    if use_ollama:
        r = requests.post(
            "http://localhost:11434/api/generate",
            json={"model": OLLAMA_MODEL, "prompt": prompt, "format": "json",
                  "stream": False, "options": {"num_ctx": 8192}},
            timeout=600)
        r.raise_for_status()
        return json.loads(r.json()["response"])

    r = requests.post(
        "https://generativelanguage.googleapis.com/v1beta/models/"
        f"{GEMINI_MODEL}:generateContent",
        headers={"x-goog-api-key": os.environ["GEMINI_API_KEY"]},
        json={"contents": [{"parts": [{"text": prompt}]}],
              "generationConfig": {"responseMimeType": "application/json"}},
        timeout=120)
    r.raise_for_status()
    return json.loads(r.json()["candidates"][0]["content"]["parts"][0]["text"])


def build_card(day, use_ollama):
    events = fetch_events(day)
    choice = ask_model(PROMPT.format(events=format_events(events)), use_ollama)
    i, j = int(choice["event"]), int(choice["page"])
    if i < 0 or j < 0:
        raise ValueError("model returned a negative number")
    event = events[i]
    page = event["pages"][j]
    # Use the chosen page's image, or another from the same event.
    image_page = page if page.get("thumbnail") else next(
        (p for p in event["pages"] if p.get("thumbnail")), None)

    # Date, link and image come from Wikipedia, so the model can't invent them.
    return {
        "title": choice["title"],
        "description": choice["description"],
        "year": event.get("year"),
        "date": f"{day.day} {day:%B}",
        "image": image_page["thumbnail"]["source"] if image_page else None,
        "image_page": image_page["content_urls"]["desktop"]["page"]
                      if image_page else None,
        "link": page["content_urls"]["desktop"]["page"],
        "source_text": event["text"],
    }


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--ollama", action="store_true")
    parser.add_argument("--limit", type=int, default=366)
    args = parser.parse_args()
    if not args.ollama and "GEMINI_API_KEY" not in os.environ:
        parser.error("set GEMINI_API_KEY or use --ollama")

    cards = json.loads(OUT.read_text(encoding="utf-8")) if OUT.exists() else {}
    made = 0
    for n in range(366):
        day = date(2028, 1, 1) + timedelta(days=n)  # leap year, includes 29 Feb
        key = f"{day:%m-%d}"
        if key in cards:
            continue
        if made >= args.limit:
            break
        for attempt in range(3):
            try:
                cards[key] = build_card(day, args.ollama)
                OUT.write_text(json.dumps(cards, indent=2, ensure_ascii=False),
                               encoding="utf-8")
                print(key, cards[key]["title"])
                made += 1
                break
            except (requests.RequestException, ValueError, KeyError,
                    IndexError, TypeError) as err:
                print(f"{key} attempt {attempt + 1} failed: {err}")
                time.sleep(60)
        else:
            print("Stopping after repeated failures. Rerun later to resume.")
            break
        time.sleep(7)  # stay under free per-minute limits

    print(f"{len(cards)}/366 dates saved in {OUT}")


if __name__ == "__main__":
    main()