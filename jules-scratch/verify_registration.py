
from playwright.sync_api import sync_playwright, expect

def main():
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        page = browser.new_page()

        try:
            # Step 1: Personal Information
            page.goto("http://localhost:8000/register.html")
            page.screenshot(path="jules-scratch/01_personal_info.png")
            page.locator("#next-to-address").click()

            # Step 2: Address
            page.wait_for_selector("#address-info", state="visible")
            page.screenshot(path="jules-scratch/02_address.png")
            page.locator("#next-to-account").click()

            # Step 3: Account
            page.wait_for_selector("#account-info", state="visible")
            page.screenshot(path="jules-scratch/03_account.png")
            page.locator("#next-to-auth").click()

            # Step 4: Authentication Questions
            page.wait_for_selector("#auth-questions", state="visible")
            page.screenshot(path="jules-scratch/04_auth_questions.png")

        except Exception as e:
            print(f"An error occurred: {e}")
        finally:
            browser.close()

if __name__ == "__main__":
    main()
