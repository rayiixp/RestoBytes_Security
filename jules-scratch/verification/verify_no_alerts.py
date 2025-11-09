import asyncio
from playwright.async_api import async_playwright, expect

async def main():
    async with async_playwright() as p:
        browser = await p.chromium.launch()
        page = await browser.new_page()

        # --- 1. Test Login Page ---
        await page.goto("file:///app/login.html")
        await page.click("button[type='submit']")

        # Check for error messages
        await expect(page.locator("#username-error")).to_have_text("Username is required")
        await expect(page.locator("#password-error")).to_have_text("Password is required")

        await page.screenshot(path="jules-scratch/verification/login_errors.png")
        print("Login page verification successful.")

        # --- 2. Test Registration Page (Step 1) ---
        await page.goto("file:///app/register.html")
        await page.click("#next-btn")

        # Check a few required field errors
        await expect(page.locator("#id-error")).to_have_text("ID Number is required")
        await expect(page.locator("#fname-error")).to_have_text("This field is required")
        await expect(page.locator("#lname-error")).to_have_text("This field is required")
        await expect(page.locator("#birth-error")).to_have_text("This field is required")
        await expect(page.locator("#email-error")).to_have_text("Email is required")
        await expect(page.locator("#username-error")).to_have_text("This field is required")
        await expect(page.locator("#password-error")).to_have_text("Password is required")

        await page.screenshot(path="jules-scratch/verification/register_step1_errors.png")
        print("Registration page (Step 1) verification successful.")

        # --- 3. Test Forgot Password Page ---
        await page.goto("file:///app/forgot-password.html")
        await page.click("button[type='submit']")

        await expect(page.locator("#username-error")).to_have_text("Username is required")
        await expect(page.locator("#question-error")).to_have_text("Please select a question")
        await expect(page.locator("#answer-error")).to_have_text("Answer is required")
        await expect(page.locator("#reanswer-error")).to_have_text("Please re-enter your answer")

        await page.screenshot(path="jules-scratch/verification/forgot_password_errors.png")
        print("Forgot Password page verification successful.")

        # --- 4. Test Change Password Page ---
        await page.goto("file:///app/change-password.html")
        await page.click("button[type='submit']")

        await expect(page.locator("#password-error")).to_have_text("Password is required")
        await expect(page.locator("#confirm-error")).to_have_text("Please re-enter your password")

        # Test mismatch error
        await page.locator("#new-password").fill("password123")
        await page.locator("#confirm-password").fill("password456")
        await page.click("button[type='submit']")
        await expect(page.locator("#confirm-error")).to_have_text("Passwords do not match")

        await page.screenshot(path="jules-scratch/verification/change_password_errors.png")
        print("Change Password page verification successful.")

        await browser.close()

asyncio.run(main())
