# Testing with Selenium

> 🎯 **Learning Objectives**:
>
> - Understand browser automation and E2E testing
> - Write Selenium tests in Python/JavaScript
> - Run Selenium in Docker for CI/CD
> - Integrate E2E tests into pipelines

---

## What is Selenium?

Selenium is a browser automation framework. It lets you control web browsers programmatically to:

- **Test web applications** - Verify UI works correctly
- **Automate tasks** - Fill forms, click buttons, scrape data
- **Cross-browser testing** - Test in Chrome, Firefox, Safari, Edge

### Why Selenium for CD?

```
   CI Pipeline                              CD Pipeline
┌─────────────────┐                    ┌─────────────────┐
│  Unit Tests     │                    │  Deploy Staging │
│  (Fast, Small)  │                    │                 │
│                 │                    │       ↓         │
│ Integration     │─────────────▶      │   E2E Tests     │
│  Tests          │                    │  (Selenium)     │
│                 │                    │                 │
│ Build & Package │                    │  Deploy Prod    │
└─────────────────┘                    └─────────────────┘

Selenium tests run against the actual deployed application!
```

### Testing Pyramid

```
         /\
        /  \        E2E Tests (Selenium)
       /    \       - Slow, expensive
      /      \      - Test real user journeys
     /────────\     - Few tests
    /          \
   /  Integration \  Integration Tests
  /    Tests      \ - Medium speed
 /                 \ - Test component interactions
/───────────────────\
        Unit Tests
        - Fast, cheap
        - Test individual functions
        - Many tests
```

---

## Selenium Architecture

```
┌─────────────────┐     ┌─────────────────┐     ┌─────────────────┐
│  Your Test Code │────▶│  WebDriver      │────▶│  Browser        │
│  (Python/JS/    │     │  (ChromeDriver, │     │  (Chrome,       │
│   Java/etc)     │     │   geckodriver)  │     │   Firefox)      │
└─────────────────┘     └─────────────────┘     └─────────────────┘
                              │
                              ▼
                     ┌─────────────────┐
                     │  Selenium Grid  │  (Optional - for parallel tests)
                     │  (Hub + Nodes)  │
                     └─────────────────┘
```

### Key Components

| Component         | Purpose                                    |
| ----------------- | ------------------------------------------ |
| **WebDriver**     | API to control browsers                    |
| **ChromeDriver**  | Bridge between WebDriver and Chrome        |
| **GeckoDriver**   | Bridge between WebDriver and Firefox       |
| **Selenium Grid** | Run tests in parallel on multiple browsers |

---

## Selenium with Python

### Installation

```bash
pip install selenium webdriver-manager
```

### Basic Example

```python
# test_example.py
from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.chrome.service import Service
from webdriver_manager.chrome import ChromeDriverManager

# Setup Chrome driver
driver = webdriver.Chrome(service=Service(ChromeDriverManager().install()))

try:
    # Navigate to a page
    driver.get("https://example.com")

    # Find elements and interact
    heading = driver.find_element(By.TAG_NAME, "h1")
    print(f"Page heading: {heading.text}")

    # Verify content
    assert "Example Domain" in driver.title
    print("Test passed!")

finally:
    # Always close the browser
    driver.quit()
```

### Finding Elements

```python
from selenium.webdriver.common.by import By

# By ID
element = driver.find_element(By.ID, "username")

# By Name
element = driver.find_element(By.NAME, "email")

# By Class Name
element = driver.find_element(By.CLASS_NAME, "btn-primary")

# By CSS Selector
element = driver.find_element(By.CSS_SELECTOR, "div.container > button")

# By XPath
element = driver.find_element(By.XPATH, "//button[text()='Submit']")

# By Link Text
element = driver.find_element(By.LINK_TEXT, "Click Here")

# Find multiple elements
elements = driver.find_elements(By.TAG_NAME, "li")
```

### Interacting with Elements

```python
from selenium.webdriver.common.keys import Keys

# Click
button.click()

# Type text
input_field.send_keys("Hello World")

# Clear and type
input_field.clear()
input_field.send_keys("New text")

# Press keys
input_field.send_keys(Keys.ENTER)
input_field.send_keys(Keys.CONTROL, 'a')  # Select all

# Get text/attributes
text = element.text
value = element.get_attribute("value")
href = element.get_attribute("href")
```

### Waiting for Elements

```python
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.support import expected_conditions as EC

# Implicit wait (applies to all find operations)
driver.implicitly_wait(10)  # seconds

# Explicit wait (for specific conditions)
wait = WebDriverWait(driver, 10)

# Wait until element is present
element = wait.until(
    EC.presence_of_element_located((By.ID, "dynamic-content"))
)

# Wait until element is clickable
button = wait.until(
    EC.element_to_be_clickable((By.ID, "submit-btn"))
)

# Wait until element is visible
element = wait.until(
    EC.visibility_of_element_located((By.CLASS_NAME, "result"))
)

# Wait until text appears
wait.until(
    EC.text_to_be_present_in_element((By.ID, "status"), "Complete")
)
```

---

## Selenium with JavaScript

### Installation

```bash
npm install selenium-webdriver chromedriver
```

### Basic Example

```javascript
// test_example.js
const { Builder, By, until } = require("selenium-webdriver");
require("chromedriver");

async function runTest() {
  // Create driver
  const driver = await new Builder().forBrowser("chrome").build();

  try {
    // Navigate
    await driver.get("https://example.com");

    // Find element and get text
    const heading = await driver.findElement(By.tagName("h1"));
    console.log("Heading:", await heading.getText());

    // Get title and verify
    const title = await driver.getTitle();
    if (!title.includes("Example")) {
      throw new Error("Title check failed");
    }

    console.log("Test passed!");
  } finally {
    await driver.quit();
  }
}

runTest().catch(console.error);
```

### With Jest Testing Framework

```javascript
// __tests__/e2e.test.js
const { Builder, By, until } = require("selenium-webdriver");
require("chromedriver");

describe("E2E Tests", () => {
  let driver;

  beforeAll(async () => {
    driver = await new Builder().forBrowser("chrome").build();
  });

  afterAll(async () => {
    await driver.quit();
  });

  test("homepage loads correctly", async () => {
    await driver.get("http://localhost:3000");

    const title = await driver.getTitle();
    expect(title).toContain("My App");

    const heading = await driver.findElement(By.tagName("h1"));
    expect(await heading.getText()).toBe("Welcome");
  }, 30000); // 30 second timeout

  test("login flow works", async () => {
    await driver.get("http://localhost:3000/login");

    // Fill form
    await driver.findElement(By.name("email")).sendKeys("test@example.com");
    await driver.findElement(By.name("password")).sendKeys("password123");
    await driver.findElement(By.css('button[type="submit"]')).click();

    // Wait for redirect
    await driver.wait(until.urlContains("/dashboard"), 10000);

    // Verify dashboard
    const welcome = await driver.findElement(By.className("welcome-message"));
    expect(await welcome.getText()).toContain("Welcome");
  }, 30000);
});
```

---

## Selenium with pytest

```python
# conftest.py
import pytest
from selenium import webdriver
from selenium.webdriver.chrome.service import Service
from webdriver_manager.chrome import ChromeDriverManager

@pytest.fixture(scope="session")
def driver():
    """Create a driver for the test session."""
    options = webdriver.ChromeOptions()
    options.add_argument("--headless")  # Run without UI
    options.add_argument("--no-sandbox")
    options.add_argument("--disable-dev-shm-usage")

    driver = webdriver.Chrome(
        service=Service(ChromeDriverManager().install()),
        options=options
    )
    driver.implicitly_wait(10)

    yield driver

    driver.quit()

@pytest.fixture
def base_url():
    return "http://localhost:3000"
```

```python
# test_e2e.py
import pytest
from selenium.webdriver.common.by import By
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.support import expected_conditions as EC

class TestHomepage:
    def test_title(self, driver, base_url):
        driver.get(base_url)
        assert "My App" in driver.title

    def test_heading(self, driver, base_url):
        driver.get(base_url)
        heading = driver.find_element(By.TAG_NAME, "h1")
        assert heading.text == "Welcome"

class TestLogin:
    def test_successful_login(self, driver, base_url):
        driver.get(f"{base_url}/login")

        # Fill form
        driver.find_element(By.NAME, "email").send_keys("test@example.com")
        driver.find_element(By.NAME, "password").send_keys("password123")
        driver.find_element(By.CSS_SELECTOR, "button[type='submit']").click()

        # Wait for redirect
        WebDriverWait(driver, 10).until(
            EC.url_contains("/dashboard")
        )

        # Verify
        welcome = driver.find_element(By.CLASS_NAME, "welcome-message")
        assert "Welcome" in welcome.text

    def test_invalid_login(self, driver, base_url):
        driver.get(f"{base_url}/login")

        driver.find_element(By.NAME, "email").send_keys("wrong@example.com")
        driver.find_element(By.NAME, "password").send_keys("wrongpassword")
        driver.find_element(By.CSS_SELECTOR, "button[type='submit']").click()

        # Wait for error
        error = WebDriverWait(driver, 10).until(
            EC.presence_of_element_located((By.CLASS_NAME, "error-message"))
        )

        assert "Invalid" in error.text
```

---

## Running Selenium in Docker

### Selenium Docker Images

```bash
# Run standalone Chrome
docker run -d -p 4444:4444 -p 7900:7900 --shm-size=2g selenium/standalone-chrome:latest

# Access at:
# - WebDriver: http://localhost:4444
# - noVNC (see browser): http://localhost:7900 (password: secret)
```

### Docker Compose for Selenium Grid

```yaml
# docker-compose.yml
version: "3.8"

services:
  app:
    build: .
    ports:
      - "3000:3000"

  chrome:
    image: selenium/standalone-chrome:latest
    ports:
      - "4444:4444"
      - "7900:7900" # noVNC
    shm_size: 2g
    environment:
      - SE_NODE_MAX_SESSIONS=2

  tests:
    build:
      context: .
      dockerfile: Dockerfile.test
    depends_on:
      - app
      - chrome
    environment:
      - APP_URL=http://app:3000
      - SELENIUM_URL=http://chrome:4444
```

### Connecting to Remote Selenium

```python
from selenium import webdriver

# Connect to remote Selenium Grid/Standalone
options = webdriver.ChromeOptions()
options.add_argument("--headless")

driver = webdriver.Remote(
    command_executor='http://localhost:4444',
    options=options
)

driver.get("http://app:3000")
# ... tests ...
driver.quit()
```

---

## 🔧 Demo: E2E Testing in CI/CD

### Project Structure

```
e2e-demo/
├── app/
│   ├── index.html
│   └── Dockerfile
├── tests/
│   ├── requirements.txt
│   ├── conftest.py
│   └── test_e2e.py
├── docker-compose.yml
└── .github/workflows/e2e.yml
```

### Simple App to Test

```html
<!-- app/index.html -->
<!DOCTYPE html>
<html>
  <head>
    <title>E2E Demo</title>
  </head>
  <body>
    <h1>Welcome</h1>
    <form id="login-form">
      <input name="email" type="email" placeholder="Email" required />
      <input name="password" type="password" placeholder="Password" required />
      <button type="submit">Login</button>
    </form>
    <div id="message"></div>

    <script>
      document.getElementById("login-form").addEventListener("submit", (e) => {
        e.preventDefault();
        const email = e.target.email.value;
        const msg = document.getElementById("message");

        if (email === "test@example.com") {
          msg.textContent = "Welcome, Test User!";
          msg.className = "success";
        } else {
          msg.textContent = "Invalid credentials";
          msg.className = "error";
        }
      });
    </script>
  </body>
</html>
```

### Selenium Tests

```python
# tests/test_e2e.py
import os
import pytest
from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.support import expected_conditions as EC

@pytest.fixture(scope="session")
def driver():
    options = webdriver.ChromeOptions()
    options.add_argument("--headless")
    options.add_argument("--no-sandbox")
    options.add_argument("--disable-dev-shm-usage")

    selenium_url = os.environ.get("SELENIUM_URL", "http://localhost:4444")

    driver = webdriver.Remote(
        command_executor=selenium_url,
        options=options
    )
    driver.implicitly_wait(10)
    yield driver
    driver.quit()

@pytest.fixture
def base_url():
    return os.environ.get("APP_URL", "http://localhost:8080")

class TestApp:
    def test_homepage_loads(self, driver, base_url):
        driver.get(base_url)
        assert "E2E Demo" in driver.title

        heading = driver.find_element(By.TAG_NAME, "h1")
        assert heading.text == "Welcome"

    def test_successful_login(self, driver, base_url):
        driver.get(base_url)

        driver.find_element(By.NAME, "email").send_keys("test@example.com")
        driver.find_element(By.NAME, "password").send_keys("anypassword")
        driver.find_element(By.CSS_SELECTOR, "button[type='submit']").click()

        message = WebDriverWait(driver, 10).until(
            EC.presence_of_element_located((By.ID, "message"))
        )
        assert "Welcome" in message.text

    def test_failed_login(self, driver, base_url):
        driver.get(base_url)

        driver.find_element(By.NAME, "email").send_keys("wrong@example.com")
        driver.find_element(By.NAME, "password").send_keys("wrongpass")
        driver.find_element(By.CSS_SELECTOR, "button[type='submit']").click()

        message = WebDriverWait(driver, 10).until(
            EC.presence_of_element_located((By.ID, "message"))
        )
        assert "Invalid" in message.text
```

### Docker Compose for Testing

```yaml
# docker-compose.yml
version: "3.8"

services:
  app:
    image: nginx:alpine
    volumes:
      - ./app:/usr/share/nginx/html:ro
    ports:
      - "8080:80"

  selenium:
    image: selenium/standalone-chrome:latest
    ports:
      - "4444:4444"
      - "7900:7900"
    shm_size: 2g

  tests:
    image: python:3.11-slim
    working_dir: /tests
    volumes:
      - ./tests:/tests
    environment:
      - APP_URL=http://app:80
      - SELENIUM_URL=http://selenium:4444
    command: >
      bash -c "
        pip install -r requirements.txt &&
        pytest -v --tb=short
      "
    depends_on:
      - app
      - selenium
```

### GitHub Actions Workflow

```yaml
# .github/workflows/e2e.yml
name: E2E Tests

on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

jobs:
  e2e:
    runs-on: ubuntu-latest

    steps:
      - uses: actions/checkout@v4

      - name: Start services
        run: docker compose up -d app selenium

      - name: Wait for services
        run: |
          sleep 10
          curl -f http://localhost:8080 || exit 1

      - name: Run E2E tests
        run: docker compose run --rm tests

      - name: View browser (on failure)
        if: failure()
        run: |
          echo "View browser at http://localhost:7900 (password: secret)"
          docker compose logs selenium

      - name: Cleanup
        if: always()
        run: docker compose down
```

---

## Best Practices

### 1. Use Page Object Model

```python
# pages/login_page.py
class LoginPage:
    def __init__(self, driver):
        self.driver = driver
        self.url = "/login"

    # Locators
    EMAIL_INPUT = (By.NAME, "email")
    PASSWORD_INPUT = (By.NAME, "password")
    SUBMIT_BTN = (By.CSS_SELECTOR, "button[type='submit']")
    ERROR_MSG = (By.CLASS_NAME, "error")

    def navigate(self):
        self.driver.get(self.url)
        return self

    def login(self, email, password):
        self.driver.find_element(*self.EMAIL_INPUT).send_keys(email)
        self.driver.find_element(*self.PASSWORD_INPUT).send_keys(password)
        self.driver.find_element(*self.SUBMIT_BTN).click()
        return self

    def get_error_message(self):
        return self.driver.find_element(*self.ERROR_MSG).text

# In test:
def test_login(driver):
    login_page = LoginPage(driver)
    login_page.navigate().login("test@example.com", "password")
```

### 2. Use Headless Mode in CI

```python
options = webdriver.ChromeOptions()
options.add_argument("--headless")
options.add_argument("--no-sandbox")
options.add_argument("--disable-dev-shm-usage")
options.add_argument("--window-size=1920,1080")
```

### 3. Take Screenshots on Failure

```python
@pytest.hookimpl(tryfirst=True, hookwrapper=True)
def pytest_runtest_makereport(item, call):
    outcome = yield
    rep = outcome.get_result()

    if rep.when == "call" and rep.failed:
        driver = item.funcargs.get("driver")
        if driver:
            driver.save_screenshot(f"screenshots/{item.name}.png")
```

### 4. Use Explicit Waits

```python
# Bad - hardcoded sleep
time.sleep(5)

# Good - wait for condition
WebDriverWait(driver, 10).until(
    EC.element_to_be_clickable((By.ID, "submit"))
)
```

---

## 🏋️ Exercises

### Exercise 1: Test a Real Website

Write Selenium tests for:

1. Wikipedia search functionality
2. Verify the first result appears
3. Click and verify page title

### Exercise 2: Form Testing

Create tests for a form that:

1. Tests validation (empty fields, invalid email)
2. Tests successful submission
3. Takes screenshots on failure

### Exercise 3: CI Pipeline Integration

Create a complete CI/CD pipeline that:

1. Builds the application
2. Deploys to a test environment
3. Runs Selenium tests
4. Reports results

---

## Next Steps

Now let's put everything together with hands-on labs:

👉 [Hands-on Labs](./05-hands-on-labs.md)

---

## 📚 Resources

- [Selenium Documentation](https://www.selenium.dev/documentation/)
- [Selenium with Python](https://selenium-python.readthedocs.io/)
- [Selenium Docker Images](https://github.com/SeleniumHQ/docker-selenium)
- [Page Object Model](https://www.selenium.dev/documentation/test_practices/encouraged/page_object_models/)
- [Cypress (Alternative)](https://www.cypress.io/) - Modern E2E testing
- [Playwright (Alternative)](https://playwright.dev/) - Cross-browser automation
