import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { Scene3D } from './components/Scene3D';
import { HeaderControls } from './components/HeaderControls';
import { SearchHero } from './components/SearchHero';
import { AgentPanels } from './components/AgentPanels';
import {
  generateAudit,
  generateCompetitors,
  generatePlatformPosts,
  generateVideoPrompt,
} from './data/mockData';
import { Competitor, PlatformPost, SearchInput, WorkflowStep } from './types';

export function App() {
  const [currentStep, setCurrentStep] = useState<WorkflowStep>(0);
  const [isAutoTour, setIsAutoTour] = useState(false);
  const [searchInput, setSearchInput] = useState<SearchInput>({
    query: 'https://xyzclothing.com',
    location: 'Hyderabad, India',
  });
  const [customNote, setCustomNote] = useState('');

  const competitors = useMemo(
    () => generateCompetitors(searchInput.query, searchInput.location),
    [searchInput.query, searchInput.location]
  );

  const [selectedCompetitor, setSelectedCompetitor] = useState<Competitor>(competitors[0]);
  useEffect(() => {
    setSelectedCompetitor(competitors[0]);
  }, [competitors]);

  const audit = useMemo(() => generateAudit(selectedCompetitor), [selectedCompetitor]);
  const prompt = useMemo(
    () => generateVideoPrompt(searchInput.query, selectedCompetitor, customNote),
    [searchInput.query, selectedCompetitor, customNote]
  );

  const [platformPosts, setPlatformPosts] = useState<PlatformPost[]>([]);
  const [isPublishing, setIsPublishing] = useState(false);

  useEffect(() => {
    setPlatformPosts(generatePlatformPosts(searchInput.query, selectedCompetitor, prompt));
  }, [searchInput.query, selectedCompetitor, prompt]);

  // Auto-Tour timer
  useEffect(() => {
    if (!isAutoTour) return;
    const interval = setInterval(() => {
      setCurrentStep((prev) => (prev < 5 ? ((prev + 1) as WorkflowStep) : 0));
    }, 4500);
    return () => clearInterval(interval);
  }, [isAutoTour]);

  const handleLaunch = (input: SearchInput) => {
    setSearchInput(input);
    setCurrentStep(1);
  };

  const handleReset = () => {
    setIsAutoTour(false);
    setCurrentStep(0);
    setCustomNote('');
    setPlatformPosts(generatePlatformPosts(searchInput.query, selectedCompetitor, prompt));
  };

  const handlePublishAll = () => {
    setIsPublishing(true);
    setPlatformPosts((prev) => prev.map((p) => ({ ...p, status: 'Scheduled' })));

    [0, 1, 2].forEach((idx) => {
      setTimeout(() => {
        setPlatformPosts((prev) =>
          prev.map((post, i) => (i === idx ? { ...post, status: 'Published' } : post))
        );
        if (idx === 2) setIsPublishing(false);
      }, (idx + 1) * 700);
    });
  };

  return (
    <div className="relative w-full h-screen overflow-hidden bg-[#050816]">
      {/* Full-Viewport 4D / 3D Canvas */}
      <Scene3D
        currentStep={currentStep}
        isAutoTour={isAutoTour}
        onSelectAgent={(step) => setCurrentStep(step)}
      />

      {/* Top Navigation & Auto-Tour Header */}
      <HeaderControls
        currentStep={currentStep}
        isAutoTour={isAutoTour}
        onToggleAutoTour={() => setIsAutoTour((v) => !v)}
        onPrev={() => setCurrentStep((s) => (s > 0 ? ((s - 1) as WorkflowStep) : 0))}
        onNext={() => setCurrentStep((s) => (s < 5 ? ((s + 1) as WorkflowStep) : 5))}
        onJumpToStep={(step) => setCurrentStep(step)}
        onReset={handleReset}
      />

      {/* Foreground Glassmorphic UI Overlay */}
      <main className="relative z-20 w-full h-full flex items-center justify-center pt-16 pb-6 pointer-events-none">
        <AnimatePresence mode="wait">
          {currentStep === 0 ? (
            <SearchHero key="hero" initialInput={searchInput} onLaunch={handleLaunch} />
          ) : (
            <AgentPanels
              key={`agent-${currentStep}`}
              currentStep={currentStep}
              query={searchInput.query}
              competitors={competitors}
              selectedCompetitor={selectedCompetitor}
              audit={audit}
              prompt={prompt}
              customNote={customNote}
              onChangeCustomNote={setCustomNote}
              onSelectCompetitor={setSelectedCompetitor}
              onAdvance={(step) => setCurrentStep(step)}
              platformPosts={platformPosts}
              onPublishAll={handlePublishAll}
              isPublishing={isPublishing}
            />
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}

export default App;
