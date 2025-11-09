
from playwright.sync_api import sync_playwright

def main():
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        page = browser.new_page()

        try:
            page.goto("http://localhost:8000/register.html")

            # Step 1: Personal Information
            page.fill("#id-no", "1234-5678")
            page.fill("#first-name", "John")
            page.fill("#last-name", "Doe")
            page.fill("#birthdate", "2000-01-01")
            page.select_option("#sex", "Male")
            page.screenshot(path="jules-scratch/01_personal_info.png")
            page.locator("#next-to-address").click()

            # Step 2: Address
            page.wait_for_selector("#address-info", state="visible")
            page.fill("#street", "123 Main St")
            page.fill("#barangay", "Anytown")
            page.fill("#city", "Anycity")
            page.fill("#province", "Anyprovince")
            page.fill("#country", "Anycountry")
            page.fill("#zipcode", "12345")
            page.screenshot(path="jules-scratch/02_address.png")
            page.locator("#next-to-account").click()

            # Step 3: Account
            page.wait_for_selector("#account-info", state="visible")
            page.fill("#email", "john.doe@example.com")
            page.fill("#username", "johndoe")
            page.fill("#password", "Password123!")
            page.fill("#re-password", "Password123!")
            page.screenshot(path="jules-scratch/03_account.png")
            page.locator("#next-to-auth").click()

            # Step 4: Authentication Questions
            page.wait_for_selector("#auth-questions", state="visible")
            page.fill("#question1", "MyBestFriend")
            page.fill("#question2", "MyPet")
            page.fill("#question3", "MyTeacher")
            page.screenshot(path="jules-scratch/04_auth_questions.png")

        except Exception as e:
            print(f"An error occurred: {e}")
        finally:
            browser.close()

if __name__ == "__main__":
    main()
