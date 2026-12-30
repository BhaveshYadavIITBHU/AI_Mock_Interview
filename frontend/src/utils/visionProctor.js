import * as tf from '@tensorflow/tfjs';
import * as cocoSsd from '@tensorflow-models/coco-ssd';

let cachedModel = null;
let isLoading = false;

/**
 * Loads and caches the COCO-SSD object detection model.
 * Uses WebGL backend if available, fallback to CPU.
 */
export async function loadVisionModel() {
  if (cachedModel) return cachedModel;
  if (isLoading) {
    // Wait for in-flight load
    while (isLoading) {
      await new Promise(r => setTimeout(r, 100));
    }
    return cachedModel;
  }

  isLoading = true;
  try {
    await tf.ready();
    cachedModel = await cocoSsd.load({
      base: 'lite_mobilenet_v2' // Fast, lightweight model ideal for browser proctoring
    });
    console.log('[Vision Proctor] COCO-SSD model initialized successfully.');
    return cachedModel;
  } catch (error) {
    console.error('[Vision Proctor] Failed to initialize model:', error);
    throw error;
  } finally {
    isLoading = false;
  }
}

/**
 * Analyzes a single video frame from the webcam.
 * Checks for:
 * 1. Absence of candidate (0 persons)
 * 2. Secondary individuals (> 1 person)
 * 3. Banned objects (cell phone, laptop, book)
 */
export async function analyzeFrame(model, videoElement) {
  if (!model || !videoElement || videoElement.readyState < 2) {
    return { status: 'STANDBY', personCount: 0, violations: [] };
  }

  try {
    const predictions = await model.detect(videoElement);
    
    // Filter high-confidence predictions (> 55%)
    const confident = predictions.filter(p => p.score >= 0.55);

    const personDetections = confident.filter(p => p.class === 'person');
    const personCount = personDetections.length;

    const violations = [];

    // 1. Person presence check
    if (personCount === 0) {
      violations.push({
        type: 'ABSENT',
        message: 'No candidate visible in camera view'
      });
    } else if (personCount > 1) {
      violations.push({
        type: 'MULTIPLE_PERSONS',
        message: `${personCount} people detected in frame`
      });
    }

    // 2. Gadget / Notes check
    for (const pred of confident) {
      if (pred.class === 'cell phone') {
        violations.push({
          type: 'CELL_PHONE',
          message: 'Mobile device detected in frame'
        });
      } else if (pred.class === 'laptop') {
        violations.push({
          type: 'LAPTOP',
          message: 'Secondary laptop detected in frame'
        });
      } else if (pred.class === 'book') {
        violations.push({
          type: 'NOTES',
          message: 'External reference material detected'
        });
      }
    }

    return {
      status: violations.length > 0 ? 'VIOLATION' : 'CLEAR',
      personCount,
      violations,
      predictions: confident.map(p => ({ class: p.class, score: Math.round(p.score * 100) }))
    };
  } catch (err) {
    console.warn('[Vision Proctor] Detection error:', err);
    return { status: 'ERROR', personCount: 0, violations: [] };
  }
}
