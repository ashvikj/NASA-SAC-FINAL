import React, { useState } from 'react';
import { DndProvider } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
import { ObjectInventory, type EarthObject } from './components/ObjectInventory';
import { MarsTerrainViewer } from './components/MarsTerrainViewer';
import { ObjectAnalyzer } from './components/ObjectAnalyzer';
import { GameStats } from './components/GameStats';
import { Button } from './components/ui/button';
import { Card } from './components/ui/card';
import { RotateCcw, Info } from 'lucide-react';

interface DroppedObject {
  object: EarthObject;
  position: { x: number; y: number };
  id: string;
}

export default function App() {
  const [droppedObjects, setDroppedObjects] = useState<DroppedObject[]>([]);
  const [selectedObject, setSelectedObject] = useState<EarthObject | null>(null);
  const [testedObjects, setTestedObjects] = useState<EarthObject[]>([]);
  const [selectedForTesting, setSelectedForTesting] = useState<EarthObject | null>(null);

  const handleObjectDropped = React.useCallback((object: EarthObject, position: { x: number; y: number }) => {
    const newDroppedObject: DroppedObject = {
      object,
      position,
      id: `${object.id}-${Date.now()}`,
    };

    setDroppedObjects(prev => [...prev, newDroppedObject]);
    setSelectedObject(object);
    
    // Add to tested objects if not already tested
    setTestedObjects(prev => {
      if (!prev.find(tested => tested.id === object.id)) {
        return [...prev, object];
      }
      return prev;
    });

    // Clear the selected for testing state
    setSelectedForTesting(null);

    // Announce to screen readers
    const announcement = `${object.name} has been tested on Mars terrain. Compatibility: ${object.marsCompatibility}`;
    const liveRegion = document.getElementById('live-announcements');
    if (liveRegion) {
      liveRegion.textContent = announcement;
      setTimeout(() => {
        liveRegion.textContent = '';
      }, 1000);
    }
  }, []);

  const handleObjectSelect = React.useCallback((object: EarthObject) => {
    setSelectedForTesting(object);
  }, []);

  const handleReset = () => {
    setDroppedObjects([]);
    setSelectedObject(null);
    setTestedObjects([]);
    setSelectedForTesting(null);
    
    // Announce reset to screen readers
    const liveRegion = document.getElementById('live-announcements');
    if (liveRegion) {
      liveRegion.textContent = 'Mission reset. All tested objects have been cleared.';
      setTimeout(() => {
        liveRegion.textContent = '';
      }, 2000);
    }
  };

  const handleCloseAnalyzer = React.useCallback(() => {
    setSelectedObject(null);
  }, []);

  return (
    <DndProvider backend={HTML5Backend}>
      <div className="min-h-screen" style={{ background: 'var(--background)' }}>
        {/* Screen Reader Announcements */}
        <div 
          id="live-announcements" 
          className="sr-only" 
          aria-live="polite" 
          aria-atomic="true"
        ></div>

        {/* Skip to main content link for keyboard users */}
        <a 
          href="#main-content" 
          className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 bg-cyan-600 text-white px-4 py-2 rounded-md z-50 focus:ring-2 focus:ring-white"
        >
          Skip to main content
        </a>

        {/* Reduced Animated Background Elements for better performance */}
        <div className="fixed inset-0 overflow-hidden pointer-events-none" aria-hidden="true">
          <div className="absolute top-10 left-10 w-2 h-2 bg-white rounded-full opacity-40"></div>
          <div className="absolute top-20 right-20 w-1 h-1 bg-blue-400 rounded-full opacity-40"></div>
        </div>

        {/* Header */}
        <header className="border-b border-white/20 bg-white/5 backdrop-blur-md" role="banner">
          <div className="container mx-auto px-4 py-6">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="mars-gradient bg-clip-text text-transparent">🚀 Mars Explorer Lab</h1>
                <p className="text-white/80 mt-1">
                  🪐 Test Earth objects on Jezero Crater and discover sustainable Mars alternatives
                </p>
              </div>
              <Button 
                onClick={handleReset} 
                className="bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 focus:ring-2 focus:ring-orange-400 focus:ring-offset-2 focus:ring-offset-transparent text-white border-none glow-animation"
                size="sm"
                aria-label="Reset mission - clear all tested objects and start over"
              >
                <RotateCcw className="h-4 w-4 mr-2" aria-hidden="true" />
                Reset Mission
              </Button>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main id="main-content" className="container mx-auto px-4 py-6" role="main">
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            {/* Left Panel - Object Inventory */}
            <aside className="lg:col-span-1" role="complementary" aria-label="Earth Objects Inventory">
              <div className="glass-card rounded-xl p-1 glow-animation">
                <ObjectInventory onObjectSelect={handleObjectSelect} testedObjects={testedObjects} />
              </div>
            </aside>

            {/* Center Panel - Mars Terrain */}
            <section className="lg:col-span-2" aria-label="Mars Testing Area">
              <div className="glass-card rounded-xl p-1 mb-4">
                <MarsTerrainViewer 
                  onObjectDropped={handleObjectDropped}
                  droppedObjects={droppedObjects}
                  selectedForTesting={selectedForTesting}
                />
              </div>
              
              {/* Game Instructions */}
              <div className="glass-card rounded-xl p-4 space-gradient" role="region" aria-labelledby="mission-objectives">
                <div className="flex items-start space-x-3">
                  <Info className="h-6 w-6 text-cyan-300 mt-0.5 flex-shrink-0 float-animation" aria-hidden="true" />
                  <div>
                    <h4 id="mission-objectives" className="font-medium mb-3 text-white">🎯 Mission Objectives</h4>
                    <ul className="text-sm space-y-2 text-white/90" role="list">
                      <li className="flex items-center space-x-2" role="listitem">
                        <span className="w-2 h-2 bg-cyan-400 rounded-full" aria-hidden="true"></span>
                        <span>🚀 Drag Earth objects from inventory to Mars terrain (or use Tab + Enter/Space)</span>
                      </li>
                      <li className="flex items-center space-x-2" role="listitem">
                        <span className="w-2 h-2 bg-orange-400 rounded-full" aria-hidden="true"></span>
                        <span>🔬 Analyze compatibility with harsh Mars conditions</span>
                      </li>
                      <li className="flex items-center space-x-2" role="listitem">
                        <span className="w-2 h-2 bg-purple-400 rounded-full" aria-hidden="true"></span>
                        <span>♻️ Discover sustainable recyclable alternatives</span>
                      </li>
                      <li className="flex items-center space-x-2" role="listitem">
                        <span className="w-2 h-2 bg-green-400 rounded-full" aria-hidden="true"></span>
                        <span>🏆 Find the most Mars-ready objects for colonization!</span>
                      </li>
                    </ul>
                  </div>
                </div>
              </div>
            </section>

            {/* Right Panel - Analysis and Stats */}
            <aside className="lg:col-span-1 space-y-6" role="complementary" aria-label="Game Statistics and Analysis">
              {/* Game Stats */}
              <div className="glass-card rounded-xl p-1">
                <GameStats testedObjects={testedObjects} />
              </div>
              
              {/* Object Analysis */}
              <div className="glass-card rounded-xl p-1">
                <ObjectAnalyzer 
                  selectedObject={selectedObject}
                  onClose={handleCloseAnalyzer}
                />
              </div>
            </aside>
          </div>
        </main>
      </div>
    </DndProvider>
  );
}