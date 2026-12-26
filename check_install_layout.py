"""Offline responsive regression. python -m pip install playwright; playwright install chromium.
Run: python check_install_layout.py [path/to/index.html]. Set CHROMIUM to override.
"""
import json
import os
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright

index = Path(sys.argv[1] if len(sys.argv) > 1 else Path(__file__).resolve().parent / "index.html").resolve()
rows = []
with sync_playwright() as pw:
    with pw.chromium.launch(executable_path=os.environ.get("CHROMIUM"),args=["--no-sandbox"]) as browser:
        for width in (320, 393, 768, 820, 821, 1024, 1280, 1440):
            page = browser.new_page(viewport={"width":width,"height":844}, reduced_motion="reduce")
            page.route("http://**/*", lambda route: route.abort())
            page.route("https://**/*", lambda route: route.abort())
            page.goto(index.as_uri()); page.get_by_role("link",name="Get Page Assistant").click()
            page.wait_for_url("**#how")
            page.locator("#how").evaluate("el => el.scrollIntoView({behavior:'instant'})")
            result = page.evaluate("""() => {
              const steps = [...document.querySelectorAll('#how .step')], boxes = steps.map(e=>e.getBoundingClientRect()), pre=steps[1].querySelector('pre');
              const hasLocalScroll = pre.scrollWidth>pre.clientWidth;
              pre.scrollLeft=pre.scrollWidth; const end=pre.scrollLeft;
              const pageWidth=document.documentElement.scrollWidth;
              return {width: innerWidth,pageWidth,checks:{
                'primary link reached install':location.hash==='#how' && steps.length===3,
                'no whole-page horizontal overflow':pageWidth===innerWidth,
                'all step borders within viewport': boxes.every(b=> b.left>=0 && b.right<=innerWidth+1),
                'step cards retain mobile stack or desktop columns':innerWidth<=820 ? boxes[0].bottom<=boxes[1].top && boxes[1].bottom<=boxes[2].top : boxes[0].right<=boxes[1].left && boxes[1].right<=boxes[2].left,
                'code stays within its own card': pre.getBoundingClientRect().right<=boxes[1].right && pre.getBoundingClientRect().right<=innerWidth,
                'long sample readable locally through final character': pre.textContent.includes('</script>') && (hasLocalScroll ? end>0 && Math.abs(end+pre.clientWidth-pre.scrollWidth)<=1 : pre.getBoundingClientRect().right<=innerWidth) && scrollX===0
              }}
            }""")
            rows.append(result); page.close()
passed=sum(sum(row["checks"].values()) for row in rows)
total=sum(len(row["checks"]) for row in rows)
print(json.dumps({"passed":passed,"total":total,"viewports":rows},indent=2))
sys.exit(0 if passed==total else 1)
