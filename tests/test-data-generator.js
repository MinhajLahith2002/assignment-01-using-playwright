// tests/test-data-generator.js
const fs = require('fs');
const path = require('path');
const { positiveTestCases, negativeTestCases, uiTestCase } = require('./thanglish-tamil.spec.js');

class TestDataGenerator {
  constructor() {
    this.basePath = './test-data';
    this.createDirectories();
  }

  createDirectories() {
    const dirs = ['positive', 'negative', 'reports', 'screenshots'];
    dirs.forEach(dir => {
      const fullPath = path.join(this.basePath, dir);
      if (!fs.existsSync(fullPath)) {
        fs.mkdirSync(fullPath, { recursive: true });
      }
    });
  }

  generateExcelCSV() {
    let csv = 'TC ID,Test case name,Input length type,Input,Expected output,Actual output,Status,Accuracy justification/ Description of issue type,What is covered by the test\n';
    
    // Add positive test cases
    positiveTestCases.forEach(tc => {
      csv += `"${tc.id}","${tc.name}","${tc.length}","${tc.input}","${tc.expected}",,,,"${tc.coverage}"\n`;
    });
    
    // Add negative test cases
    negativeTestCases.forEach(tc => {
      const justification = tc.name.includes('Incorrect') ? 'Incorrect Thanglish spelling causes improper conversion' :
                          tc.name.includes('Special') ? 'Special characters not intended for transliteration' :
                          tc.name.includes('Multiple') ? 'Excessive spacing may affect word segmentation' :
                          'Edge case testing system robustness';
      
      csv += `"${tc.id}","${tc.name}","${tc.length}","${tc.input}","${tc.expected}",,,,"${justification}","${tc.coverage}"\n`;
    });
    
    // Add UI test case
    csv += `"${uiTestCase.id}","${uiTestCase.name}","${uiTestCase.length}","${uiTestCase.input}","${uiTestCase.expected}",,,,"UI functionality test","${uiTestCase.coverage}"\n`;
    
    const csvPath = path.join(this.basePath, 'test-cases.csv');
    fs.writeFileSync(csvPath, csv, 'utf8');
    console.log(`CSV file generated: ${csvPath}`);
  }

  generateTestSummary() {
    const summary = {
      generatedDate: new Date().toISOString(),
      totalTestCases: positiveTestCases.length + negativeTestCases.length + 1,
      breakdown: {
        positive: positiveTestCases.length,
        negative: negativeTestCases.length,
        ui: 1
      },
      byLength: {
        short: positiveTestCases.filter(tc => tc.length === 'S').length + 
               negativeTestCases.filter(tc => tc.length === 'S').length,
        medium: positiveTestCases.filter(tc => tc.length === 'M').length + 
                negativeTestCases.filter(tc => tc.length === 'M').length,
        long: positiveTestCases.filter(tc => tc.length === 'L').length
      },
      testCases: [...positiveTestCases, ...negativeTestCases, uiTestCase].map(tc => ({
        id: tc.id,
        name: tc.name,
        type: tc.id.startsWith('Pos_Fun') ? 'Positive Functional' : 
              tc.id.startsWith('Neg_Fun') ? 'Negative Functional' : 'UI',
        length: tc.length
      }))
    };

    const jsonPath = path.join(this.basePath, 'reports', 'test-summary.json');
    fs.writeFileSync(jsonPath, JSON.stringify(summary, null, 2), 'utf8');
    
    // Also create text summary
    const textSummary = `THANGLISH TO TAMIL TEST SUITE SUMMARY
===============================
Generated: ${new Date().toLocaleString()}
Total Test Cases: ${summary.totalTestCases}
- Positive Functional: ${summary.breakdown.positive}
- Negative Functional: ${summary.breakdown.negative}
- UI Tests: ${summary.breakdown.ui}

Length Distribution:
- Short (≤30 chars): ${summary.byLength.short}
- Medium (31-299 chars): ${summary.byLength.medium}
- Long (≥300 chars): ${summary.byLength.long}

Test Coverage:
1. Sentence structures (simple, compound, complex)
2. Daily language usage
3. Word combinations and phrase patterns
4. Grammatical forms
5. Input length variation
6. Mixed language content
7. Punctuation and formatting
8. Informal language handling
9. UI functionality

Note: Expected outputs are based on standard Thanglish to Tamil transliteration rules.
Actual outputs may vary based on the specific implementation of tamil.changathi.com.`;
    
    const textPath = path.join(this.basePath, 'reports', 'summary.txt');
    fs.writeFileSync(textPath, textSummary, 'utf8');
    
    console.log(`Test summary generated in ${this.basePath}/reports/`);
  }
}

// Run generator
const generator = new TestDataGenerator();
generator.generateExcelCSV();
generator.generateTestSummary();

module.exports = TestDataGenerator;