# Unit Testing & Code Coverage

> 🎯 **Learning Objectives**:
>
> - Understand what unit testing is and why it matters for DevOps
> - Know the major testing frameworks: JUnit, nUnit
> - Learn about code coverage and SonarQube

---

## Why Testing in DevOps?

Remember the DevOps pipeline? Tests are the **safety net** that lets you deploy with confidence.

```
Code --> Build --> TEST --> Deploy --> Monitor
                     ^
               You are here!

Without tests:  "I think it works..."
With tests:     "I know it works."
```

> 💡 **The later you find a bug, the more expensive it is to fix.**

```
Bug Found During:          Cost to Fix:
-----------------          ------------
Coding (unit test)         $1
Build (integration test)   $10
QA/Staging                 $100
Production                 $1,000+
```

---

## Types of Tests

```
        +-------------------+
        |    E2E Tests      |  Few -- slow, expensive
        |    (Selenium)     |
        +-------------------+
        |  Integration      |  Some -- test components together
        |  Tests            |
        +-------------------+
        |                   |
        |   Unit Tests      |  Many -- fast, cheap, focused
        |                   |
        +-------------------+
          Test Pyramid
```

| Type            | What It Tests                | Speed   | Example                          |
| --------------- | ---------------------------- | ------- | -------------------------------- |
| **Unit**        | Single function/method       | ⚡ Fast  | "Does `add(2,3)` return 5?"      |
| **Integration** | Multiple components together | 🐢 Med  | "Does API call save to DB?"      |
| **E2E**         | Full user workflow           | 🐌 Slow | "Can a user sign up and log in?" |

---

## Unit Testing Frameworks

### JUnit (Java)

The most popular Java testing framework. Used by almost every Java project.

```java
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

public class CalculatorTest {

    @Test
    void testAddition() {
        Calculator calc = new Calculator();
        assertEquals(5, calc.add(2, 3));
    }

    @Test
    void testDivision() {
        Calculator calc = new Calculator();
        assertEquals(2, calc.divide(10, 5));
    }

    @Test
    void testDivisionByZero() {
        Calculator calc = new Calculator();
        assertThrows(ArithmeticException.class, () -> {
            calc.divide(10, 0);
        });
    }
}
```

**Run it:**

```bash
# With Maven
mvn test

# With Gradle
gradle test
```

### nUnit (.NET / C#)

The JUnit equivalent for .NET:

```csharp
using NUnit.Framework;

[TestFixture]
public class CalculatorTests
{
    [Test]
    public void Add_TwoNumbers_ReturnsSum()
    {
        var calc = new Calculator();
        Assert.AreEqual(5, calc.Add(2, 3));
    }

    [Test]
    public void Divide_ByZero_ThrowsException()
    {
        var calc = new Calculator();
        Assert.Throws<DivideByZeroException>(() => calc.Divide(10, 0));
    }
}
```

**Run it:**

```bash
dotnet test
```

### Quick Comparison

| Feature      | JUnit 5        | nUnit 3           |
| ------------ | -------------- | ----------------- |
| Language     | Java           | C# / .NET         |
| Test Marker  | `@Test`        | `[Test]`          |
| Assert Equal | `assertEquals` | `Assert.AreEqual` |
| Setup        | `@BeforeEach`  | `[SetUp]`         |
| Teardown     | `@AfterEach`   | `[TearDown]`      |

---

## Code Coverage

Code coverage measures **what percentage of your code is executed during tests**.

### What Gets Measured?

```java
public String greet(String name) {      // Line 1 ✅ (covered)
    if (name == null) {                  // Line 2 ✅ (covered)
        return "Hello, stranger!";       // Line 3 ❌ (NOT covered - no test for null!)
    }
    return "Hello, " + name + "!";      // Line 4 ✅ (covered)
}
```

**Coverage = 3/4 lines = 75%**

### Coverage Metrics

| Metric                 | What It Measures            |
| ---------------------- | --------------------------- |
| **Line Coverage**      | % of code lines executed    |
| **Branch Coverage**    | % of if/else branches taken |
| **Function Coverage**  | % of functions called       |
| **Statement Coverage** | % of statements executed    |

### What's "Good" Coverage?

```
0-30%:   [!!] Dangerous -- bugs lurking everywhere
30-60%:  [..] Meh -- critical paths might not be tested
60-80%:  [OK] Good -- solid for most projects
80-90%:  [++] Great -- aim for this
100%:    [??] Overkill -- doesn't mean no bugs!
```

> ⚠️ **100% coverage ≠ bug-free code.** You can cover every line but still miss edge cases. Coverage tells you what's NOT tested, not that what IS tested is correct.

---

## SonarQube — Code Quality Analysis

SonarQube is a platform that continuously inspects code quality.

### What SonarQube Analyzes

```
                      SonarQube Dashboard

  Bugs: 3               Vulnerabilities: 1
  Code Smells: 12       Coverage: 78.5%
  Duplications: 2.1%

  Quality Gate: PASSED

  +------------------------------------------------------+
  | New Code (last 30 days):                              |
  |   Coverage: 85%    Bugs: 0    Smells: 2 (warning)    |
  +------------------------------------------------------+
```

### Key SonarQube Concepts

| Concept           | Meaning                                             |
| ----------------- | --------------------------------------------------- |
| **Bug**           | Code that is demonstrably wrong                     |
| **Vulnerability** | Security issue that could be exploited              |
| **Code Smell**    | Code that works but is hard to maintain             |
| **Debt**          | Estimated time to fix all issues                    |
| **Quality Gate**  | Pass/fail criteria (e.g., "coverage must be > 80%") |

### How SonarQube Fits in the Pipeline

```
Developer pushes code
        |
CI Server builds & runs tests
        |
SonarQube Scanner analyzes code
        |
Results sent to SonarQube Server
        |
+------------------------------+
| Quality Gate Check           |
|                              |
|  Coverage > 80%?     YES     |
|  No new bugs?        YES     |
|  No vulnerabilities? YES     |
|  Duplications < 3%?  YES     |
|                              |
|  Result: PASSED              |
+------------------------------+
        |
Pipeline continues --> Deploy!
```

> ⚠️ **If the Quality Gate fails, the pipeline stops!** This ensures bad code never reaches production.

### Example: SonarQube in Jenkins

```groovy
// Jenkinsfile snippet
stage('Code Quality') {
    steps {
        withSonarQubeEnv('SonarQube') {
            sh 'mvn sonar:sonar'
        }
    }
}
stage('Quality Gate') {
    steps {
        waitForQualityGate abortPipeline: true
    }
}
```

---

## Putting It Together: Testing in DevOps

```
A developer writes a new feature
                |
Writes unit tests alongside code (TDD or after)
                |
git push --> CI pipeline triggers
                |
  1. Build -------------- OK
  2. Unit Tests -------- 47 passed, 0 failed
  3. Coverage ---------- 82% (threshold: 80%)
  4. SonarQube --------- Quality Gate PASSED
  5. Deploy to staging - OK
                |
            Ready for review & production!
```

---

## Quick Recap

| Concept       | Key Takeaway                                        |
| ------------- | --------------------------------------------------- |
| Unit Tests    | Test individual functions — fast, cheap, run often  |
| JUnit / nUnit | Standard testing frameworks for Java / .NET         |
| Code Coverage | Measures % of code executed by tests                |
| SonarQube     | Automated code quality analysis + quality gates     |
| Quality Gate  | Pass/fail check that blocks bad code from deploying |
