import React from 'react';

// Two shared sentences, each one unbroken string so translated pages can look it up whole.
// "measured" sits beside a saved app result. "images" sits beside captures of the earlier drawings.
export const drawingCorrection = {
  measured: 'The practice drawings were corrected on December 25, 2026. The measured dimensions did not change, but the corrected files have not been measured in the app again.',
  images: 'The sample drawings were corrected on December 25, 2026. App screenshots, videos and saved review files show the earlier versions.'
};

export default function DrawingCorrectionNote({ kind = 'measured', className = 'takeoff-small' }) {
  return <p className={className} data-drawing-correction={kind}>{drawingCorrection[kind]}</p>;
}
