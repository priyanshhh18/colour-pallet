"use client";
import React, { useState } from 'react';
import { 
  Lock, 
  Unlock, 
  Palette, 
  RefreshCw, 
  Copy, 
  Check, 
  Edit3, 
  X, 
  Save, 
  Info,
  Sparkles,
  History,
  Shuffle,
  Download,
  Heart,
  Trash2,
  Plus,
  Maximize2,
  Minimize2,
  ChevronUp,
  ChevronDown
} from 'lucide-react';

const ColorPaletteGenerator = () => {
  // Generate a random hex color
  const generateRandomColor = () => {
    return '#' + Math.floor(Math.random()*16777215).toString(16).padStart(6, '0');
  };

  // Initialize palette as empty, then set on client
  const [palette, setPalette] = useState([]);
  const [lockedColors, setLockedColors] = useState([]);
  const [paletteHistory, setPaletteHistory] = useState([]);
  const [activeHistoryIndex, setActiveHistoryIndex] = useState(0);

  // On mount, generate initial palette only on client
  React.useEffect(() => {
    if (palette.length === 0) {
      const initialPalette = Array(5).fill(null).map(() => generateRandomColor());
      setPalette(initialPalette);
      setLockedColors(Array(5).fill(false));
      setPaletteHistory([initialPalette]);
      setActiveHistoryIndex(0);
    }
    // eslint-disable-next-line
  }, []);
  const [editingIndex, setEditingIndex] = useState(null);
  const [customColor, setCustomColor] = useState('');
  const [colorError, setColorError] = useState('');
  const [copiedIndex, setCopiedIndex] = useState(null);
  const [favorites, setFavorites] = useState([]);
  const [isFullScreen, setIsFullScreen] = useState(false);
  const [controlsVisible, setControlsVisible] = useState(false);

  // Validate hex color
  const isValidHexColor = (color) => {
    const hexRegex = /^#?([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/;
    return hexRegex.test(color);
  };

  // Format hex color (ensure it has # prefix)
  const formatHexColor = (color) => {
    if (!color) return '';
    color = color.trim();
    if (!color.startsWith('#')) {
      color = '#' + color;
    }
    // Convert 3-digit hex to 6-digit
    if (color.length === 4) {
      color = '#' + color[1] + color[1] + color[2] + color[2] + color[3] + color[3];
    }
    return color.toUpperCase();
  };

  // Delete a color
  const deleteColor = (index) => {
    if (palette.length <= 1) {
      showToast("You must have at least one color!", "error");
      return;
    }
    
    const newPalette = palette.filter((_, i) => i !== index);
    const newLocked = lockedColors.filter((_, i) => i !== index);
    
    setPalette(newPalette);
    setLockedColors(newLocked);
    
    // Add to history
    const newHistory = [...paletteHistory.slice(0, activeHistoryIndex + 1), newPalette];
    setPaletteHistory(newHistory);
    setActiveHistoryIndex(newHistory.length - 1);
  };

  // Add a new color
  const addColor = () => {
    if (palette.length >= 10) {
      showToast("Maximum 10 colors allowed!", "error");
      return;
    }
    
    const newColor = generateRandomColor();
    const newPalette = [...palette, newColor];
    const newLocked = [...lockedColors, false];
    
    setPalette(newPalette);
    setLockedColors(newLocked);
    
    // Add to history
    const newHistory = [...paletteHistory.slice(0, activeHistoryIndex + 1), newPalette];
    setPaletteHistory(newHistory);
    setActiveHistoryIndex(newHistory.length - 1);
  };

  // Show toast notification
  const showToast = (message, type = "success") => {
    const toast = document.createElement('div');
    const bgColor = type === "error" ? "from-red-500 to-pink-500" : "from-green-500 to-emerald-500";
    toast.className = `fixed top-4 right-4 bg-gradient-to-r ${bgColor} text-white px-6 py-3 rounded-xl shadow-2xl z-[100] flex items-center gap-2 animate-slide-in`;
    toast.innerHTML = `
      ${type === "error" ? 
        '<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path></svg>' :
        '<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path></svg>'
      }
      ${message}
    `;
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 3000);
  };

  // Generate a new palette - FIXED: Ensure lockedColors array matches palette length
  const generateNewPalette = () => {
    // Ensure lockedColors array matches current palette length
    const adjustedLockedColors = [...lockedColors];
    while (adjustedLockedColors.length < palette.length) {
      adjustedLockedColors.push(false);
    }
    while (adjustedLockedColors.length > palette.length) {
      adjustedLockedColors.pop();
    }
    
    const newPalette = palette.map((color, index) => {
      return adjustedLockedColors[index] ? color : generateRandomColor();
    });
    
    setPalette(newPalette);
    setLockedColors(adjustedLockedColors);
    
    // Add to history
    const newHistory = [...paletteHistory.slice(0, activeHistoryIndex + 1), newPalette];
    setPaletteHistory(newHistory);
    setActiveHistoryIndex(newHistory.length - 1);
  };

  // Lock/unlock a color
  const toggleLock = (index) => {
    const newLocked = [...lockedColors];
    newLocked[index] = !newLocked[index];
    setLockedColors(newLocked);
  };

  // Copy color to clipboard
  const copyToClipboard = (color, index) => {
    navigator.clipboard.writeText(color);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  // Add to favorites
  const toggleFavorite = (color) => {
    if (favorites.includes(color)) {
      setFavorites(favorites.filter(c => c !== color));
    } else {
      setFavorites([...favorites, color]);
    }
  };

  // Start editing a color
  const startEditing = (index) => {
    setEditingIndex(index);
    setCustomColor(palette[index]);
    setColorError('');
  };

  // Cancel editing
  const cancelEditing = () => {
    setEditingIndex(null);
    setCustomColor('');
    setColorError('');
  };

  // Save custom color - FIXED: Don't revert to old palette
  const saveCustomColor = () => {
    const formattedColor = formatHexColor(customColor);
    
    if (!isValidHexColor(customColor)) {
      setColorError('Please enter a valid hex color (e.g., #FF5733 or FFF)');
      return;
    }

    // Use current palette, not historical one
    const newPalette = [...palette];
    newPalette[editingIndex] = formattedColor;
    setPalette(newPalette);
    
    // Ensure lockedColors matches palette length
    const newLocked = [...lockedColors];
    while (newLocked.length < newPalette.length) {
      newLocked.push(false);
    }
    while (newLocked.length > newPalette.length) {
      newLocked.pop();
    }
    setLockedColors(newLocked);
    
    // Add to history
    const newHistory = [...paletteHistory.slice(0, activeHistoryIndex + 1), newPalette];
    setPaletteHistory(newHistory);
    setActiveHistoryIndex(newHistory.length - 1);
    
    cancelEditing();
  };

  // Handle Enter key in input
  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      saveCustomColor();
    } else if (e.key === 'Escape') {
      cancelEditing();
    }
  };

  // Navigate history - FIXED: Reset lockedColors to match palette length
  const goToHistory = (index) => {
    const historicalPalette = paletteHistory[index];
    setPalette(historicalPalette);
    setActiveHistoryIndex(index);
    
    // Reset locked colors to match the historical palette length
    setLockedColors(Array(historicalPalette.length).fill(false));
    
    cancelEditing();
  };

  // Reset to initial state
  const resetPalette = () => {
    const newPalette = Array(5).fill(null).map(() => generateRandomColor());
    setPalette(newPalette);
    setLockedColors(Array(5).fill(false));
    
    const newHistory = [newPalette];
    setPaletteHistory(newHistory);
    setActiveHistoryIndex(0);
    cancelEditing();
  };

  // Export palette as CSS variables
  const exportPalette = () => {
    const cssVars = palette.map((color, i) => `  --color-${i + 1}: ${color};`).join('\n');
    const css = `:root {\n${cssVars}\n}`;
    navigator.clipboard.writeText(css);
    showToast("CSS Variables copied!");
  };

  // Toggle fullscreen
  const toggleFullScreen = () => {
    setIsFullScreen(!isFullScreen);
    if (!isFullScreen) {
      setControlsVisible(false);
    }
  };

  // Keyboard shortcuts
  React.useEffect(() => {
    const handleKeyboard = (e) => {
      if (editingIndex !== null) return;
      
      if (e.code === 'Space') {
        e.preventDefault();
        generateNewPalette();
      } else if (e.code === 'KeyF') {
        e.preventDefault();
        toggleFullScreen();
      } else if (e.code === 'Escape' && isFullScreen) {
        setIsFullScreen(false);
      }
    };

    window.addEventListener('keydown', handleKeyboard);
    return () => window.removeEventListener('keydown', handleKeyboard);
  }, [editingIndex, isFullScreen, palette, lockedColors]); // Added dependencies

  if (isFullScreen) {
    return (
      <div className="fixed inset-0 z-50 bg-black">
        {/* Fullscreen Color Display */}
        <div className={`grid ${palette.length <= 3 ? 'grid-cols-' + palette.length : palette.length <= 6 ? 'grid-cols-3 grid-rows-2' : 'grid-cols-5 grid-rows-2'} h-screen w-screen`}>
          {palette.map((color, index) => (
            <div 
              key={index}
              className="relative group"
              style={{ backgroundColor: color }}
            >
              {/* Color Info Overlay */}
              <div className="absolute inset-0 flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300">
                <span className="text-white text-4xl font-mono font-bold mb-6 drop-shadow-2xl">
                  {color}
                </span>
                <div className="flex gap-3">
                  <button 
                    onClick={() => copyToClipboard(color, index)}
                    className="px-6 py-3 bg-white/20 backdrop-blur-sm text-white rounded-xl hover:bg-white/30 transition-all flex items-center gap-2 border border-white/30"
                  >
                    {copiedIndex === index ? (
                      <>
                        <Check className="w-5 h-5" />
                        Copied!
                      </>
                    ) : (
                      <>
                        <Copy className="w-5 h-5" />
                        Copy
                      </>
                    )}
                  </button>
                  <button 
                    onClick={() => toggleLock(index)}
                    className={`px-6 py-3 ${
                      lockedColors[index] 
                        ? 'bg-gradient-to-r from-violet-500 to-purple-500 text-white' 
                        : 'bg-white/20 backdrop-blur-sm text-white hover:bg-white/30'
                    } rounded-xl transition-all flex items-center gap-2 border border-white/30`}
                  >
                    {lockedColors[index] ? <Lock className="w-5 h-5" /> : <Unlock className="w-5 h-5" />}
                  </button>
                </div>
              </div>
              
              {/* Lock indicator in corner */}
              {lockedColors[index] && (
                <div className="absolute top-4 right-4 p-2 bg-violet-500 rounded-full text-white">
                  <Lock className="w-4 h-4" />
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Fullscreen Controls */}
        <div className={`fixed bottom-0 left-0 right-0 bg-black/80 backdrop-blur-xl transition-transform duration-300 ${controlsVisible ? 'translate-y-0' : 'translate-y-full'}`}>
          <div className="p-6 flex justify-center gap-4">
            <button 
              onClick={generateNewPalette}
              className="px-6 py-3 bg-gradient-to-r from-violet-600 to-purple-600 text-white font-semibold rounded-xl hover:from-violet-700 hover:to-purple-700 transition-all flex items-center gap-2"
            >
              <Shuffle className="w-5 h-5" />
              Generate
            </button>
            <button 
              onClick={toggleFullScreen}
              className="px-6 py-3 bg-white/20 text-white font-semibold rounded-xl hover:bg-white/30 transition-all flex items-center gap-2 border border-white/30"
            >
              <Minimize2 className="w-5 h-5" />
              Exit Fullscreen
            </button>
          </div>
        </div>

        {/* Toggle Controls Button */}
        <button
          onClick={() => setControlsVisible(!controlsVisible)}
          className="fixed bottom-4 left-1/2 transform -translate-x-1/2 p-3 bg-white/20 backdrop-blur-sm text-white rounded-full hover:bg-white/30 transition-all"
        >
          {controlsVisible ? <ChevronDown className="w-6 h-6" /> : <ChevronUp className="w-6 h-6" />}
        </button>

        {/* Keyboard Shortcuts Info */}
        <div className="fixed top-4 right-4 text-white/60 text-sm bg-black/40 backdrop-blur-sm px-4 py-2 rounded-lg">
          Press <kbd className="px-2 py-1 bg-white/20 rounded mx-1">ESC</kbd> to exit • 
          <kbd className="px-2 py-1 bg-white/20 rounded mx-1">SPACE</kbd> to generate
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-violet-50 via-purple-50 to-pink-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto relative">
        {/* Header */}
        <div className="text-center mb-12 relative">
          <div className="inline-flex items-center justify-center p-2 bg-gradient-to-r from-violet-500 to-purple-500 rounded-2xl mb-6">
            <Palette className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-5xl font-black bg-gradient-to-r from-violet-600 to-pink-600 bg-clip-text text-transparent mb-4">
            Color Palette Generator
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Create, edit, and manage your perfect color palettes. Add or remove colors as needed.
          </p>
        </div>

        {/* Main Palette Card */}
        <div className="bg-white/80 backdrop-blur-xl rounded-3xl shadow-2xl overflow-hidden mb-8 border border-white/50">
          {/* Palette Display */}
          <div className={`grid ${palette.length <= 5 ? 'grid-cols-' + palette.length : 'grid-cols-5'} gap-0`}>
            {palette.map((color, index) => (
              <div 
                key={index}
                className="relative group h-80 transition-all duration-500 hover:scale-[1.02] hover:z-10"
                style={{ 
                  backgroundColor: color,
                  boxShadow: editingIndex === index ? 'inset 0 0 0 4px rgba(99, 102, 241, 0.5)' : ''
                }}
              >
                {editingIndex === index ? (
                  // Edit Mode
                  <div className="absolute inset-0 bg-white/95 backdrop-blur-md flex flex-col items-center justify-center p-4 z-20">
                    <div className="w-full max-w-xs space-y-4">
                      <div className="text-center">
                        <Edit3 className="w-8 h-8 text-violet-600 mx-auto mb-2" />
                        <label className="block text-sm font-semibold text-gray-700">
                          Custom Hex Color
                        </label>
                      </div>
                      <input
                        type="text"
                        value={customColor}
                        onChange={(e) => {
                          setCustomColor(e.target.value);
                          setColorError('');
                        }}
                        onKeyDown={handleKeyPress}
                        placeholder="#FF5733"
                        className="w-full px-4 text-black py-3 border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-violet-200 focus:border-violet-500 text-center font-mono text-lg transition-all"
                        autoFocus
                      />
                      {colorError && (
                        <p className="text-xs text-red-600 text-center flex items-center justify-center gap-1">
                          <X className="w-3 h-3" />
                          {colorError}
                        </p>
                      )}
                      <div className="flex gap-2">
                        <button
                          onClick={saveCustomColor}
                          className="flex-1 px-4 py-2 bg-gradient-to-r from-violet-600 to-purple-600 text-white font-medium rounded-xl hover:from-violet-700 hover:to-purple-700 transition-all flex items-center justify-center gap-2 shadow-lg"
                        >
                          <Save className="w-4 h-4" />
                          Save
                        </button>
                        <button
                          onClick={cancelEditing}
                          className="flex-1 px-4 py-2 bg-gray-100 text-gray-700 font-medium rounded-xl hover:bg-gray-200 transition-all flex items-center justify-center gap-2"
                        >
                          <X className="w-4 h-4" />
                          Cancel
                        </button>
                      </div>
                      {customColor && isValidHexColor(customColor) && (
                        <div className="space-y-2">
                          <div className="text-xs text-gray-500 text-center">Preview</div>
                          <div 
                            className="w-full h-12 rounded-xl border-2 border-gray-200 shadow-inner"
                            style={{ backgroundColor: formatHexColor(customColor) }}
                          />
                        </div>
                      )}
                    </div>
                  </div>
                ) : (
                  // Normal Display Mode
                  <>
                    {/* Hover Overlay */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-all duration-300">
                      <div className="absolute inset-0 flex flex-col items-center justify-center">
                        <span className="text-white font-mono text-lg font-bold mb-3 tracking-wider">
                          {color}
                        </span>
                        <button 
                          onClick={() => copyToClipboard(color, index)}
                          className="px-4 py-2 bg-white/20 backdrop-blur-sm text-white rounded-xl hover:bg-white/30 transition-all flex items-center gap-2 border border-white/30"
                        >
                          {copiedIndex === index ? (
                            <>
                              <Check className="w-4 h-4" />
                              Copied!
                            </>
                          ) : (
                            <>
                              <Copy className="w-4 h-4" />
                              Copy
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                    
                    {/* Action Buttons */}
                    <div className="absolute top-3 right-3 flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-all duration-300">
                      <button 
                        onClick={(e) => {
                          e.stopPropagation();
                          startEditing(index);
                        }}
                        className="p-2.5 rounded-xl bg-white/90 backdrop-blur-sm text-gray-700 hover:bg-white hover:scale-110 transition-all shadow-lg"
                        aria-label="Edit color"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button 
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleFavorite(color);
                        }}
                        className={`p-2.5 rounded-xl ${favorites.includes(color) ? 'bg-red-500 text-white' : 'bg-white/90 backdrop-blur-sm text-gray-700'} hover:scale-110 transition-all shadow-lg`}
                        aria-label="Add to favorites"
                      >
                        <Heart className={`w-4 h-4 ${favorites.includes(color) ? 'fill-current' : ''}`} />
                      </button>
                      <button 
                        onClick={(e) => {
                          e.stopPropagation();
                          deleteColor(index);
                        }}
                        className="p-2.5 rounded-xl bg-red-500/90 backdrop-blur-sm text-white hover:bg-red-600 hover:scale-110 transition-all shadow-lg"
                        aria-label="Delete color"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    
                    {/* Lock Button with indicator */}
                    <div className="absolute bottom-3 right-3">
                      <button 
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleLock(index);
                        }}
                        className={`p-2.5 rounded-xl ${
                          lockedColors[index] 
                            ? 'bg-gradient-to-r from-violet-500 to-purple-500 text-white shadow-xl' 
                            : 'bg-white/20 backdrop-blur-sm text-white hover:bg-white/30'
                        } transition-all hover:scale-110 border border-white/30`}
                        aria-label={lockedColors[index] ? "Unlock color" : "Lock color"}
                      >
                        {lockedColors[index] ? (
                          <Lock className="w-4 h-4" />
                        ) : (
                          <Unlock className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                    
                    {/* Color Label */}
                    <div className="absolute bottom-3 left-3">
                      <div className="px-3 py-1.5 bg-black/20 backdrop-blur-sm text-white font-mono text-sm rounded-lg border border-white/20">
                        {color}
                      </div>
                    </div>

                    {/* Lock indicator */}
                    {lockedColors[index] && (
                      <div className="absolute top-3 left-3">
                        <div className="p-1.5 bg-violet-500 rounded-full text-white">
                          <Lock className="w-3 h-3" />
                        </div>
                      </div>
                    )}
                  </>
                )}
              </div>
            ))}
            
            {/* Add Color Button */}
            {palette.length < 10 && (
              <div 
                className="relative group h-80 bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center cursor-pointer hover:from-violet-100 hover:to-purple-100 transition-all duration-500"
                onClick={addColor}
              >
                <div className="text-center">
                  <div className="p-4 bg-white/80 rounded-full mb-3 group-hover:scale-110 transition-transform">
                    <Plus className="w-8 h-8 text-gray-600 group-hover:text-violet-600" />
                  </div>
                  <p className="text-gray-600 font-medium group-hover:text-violet-600">Add Color</p>
                  <p className="text-xs text-gray-500 mt-1">Max 10 colors</p>
                </div>
              </div>
            )}
          </div>
          
          {/* Controls */}
          <div className="p-8 bg-gradient-to-b from-gray-50/50 to-white/50 backdrop-blur-sm border-t border-gray-100">
            <div className="flex flex-col lg:flex-row justify-between items-center gap-6">
              <div className="flex flex-wrap gap-3">
                <button 
                  onClick={generateNewPalette}
                  className="px-6 py-3 bg-gradient-to-r from-violet-600 to-purple-600 text-white font-semibold rounded-xl hover:from-violet-700 hover:to-purple-700 focus:outline-none focus:ring-4 focus:ring-violet-200 transition-all shadow-xl hover:shadow-2xl flex items-center gap-2 group"
                >
                  <Shuffle className="w-5 h-5 group-hover:rotate-180 transition-transform duration-500" />
                  Generate New
                </button>
                <button 
                  onClick={toggleFullScreen}
                  className="px-6 py-3 bg-gradient-to-r from-indigo-600 to-blue-600 text-white font-semibold rounded-xl hover:from-indigo-700 hover:to-blue-700 focus:outline-none focus:ring-4 focus:ring-indigo-200 transition-all shadow-xl hover:shadow-2xl flex items-center gap-2"
                >
                  <Maximize2 className="w-5 h-5" />
                  Fullscreen
                </button>
                <button 
                  onClick={resetPalette}
                  className="px-6 py-3 bg-white text-gray-700 font-semibold rounded-xl hover:bg-gray-50 focus:outline-none focus:ring-4 focus:ring-gray-200 transition-all shadow-md hover:shadow-lg flex items-center gap-2 border border-gray-200"
                >
                  <RefreshCw className="w-5 h-5" />
                  Reset
                </button>
                <button 
                  onClick={exportPalette}
                  className="px-6 py-3 bg-gradient-to-r from-emerald-500 to-teal-500 text-white font-semibold rounded-xl hover:from-emerald-600 hover:to-teal-600 focus:outline-none focus:ring-4 focus:ring-emerald-200 transition-all shadow-xl hover:shadow-2xl flex items-center gap-2"
                >
                  <Download className="w-5 h-5" />
                  Export CSS
                </button>
              </div>
              
              <div className="flex flex-col items-end gap-2">
                <div className="flex items-center gap-2 text-sm text-gray-600 bg-violet-50 px-4 py-2 rounded-xl">
                  <Info className="w-4 h-4 text-violet-600" />
                  <span>{palette.length} colors • {10 - palette.length} slots available</span>
                </div>
                <div className="text-xs text-gray-500">
                  Press <kbd className="px-2 py-1 bg-gray-200 rounded">F</kbd> for fullscreen • 
                  <kbd className="px-2 py-1 bg-gray-200 rounded ml-1">Space</kbd> to generate
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Favorites Section */}
        {favorites.length > 0 && (
          <div className="bg-white/80 backdrop-blur-xl rounded-3xl shadow-2xl overflow-hidden mb-8 border border-white/50">
            <div className="p-6 bg-gradient-to-r from-red-50 to-pink-50 border-b border-red-100">
              <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                <Heart className="w-5 h-5 text-red-500 fill-current" />
                Favorite Colors
                <span className="text-sm font-normal text-gray-500 ml-2">
                  ({favorites.length} saved)
                </span>
              </h2>
            </div>
            <div className="p-6">
              <div className="flex flex-wrap gap-3">
                {favorites.map((color, index) => (
                  <div
                    key={index}
                    className="group relative"
                  >
                    <div
                      className="w-20 h-20 rounded-xl shadow-lg hover:scale-110 transition-all cursor-pointer border-2 border-white"
                      style={{ backgroundColor: color }}
                      onClick={() => copyToClipboard(color, `fav-${index}`)}
                    />
                    <button
                      onClick={() => toggleFavorite(color)}
                      className="absolute -top-2 -right-2 p-1 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity hover:scale-110"
                    >
                      <X className="w-3 h-3" />
                    </button>
                    <div className="absolute -bottom-6 left-1/2 transform -translate-x-1/2 text-xs font-mono text-gray-600 opacity-0 group-hover:opacity-100 transition-opacity">
                      {color}
                    </div>
                    {copiedIndex === `fav-${index}` && (
                      <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-green-500 text-white px-2 py-1 rounded-lg text-xs flex items-center gap-1">
                        <Check className="w-3 h-3" />
                        Copied
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
        
        {/* History Section */}
        <div className="bg-white/80 backdrop-blur-xl rounded-3xl shadow-2xl overflow-hidden border border-white/50">
          <div className="p-6 bg-gradient-to-r from-violet-50 to-purple-50 border-b border-violet-100">
            <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
              <History className="w-5 h-5 text-violet-600" />
              Palette History
              <span className="text-sm font-normal text-gray-500 ml-2">
                ({paletteHistory.length} palettes)
              </span>
            </h2>
          </div>
          
          <div className="p-6">
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {paletteHistory.slice(-15).map((pastPalette, index) => (
                <div 
                  key={index}
                  className={`group cursor-pointer rounded-xl overflow-hidden border-2 transition-all hover:scale-105 hover:shadow-xl ${
                    index === activeHistoryIndex 
                      ? 'border-violet-500 ring-4 ring-violet-200 shadow-xl' 
                      : 'border-gray-200 hover:border-violet-300'
                  }`}
                  onClick={() => goToHistory(index)}
                >
                  <div className="flex h-20">
                    {pastPalette.map((color, colorIndex) => (
                      <div 
                        key={colorIndex}
                        className="flex-1"
                        style={{ backgroundColor: color }}
                      />
                    ))}
                  </div>
                  <div className="py-2 bg-gradient-to-b from-gray-50 to-white text-center">
                    <span className="text-xs font-medium text-gray-600">
                      {pastPalette.length} colors
                    </span>
                    {index === activeHistoryIndex && (
                      <div className="text-xs text-violet-600 font-semibold flex items-center justify-center gap-1 mt-1">
                        <Sparkles className="w-3 h-3" />
                        Active
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* CSS for animations */}
      <style jsx>{`
        @keyframes blob {
          0% {
            transform: translate(0px, 0px) scale(1);
          }
          33% {
            transform: translate(30px, -50px) scale(1.1);
          }
          66% {
            transform: translate(-20px, 20px) scale(0.9);
          }
          100% {
            transform: translate(0px, 0px) scale(1);
          }
        }
        
        @keyframes slide-in {
          from {
            transform: translateX(100%);
            opacity: 0;
          }
          to {
            transform: translateX(0);
            opacity: 1;
          }
        }
        
        .animate-blob {
          animation: blob 7s infinite;
        }
        
        .animation-delay-2000 {
          animation-delay: 2s;
        }
        
        .animation-delay-4000 {
          animation-delay: 4s;
        }
        
        .animate-slide-in {
          animation: slide-in 0.3s ease-out;
        }
      `}</style>
    </div>
  );
};

export default ColorPaletteGenerator;