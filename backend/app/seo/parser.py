from bs4 import BeautifulSoup
from typing import List, Optional
from urllib.parse import urljoin, urlparse
from app.schemas import ParsedPage, PageMetrics

def normalize_url(base_url: str, link: str) -> str:
    # Basic normalization
    u = urljoin(base_url, link)
    parsed = urlparse(u)
    # Remove fragments
    return parsed._replace(fragment="").geturl()

def is_internal(base_domain: str, url: str) -> bool:
    return urlparse(url).netloc == base_domain

def parse_html(html: str, url: str, status_code: int, fetch_time_ms: int) -> ParsedPage:
    soup = BeautifulSoup(html, "lxml")
    
    # Title
    title_tag = soup.find("title")
    title = title_tag.get_text().strip() if title_tag else None

    # Meta Description
    meta_desc_tag = soup.find("meta", attrs={"name": "description"})
    meta_desc = meta_desc_tag["content"].strip() if meta_desc_tag and meta_desc_tag.get("content") else None

    # Canonical
    canonical_tag = soup.find("link", attrs={"rel": "canonical"})
    canonical = canonical_tag["href"].strip() if canonical_tag and canonical_tag.get("href") else None

    # H1s
    h1s = [h1.get_text().strip() for h1 in soup.find_all("h1")]

    # Images
    images = []
    imgs = soup.find_all("img")
    images_missing_alt = 0
    for img in imgs:
        src = img.get("src")
        alt = img.get("alt")
        if src:
            images.append({"src": src, "alt": alt})
            if not alt:
                images_missing_alt += 1

    # Links
    base_domain = urlparse(url).netloc
    internal_links = set()
    external_links = set()
    
    for a in soup.find_all("a", href=True):
        href = a["href"]
        full_url = normalize_url(url, href)
        if urlparse(full_url).netloc == base_domain:
            internal_links.add(full_url)
        else:
            external_links.add(full_url)

    # Word count (heuristic)
    text = soup.get_text(" ", strip=True)
    words = text.split()
    word_count = len(words)

    # Scripts (for JSON-LD check later)
    scripts = []
    for script in soup.find_all("script", type="application/ld+json"):
        scripts.append(script.string if script.string else "")

    metrics = PageMetrics(
        word_count=word_count,
        h1_count=len(h1s),
        image_count=len(images),
        images_missing_alt=images_missing_alt,
        title_length=len(title) if title else 0,
        meta_description_length=len(meta_desc) if meta_desc else 0
    )

    return ParsedPage(
        url=url,
        status_code=status_code,
        title=title,
        meta_description=meta_desc,
        canonical_url=canonical,
        h1s=h1s,
        images=images,
        links=list(internal_links),
        external_links=list(external_links),
        scripts=scripts,
        metrics=metrics,
        fetch_time_ms=fetch_time_ms
    )
