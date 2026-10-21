# AgriVision AI Design DNA

This document defines the unique visual and interaction identity of AgriVision AI, derived from professional scientific and agricultural data products.

## 1. Visual Personality
**The "Modern Agronomist"**.
The interface is not a "marketing site" or a "SaaS dashboard"; it is a **Professional Analytical Tool**. It feels like a digital laboratory: clinical, precise, and trustworthy, yet deeply connected to the organic nature of agriculture.

## 2. Typography Direction
- **The Anchor**: A strong, geometric sans-serif for headings (e.g., Inter or Montserrat). High weight, tight tracking.
- **The Utility**: A high-legibility system sans (e.g., SF Pro or Roboto) for body text. Optimized for readability in bright, outdoor field conditions.
- **The Data**: A clean, fixed-width or tabular-nums font for confidence scores and coordinates. This emphasizes the "scientific measurement" aspect of the product.

## 3. Color Direction
- **Primary (Growth)**: Deep, saturated Forest Greens (#064e3b). This replaces the "generic AI blue".
- **Secondary (Harvest)**: Muted Golds/Ambers (#d97706). Used sparingly for high-importance alerts or "Optimal" recommendations.
- **Neutral (Soil)**: A scale of Stone/Slate grays. Deep charcoals for text, soft stone for borders.
- **Semantic**:
    - *Warning*: Warm Orange (Caution/Observation).
    - *Error*: Deep Crimson (Disease/Danger).
    - *Success*: Vibrant Leaf Green (Healthy/Optimal).

## 4. Layout Philosophy
- **The Verdict-First Pattern**: The most important answer (e.g., "Disease Detected: Late Blight") is always the primary visual anchor.
- **The Evidence Trail**: Every AI result is immediately followed by the visual evidence (Grad-CAM heatmap) and the reasoning (AI explanation).
- **The Tool-Belt**: Secondary controls and filters are kept in a persistent, slim sidebar or top-bar, leaving the center of the screen for the "Evidence".

## 5. Information Density
- **Contextual Density**: High density for history and data tables (Expert view); low density for the "Current Result" (Actionable view).
- **Breathability**: Use generous whitespace between *distinct analytical steps*, not within a single component.

## 6. Imagery Direction
- **Authentic**: No stock photos of "farmers smiling at tablets".
- **Analytical**: Real plant imagery, microscopy, and thermal/spectral heatmaps.
- **Schematic**: Clean, vector-based agricultural diagrams instead of generic illustrations.

## 7. Data Visualization Direction
- **Evidence-Based**: Every plot or graph must have an axis and a legend. No "abstract" visualizations.
- **Confidence-Centric**: Use a specific visual language for "Confidence" (e.g., a precise percentage bar with a semantic color shift).

## 8. Interaction Direction
- **Direct Manipulation**: Clicking a result $\rightarrow$ Zooming into the image evidence.
- **Low-Friction Scanning**: Hover-previews for thumbnails in history views to prevent excessive page loads.
- **URL-State Persistence**: Every analysis state is shareable via the URL.

## 9. Motion Direction
- **State-Driven**: Animations are used only to signal a change in state (e.g., "Analyzing..." $\rightarrow$ "Result Found").
- **Surgical Precision**: Fast, linear or ease-out transitions. No "bouncing" or "playful" motions.

## 10. Component Philosophy
- **The "Analytical Card"**: Cards are structural containers for evidence, not decorative boxes. They use subtle 1px borders rather than heavy shadows.
- **Input-as-Tool**: Inputs are treated as "filters" or "parameters" for the AI, not just form fields.

## 11. Desktop vs Mobile Philosophy
- **Desktop**: Full "Laboratory" experience. Multi-column analysis, deep-dive history.
- **Mobile**: The "Field Tool". Focused on: Capture $\rightarrow$ Instant Verdict $\rightarrow$ Action. High-contrast for outdoor use.

---

## Anti-AI Patterns (REJECTED)
To avoid looking like a generic AI-generated frontend, AgriVision AI **strictly rejects**:
- **NO** purple/blue "AI" gradients.
- **NO** floating 3D blobs, sparkles, or decorative "AI" spheres.
- **NO** repetitive "Three-Card Feature" grids.
- **NO** excessive glassmorphism (only used for top-level navigation headers).
- **NO** generic "AI-Powered" badges or marketing buzzwords.
- **NO** excessive rounded corners (keeping radii structural, not "bubbly").
- **NO** default shadcn "out-of-the-box" appearance.
