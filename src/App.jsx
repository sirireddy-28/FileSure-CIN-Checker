import { useState } from 'react';
import Header from './components/Header.jsx';
import HeroSection from './components/HeroSection.jsx';
import InputSection from './components/InputSection.jsx';
import ResultsSection from './components/ResultsSection.jsx';
import HowItWorksSection from './components/HowItWorksSection.jsx';
import AboutSection from './components/AboutSection.jsx';
import Footer from './components/Footer.jsx';
import { parseInputLines, validateBatch } from './utils/validators.js';
import './App.css';

const EMPTY_SUMMARY = {
  total: 0,
  valid: 0,
  invalid: 0,
  warnings: 0,
  duplicates: 0,
};

const SAMPLE_NUMBERS = [
  'L17110MH1973PLC019786',
  'u72200tg2020ptc145448',
  'U72900TS2020PTC123456',
  'U72900KA2015PLC000000',
  'AAA-1234',
  'U72900DL2099PTC000123',
  'AAA-1234',
  'HELLO',
].join('\n');

function App() {
  const [inputText, setInputText] = useState('');
  const [results, setResults] = useState([]);
  const [summary, setSummary] = useState(EMPTY_SUMMARY);
  const [hasChecked, setHasChecked] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const lineCount = parseInputLines(inputText).length;
  const canClear = Boolean(
    inputText || hasChecked || results.length > 0 || errorMessage
  );

  function handleInputChange(value) {
    setInputText(value);
    if (errorMessage) {
      setErrorMessage('');
    }
  }

  function handleLoadSamples() {
    setInputText(SAMPLE_NUMBERS);
    setErrorMessage('');
  }

  function handleCheckNumbers() {
    const batch = validateBatch(inputText);

    if (batch.summary.total === 0) {
      setResults([]);
      setSummary(EMPTY_SUMMARY);
      setHasChecked(false);
      setErrorMessage('Please paste at least one CIN or LLPIN number first.');
      return;
    }

    setErrorMessage('');
    setResults(batch.results);
    setSummary(batch.summary);
    setHasChecked(true);
  }

  function handleClear() {
    setInputText('');
    setResults([]);
    setSummary(EMPTY_SUMMARY);
    setHasChecked(false);
    setErrorMessage('');
  }

  return (
    <div className="app-shell">
      <Header />

      <main className="main-content">
        <HeroSection />

        <InputSection
          inputText={inputText}
          onInputChange={handleInputChange}
          onCheck={handleCheckNumbers}
          onLoadSamples={handleLoadSamples}
          onClear={handleClear}
          lineCount={lineCount}
          canClear={canClear}
          errorMessage={errorMessage}
        />

        <ResultsSection
          results={results}
          summary={summary}
          hasChecked={hasChecked}
        />

        <HowItWorksSection />

        <AboutSection />
      </main>

      <Footer />
    </div>
  );
}

export default App;
