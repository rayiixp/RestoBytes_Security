from playwright.sync_api import sync_playwright

def run(playwright):
    browser = playwright.chromium.launch()
    context = browser.new_context()
    page = context.new_page()
    page.goto("http://localhost:8000/register.html")
    page.fill("#id-no", "1234-5678")
    page.press("#id-no", "Tab")  # Trigger the blur event
    page.wait_for_timeout(1000)  # Wait for the AJAX request to complete
    page.screenshot(path="jules-scratch/verification/id_validation.png")
    browser.close()

with sync_playwright() as playwright:
    run(playwright)
