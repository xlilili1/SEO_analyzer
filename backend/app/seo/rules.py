from typing import List
from app.schemas import ParsedPage, CheckResult

def check_technical(page: ParsedPage) -> List[CheckResult]:
    issues = []
    if page.status_code != 200:
        issues.append(CheckResult(
            code="HTTP_STATUS_ERROR",
            severity="critical",
            title=f"Page returned status code {page.status_code}",
            description=f"The page returned a non-200 status code: {page.status_code}. This prevents indexing.",
            recommendation="Ensure the page is accessible and returns a 200 OK status."
        ))
    
    if not page.canonical_url:
        issues.append(CheckResult(
            code="MISSING_CANONICAL",
            severity="warning",
            title="Missing Canonical URL",
            description="The page does not specify a canonical URL.",
            recommendation="Add a <link rel='canonical' href='...' /> tag."
        ))
    
    return issues

def check_onpage(page: ParsedPage) -> List[CheckResult]:
    issues = []
    
    # Title
    if not page.title:
        issues.append(CheckResult(
            code="MISSING_TITLE",
            severity="critical",
            title="Missing Title",
            description="The page title is missing.",
            recommendation="Add a unique <title> tag."
        ))
    elif len(page.title) < 10:
         issues.append(CheckResult(
            code="TITLE_TOO_SHORT",
            severity="warning",
            title="Title Too Short",
            description=f"Title is only {len(page.title)} characters.",
            recommendation="Increase title length to 30-60 characters."
        ))
    elif len(page.title) > 60:
         issues.append(CheckResult(
            code="TITLE_TOO_LONG",
            severity="warning",
            title="Title Too Long",
            description=f"Title is {len(page.title)} characters.",
            recommendation="Shorten title to approx 60 characters."
        ))

    # Meta Description
    if not page.meta_description:
        issues.append(CheckResult(
            code="MISSING_META_DESC",
            severity="warning",
            title="Missing Meta Description",
            description="The meta description is missing.",
            recommendation="Add a meta description to improve click-through rates."
        ))
    elif len(page.meta_description) > 160:
        issues.append(CheckResult(
            code="META_DESC_TOO_LONG",
            severity="info",
            title="Meta Description Too Long",
            description=f"Meta description is {len(page.meta_description)} characters.",
            recommendation="Keep it under 160 characters to avoid truncation."
        ))

    # H1
    if not page.h1s:
        issues.append(CheckResult(
            code="MISSING_H1",
            severity="warning",
            title="Missing H1 Tag",
            description="No H1 tag found on the page.",
            recommendation="Add exactly one H1 tag describing the page topic."
        ))
    elif len(page.h1s) > 1:
        issues.append(CheckResult(
            code="MULTIPLE_H1",
            severity="info",
            title="Multiple H1 Tags",
            description=f"Found {len(page.h1s)} H1 tags.",
            recommendation="Use only one H1 tag per page."
        ))

    # Images
    if page.metrics.images_missing_alt > 0:
        issues.append(CheckResult(
            code="MISSING_ALT_TEXT",
            severity="warning",
            title="Images Missing Alt Text",
            description=f"{page.metrics.images_missing_alt} images are missing alt text.",
            recommendation="Add descriptive alt text to all images for accessibility and SEO.",
            evidence={"missing_count": page.metrics.images_missing_alt}
        ))

    return issues

def check_structured_data(page: ParsedPage) -> List[CheckResult]:
    issues = []
    if not page.scripts:
        issues.append(CheckResult(
            code="MISSING_JSON_LD",
            severity="info",
            title="No JSON-LD Detected",
            description="No JSON-LD structured data found.",
            recommendation="Consider adding structured data (Schema.org) to enhance search results."
        ))
    return issues

def run_all_checks(page: ParsedPage) -> List[CheckResult]:
    results = []
    results.extend(check_technical(page))
    results.extend(check_onpage(page))
    results.extend(check_structured_data(page))
    return results
