# AgriVision AI UI Architecture Specification

This document translates the Design DNA and Reference research into a concrete structural blueprint. It defines the information architecture, screen specifications, and component hierarchy.

## 1. Information Architecture

### Primary Navigation (The Tool-Belt)
Persistent navigation that provides immediate access to core analytical tools.
- **Dashboard**: Home base, activity summary, and quick-start.
- **Disease Detection**: Image-based diagnostic tool.
- **Crop Recommendation**: Parameter-based suitability tool.
- **AI Assistant**: Knowledge retrieval and RAG-powered guidance.
- **Analysis History**: Archive of all past diagnostic and recommendation results.
- **Profile/Settings**: Account and appearance management.

### User Journeys
1. **Diagnostic Journey**: Landing $\rightarrow$ Disease Detection $\rightarrow$ Upload $\rightarrow$ Processing $\rightarrow$ Result $\rightarrow$ Evidence $\rightarrow$ Action.
2. **Optimization Journey**: Landing $\rightarrow$ Crop Recommendation $\rightarrow$ Parameter Input $\rightarrow$ Analysis $\rightarrow$ Result $\rightarrow$ AI Insight.
3. **Review Journey**: Landing $\rightarrow$ History $\rightarrow$ Filter $\rightarrow$ Historical Analysis Detail $\rightarrow$ Evidence Review.

---

## 2. Screen Specifications

### 2.1 Landing / Entry
- **Purpose**: Convert visitors to users; communicate the "Modern Agronomy" value proposition.
- **Primary Action**: "Get Started" (leads to Signup/Dashboard).
- **Layout**: Immersive, cinematic. A dominant 3D/Interactive background (Scene) with minimal, high-impact typography centered.
- **Responsive**: On mobile, transitions to a simplified vertical stack with a focus on the "Enter Application" CTA.

### 2.2 Authentication (Login/Signup)
- **Purpose**: Secure entry.
- **Primary Action**: Sign In / Continue with Google.
- **Layout**: Centered glassmorphic card.-
- **Hierarchy**:
    1. Brand Identity $\rightarrow$ 2. Mode Header $\rightarrow$ 3. Auth Form $\rightarrow$ 4. OAuth Option.
- **Responsive**: Full-width card on mobile with increased touch targets.

### 2.3 Main Dashboard
- **Purpose**: High-level activity overview and tool gateway.
- **Primary Action**: Launching a specific analysis tool.
- **Layout**:
    - **Header**: Personalized welcome and status.
    - **Stats Grid**: 3-column layout showing Total Analyses, Crop Recs, and Disease Scans.
    - **Tool Gateway**: Two large, high-contrast "Quick-Start" cards (Disease vs Crop).
    - **Recent Activity**: A list of the 5 most recent results with quick-links.
- **Responsive**: Stats grid stacks to 1 column on mobile. Tool gateway becomes a vertical list.

### 2.4 Disease Analysis (The Core Experience)
This is a multi-state screen.

**State A: Upload (Input)**
- **Purpose**: Collect the leaf image.
- **Layout**: Centered, large "Drop-Zone" with a dashed border.
- **Interaction**: Drag-and-drop or click-to-upload.

**State B: Processing (Transition)**
- **Purpose**: Communicate AI activity.
- **Layout**: Centered, minimalist. A pulsing Brain/Circuit icon with a progress indicator ("Scanning leaf venation...").

**State C: Result (The Verdict)**
- **Purpose**: Deliver the diagnosis with scientific credibility.
- **Information Hierarchy**:
    1. **The Verdict**: "Disease Detected: [Name]" (Primary Visual Anchor).
    2. **The Confidence**: Large percentage (e.g., 94%) with a semantic color bar.
    3. **The Evidence Trail**: The original image with the Grad-CAM heatmap overlay.
    4. **The Explanation**: AI-generated a-priori reasoning.
    5. **The Action**: Recommended treatment/next steps.
- **Layout**:
    - **Top**: Verdict and Confidence (Side-by-side).
    - **Center**: Dominant image viewer with heatmap toggle.
    - **Bottom**: Two-column layout: [AI Explanation] | [Actionable Advice].
- **Responsive**: On mobile, the Verdict and Confidence stack vertically. The image occupies the full width. Explanation and Action follow in a vertical stream.

### 2.5 Crop Recommendation
- **Purpose**: Find optimal crops based on parameters.
- **Primary Action**: "Analyze Soil".
- **Layout**:
    - **Input Section**: Two-column grid of numeric inputs (N, P, K, Temp, etc.).
    - **Result Section**: Center-aligned result. Large crop name $\rightarrow$ Suitability Score $\rightarrow$ AI Insight card.
- **Responsive**: Inputs stack into a single column on mobile.

### 2.6 Analysis History
- **Purpose**: Archive and review.
- **Primary Action**: Filtering results.
- **Layout**:
    - **Top**: Filter bar (Crop type, Date range, Confidence threshold).
    - **Main**: A data-dense table or grid of "Analysis Cards".
- **Card Detail**: Mini-thumbnail $\rightarrow$ Crop $\rightarrow$ Disease/Rec $\rightarrow$ Date $\rightarrow$ Confidence.
- **Interaction**: Clicking a card opens a full-page "Historical Analysis Detail" view (reusing the Result screen layout).

---

## 3. Visual Hierarchy & Reusable Patterns

### Visual Weight
- **PRIMARY**: Verdicts, Action Buttons, Confidence Scores.
- **SECONDARY**: Evidence images, AI Explanations, Filter headers.
- **TERTIARY**: Metadata, timestamps, borders, labels.

### Component Specifications
- **Analysis Verdict**: A high-contrast banner using `Primary (Growth)` for healthy and `Error (Crimson)` for disease.
- **Confidence Indicator**: A precise, thin progress bar with a percentage label, avoiding rounded "pill" styles in favor of a more technical look.
- **Evidence Viewer**: A dedicated image component with "Original" vs "Heatmap" toggle and a zoom capability.
- **Analytical Card**: 1px border, subtle background tint, no heavy shadows. Focus on content alignment over "card-like" aesthetics.

---

## 4. Component Hierarchy

- **Global**: `WorkspaceLayout`, `Navigation`, `ThemeProvider`, `AuthContext`.
- **Page-Level**: `AnalysisContainer`, `HistoryGrid`, `ProfileForm`.
- **Feature-Level**: `ImageUploader`, `ResultPanel`, `ConfidenceBar`, `ParameterInput`.
- **Primitives**: `Button`, `Input`, `Typography`, `Badge`, `LoadingSpinner`.

---

## 5. ASCII Wireframes

### Analysis Result Screen
```
+-----------------------------------------------------------+
| NAV |  [ Back to Dashboard ]             [ User Profile ] |
+-----+-----------------------------------------------------+
|                                                           |
|   VERDICT: [!] LATE BLIGHT DETECTED                       |
|   [======================== 94.2% =====================]  |
|                                                           |
|   +-----------------------+   +-------------------------+ |
|   |                       |   | DATA METADATA          | |
|   |                       |   | Plant: Potato           | |
|   |     EVIDENCE IMAGE    |   | Date: 2026-10-03        | |
|   |     (+ HEATMAP)       |   | Location: Sector 4      | |
|   |                       |   +-------------------------+ |
|   |                       |                               |
|   +-----------------------+                               |
|                                                           |
|   +-----------------------------------------------------+ |
|   | AI EXPLANATION             | RECOMMENDED ACTION     | |
|   | [ la l l l la l la l ]     | [ ! Treat with Fungi ] | |
|   | [ la l l la l la l la]     | [ ! Prune infected ]   | |
|   +-----------------------------------------------------+ |
+-----------------------------------------------------------+
```

### Dashboard
```
+-----------------------------------------------------------+
| NAV |  Welcome, Abhiram                                   |
+-----+-----------------------------------------------------+
|                                                           |
|   [ Total: 12 ]  [ Crops: 5 ]  [ Diseases: 7 ]            |
|                                                           |
|   +-----------------------+   +-------------------------+ |
|   |   CROP RECOMMENDATION  |   |   DISEASE DETECTION     | |
|   |   [ Analyze Soil ]    |   |   [ Upload Leaf ]       | |
|   +-----------------------+   +-------------------------+ |
|                                                           |
|   RECENT ACTIVITY                                         |
|   +-----------------------------------------------------+ |
|   | Date | Type | Result | Confidence | Action          | |
|   |------+------+--------+------------+------------------| |
|   | 10/3 | Dis  | Blight | 94%        | [ View ]         | |
|   | 10/2 | Crop | Maize  | 88%        | [ View ]         | |
|   +-----------------------------------------------------+ |
+-----------------------------------------------------------+
```

---

## 6. Implementation Sequence

1.  **Design Tokens**: Define the exact colors, typography, and spacing in Tailwind config.
2.  **Application Shell**: Finalize the `WorkspaceLayout` and `Navigation` with the "Tool-Belt" feel.
3.  **Foundational Primitives**: Build the high-contrast buttons, inputs, and the `ConfidenceBar`.
4.  **The Analysis Workflow**:
    - Implement `ImageUploader` $\rightarrow$ `ProcessingState`.
    - Implement `ResultPanel` (Verdict $\rightarrow$ Evidence $\rightarrow$ Action).
5.  **Crop Recommendation**: Implement the parameter grid and suitability result.
6.  **History & Archive**: Implement the `HistoryGrid` and `AnalysisDetail` views.
7.  **Secondary Screens**: Profile and Settings.
8.  **Responsive Refinement**: Field-tool optimization for mobile.
9.  **Visual QA**: Screenshot-based verification against `DESIGN.md`.
