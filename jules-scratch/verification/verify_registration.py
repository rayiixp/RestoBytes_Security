import os
from playwright.sync_api import sync_playwright

def run(playwright):
    browser = playwright.chromium.launch()
    page = browser.new_page()
    page.goto(f"file://{os.getcwd()}/register.html")

    # Fill out personal information
    page.fill("#id-no", "1234-5678")
    page.fill("#first-name", "John")
    page.fill("#last-name", "Doe")
    page.fill("#birthdate", "2000-01-01")
    page.select_option("#sex", "Male")
    page.fill("#street", "123 Main St")
    page.fill("#barangay", "Anytown")
    page.fill("#city", "Anycity")
    page.fill("#province", "Anyprovince")
    page.fill("#country", "Anycountry")
    page.fill("#zipcode", "12345")
    page.fill("#email", "john.doe@example.com")
    page.fill("#username", "johndoe")
    page.fill("#password", "Password123!")
    page.fill("#re-password", "Password123!")

    # Move to the next step
    page.click("#next-btn")

    # Take a screenshot of the authentication questions
    page.screenshot(path="jules-scratch/verification/register_step2.png")

    browser.close()

with sync_playwright() as playwright:
    run(playwright)
