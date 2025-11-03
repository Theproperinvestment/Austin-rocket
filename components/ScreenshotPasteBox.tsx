
import React, { useCallback } from 'react';
import { TrashIcon } from './Icons';

interface ScreenshotPasteBoxProps {
  screenshots: string[];
  onScreenshotsChange: (screenshots: string[]) => void;
}

const ScreenshotPasteBox: React.FC<ScreenshotPasteBoxProps> = ({ screenshots, onScreenshotsChange }) => {

  const handlePaste = useCallback((event: React.ClipboardEvent<HTMLDivElement>) => {
    const items = event.clipboardData.items;
    let foundImage = false;
    for (let i = 0; i < items.length; i++) {
      if (items[i].type.indexOf('image') !== -1) {
        foundImage = true;
        const blob = items[i].getAsFile();
        if (blob) {
          const reader = new FileReader();
          reader.onload = (e) => {
            const base64 = e.target?.result as string;
            onScreenshotsChange([...screenshots, base64]);
          };
          reader.readAsDataURL(blob);
        }
      }
    }
    if (foundImage) {
        event.preventDefault();
    }
  }, [screenshots, onScreenshotsChange]);

  const removeScreenshot = (indexToRemove: number) => {
    onScreenshotsChange(screenshots.filter((_, index) => index !== indexToRemove));
  };

  return (
    <div>
      <label className="block text-sm font-medium text-gray-300 mb-1.5">Screenshots / Charts</label>
      <div 
        onPaste={handlePaste}
        className="w-full bg-gray-700 border-2 border-dashed border-gray-500 rounded-lg p-6 text-center cursor-text"
      >
        <p className="text-gray-400">Click here and paste (Ctrl+V) images.</p>
      </div>

      {screenshots.length > 0 && (
        <div className="mt-4 flex flex-col gap-4">
          {screenshots.map((src, index) => (
            <div key={index} className="relative group">
              <img src={src} alt={`Screenshot ${index + 1}`} className="w-full rounded-lg border-2 border-gray-600" />
              <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-60 transition-all flex items-center justify-center rounded-lg">
                <button
                  onClick={() => removeScreenshot(index)}
                  className="p-3 bg-red-600 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity transform scale-75 group-hover:scale-100"
                  aria-label="Remove screenshot"
                >
                  <TrashIcon className="w-6 h-6" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ScreenshotPasteBox;