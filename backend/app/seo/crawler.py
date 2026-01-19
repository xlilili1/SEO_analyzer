import httpx
import asyncio
from typing import Set, List, AsyncGenerator
from urllib.parse import urlparse
from app.seo.parser import parse_html
from app.schemas import ParsedPage
import time

class Crawler:
    def __init__(self, start_url: str, max_pages: int = 20, max_depth: int = 2):
        self.start_url = start_url
        self.max_pages = max_pages
        self.max_depth = max_depth
        self.visited: Set[str] = set()
        self.queue: List[tuple[str, int]] = [(start_url, 0)] # url, depth
        self.base_domain = urlparse(start_url).netloc
        self.client = httpx.AsyncClient(timeout=10.0, follow_redirects=True)

    async def close(self):
        await self.client.aclose()

    async def run(self) -> AsyncGenerator[ParsedPage, None]:
        pages_crawled = 0
        
        while self.queue and pages_crawled < self.max_pages:
            url, depth = self.queue.pop(0)
            
            if url in self.visited:
                continue
            
            if depth > self.max_depth:
                continue

            self.visited.add(url)
            
            try:
                start_time = time.time()
                response = await self.client.get(url)
                end_time = time.time()
                fetch_time_ms = int((end_time - start_time) * 1000)
                
                # Check content type
                if "text/html" not in response.headers.get("content-type", "").lower():
                    continue

                parsed_page = parse_html(response.text, url, response.status_code, fetch_time_ms)
                pages_crawled += 1
                yield parsed_page

                # Add new links to queue
                if depth < self.max_depth:
                    for link in parsed_page.links:
                        if link not in self.visited:
                            self.queue.append((link, depth + 1))
                            
            except Exception as e:
                # Yield a failed page result or just log it
                # For now we yield a partial result with error status or similar?
                # Actually, let's just log and continue for V1
                print(f"Failed to fetch {url}: {e}")
                continue
            
            # Rate limiting / polite delay
            await asyncio.sleep(0.5)

    async def __aenter__(self):
        return self

    async def __aexit__(self, exc_type, exc_val, exc_tb):
        await self.close()
