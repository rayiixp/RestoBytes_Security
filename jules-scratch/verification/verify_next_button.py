from playwright.sync_api import sync_playwright

def run(playwright):
    browser = playwright.chromium.launch()
    context = browser.new_context()
    page = context.new_page()

    # Intercept the network request and provide a mock response
    def handle_route(route):
        if "check_username.php" in route.request.url:
            route.fulfill(
                status=200,
                content_type="application/json",
                body='{"exists": true}'
            )
        else:
            route.continue_()

    page.route("**/*", handle_route)

    page.goto("http://localhost:8000/register.html")

    # Fill in all required fields
    page.fill("#id-no", "1111-2222")
    page.fill("#first-name", "Test")
    page.fill("#last-name", "User")
    page.fill("#birthdate", "2000-01-01")
    page.select_option("#sex", "Male")
    page.fill("#street", "123 Main St")
    page.fill("#barangay", "Brgy 1")
    page.fill("#city", "City")
    page.fill("#province", "Province")
    page.fill("#country", "Country")
    page.fill("#zipcode", "12345")
    page.fill("#email", "test2@example.com")
    page.fill("#password", "password123")
    page.fill("#re-password", "password123")

    # Enter an existing username
    page.fill("#username", "testuser")
    page.press("#username", "Tab") # Trigger blur event

    page.wait_for_timeout(1000) # Wait for AJAX

    # Click the next button
    page.click("#next-btn")

    # Check if we are still on the first step
    personal_info_visible = page.is_visible("#personal-info")

    if personal_info_visible:
        print("Test passed: 'Next' button was blocked.")
    else:
        print("Test failed: 'Next' button was not blocked.")

    page.screenshot(path="jules-scratch/verification/next_button_test.png")

    browser.close()

with sync_playwright() as playwright:
    run(playwright)
