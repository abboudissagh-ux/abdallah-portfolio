import json, os, re, time, urllib.parse, urllib.request
from difflib import SequenceMatcher
from pathlib import Path

BOOKS = Path("books.json")
META = Path("book-metadata.json")
BATCH = int(os.getenv("BATCH_SIZE", "200"))

def norm(value):
    value = str(value or "").lower()
    value = re.sub(r"[\u064b-\u065f\u0670]", "", value)
    value = value.translate(str.maketrans({"أ":"ا","إ":"ا","آ":"ا","ى":"ي","ة":"ه"}))
    value = re.sub(r"[^\w\s]", " ", value, flags=re.UNICODE)
    return " ".join(value.split())

def similarity(a, b):
    a, b = norm(a), norm(b)
    if not a or not b:
        return 0.0
    seq = SequenceMatcher(None, a, b).ratio()
    aa, bb = set(a.split()), set(b.split())
    dice = (2 * len(aa & bb) / (len(aa) + len(bb))) if aa and bb else 0
    if a == b:
        return 1.0
    return max(seq, dice, 0.86 if (a in b or b in a) else 0)

def lookup(title):
    q = urllib.parse.urlencode({"q": '"' + title + '"', "maxResults": 10, "printType": "books"})
    url = "https://www.googleapis.com/books/v1/volumes?" + q
    req = urllib.request.Request(url, headers={"User-Agent":"ABDALLAH-SEC-BookGallery/1.0"})
    for attempt in range(3):
        try:
            with urllib.request.urlopen(req, timeout=25) as response:
                return json.loads(response.read().decode("utf-8"))
        except Exception:
            if attempt == 2:
                return None
            time.sleep(2 * (attempt + 1))

def main():
    books = json.loads(BOOKS.read_text(encoding="utf-8"))["books"]
    metadata = json.loads(META.read_text(encoding="utf-8")) if META.exists() else {}
    pending = [b for b in books if str(b["id"]) not in metadata]
    batch = pending[:BATCH]
    print(f"Catalogue: {len(books)} | already checked: {len(metadata)} | this batch: {len(batch)}")
    for index, book in enumerate(batch, 1):
        result = lookup(book.get("title", ""))
        if result is None:
            print(f"[{index}/{len(batch)}] temporary error: {book['id']}")
            continue
        candidates = []
        for item in result.get("items", []):
            info = item.get("volumeInfo", {})
            candidates.append((similarity(book.get("title"), info.get("title", "")), info))
        candidates.sort(key=lambda row: row[0], reverse=True)
        if not candidates:
            metadata[str(book["id"])] = {"status":"not_found", "score":0, "source":"Google Books"}
        else:
            score, info = candidates[0]
            if score >= 0.88:
                images = info.get("imageLinks", {})
                metadata[str(book["id"])] = {
                    "status":"title_match_needs_edition_check",
                    "score":round(score, 3),
                    "matchedTitle":info.get("title", ""),
                    "authors":info.get("authors", []),
                    "description":re.sub(r"\s+", " ", re.sub(r"<[^>]+>", " ", info.get("description", ""))).strip(),
                    "cover":images.get("thumbnail") or images.get("smallThumbnail") or images.get("small") or "",
                    "publisher":info.get("publisher", ""),
                    "publishedDate":info.get("publishedDate", ""),
                    "categories":info.get("categories", []),
                    "isbn":[x.get("identifier") for x in info.get("industryIdentifiers", []) if x.get("identifier")],
                    "infoLink":info.get("infoLink") or info.get("previewLink") or "",
                    "source":"Google Books"
                }
            elif score >= 0.72:
                metadata[str(book["id"])] = {
                    "status":"possible_match_manual_review",
                    "score":round(score, 3),
                    "matchedTitle":info.get("title", ""),
                    "suggestedAuthors":info.get("authors", []),
                    "infoLink":info.get("infoLink") or "",
                    "source":"Google Books"
                }
            else:
                metadata[str(book["id"])] = {"status":"not_reliable_match", "score":round(score, 3), "source":"Google Books"}
        if index % 25 == 0:
            print(f"Processed {index}/{len(batch)}")
        time.sleep(0.25)
    META.write_text(json.dumps(metadata, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    remaining = max(0, len(books) - len(metadata))
    print(f"Metadata records: {len(metadata)} | remaining: {remaining}")

if __name__ == "__main__":
    main()
