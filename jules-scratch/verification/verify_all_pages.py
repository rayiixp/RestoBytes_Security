
from playwright.sync_api import sync_playwright

def run(playwright):
    browser = playwright.chromium.launch()
    page = browser.new_page()

    # Verify login page
    page.goto("file:///app/login.html")
    page.screenshot(path="jules-scratch/verification/login_page.png")

    # Verify registration page step 1
    page.goto("file:///app/register.html")
    page.screenshot(path="jules-scratch/verification/register_step1_centered.png")

    # Verify registration page step 2
    page.click("text=Next")
    page.screenshot(path="jules-scratch/verification/register_step2_centered.png")

    browser.close()

with sync_playwright() as playwright:
    run(playwright)
