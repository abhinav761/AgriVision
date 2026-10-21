# Design References

This document tracks high-quality visual and interaction patterns to inform the AgriVision AI identity. We extract principles, not assets.

## Reference 1: Teiko Labs (Biotech/Cytometry)
URL: https://teiko-labs.com/data/dashboard

Study:
- **Typography**: High-contrast, clean sans-serif. Bold headings for immediate cognitive anchoring.
- **Layout**: Vertical storytelling. It guides the user through "What's changing?" $\rightarrow$ "Is it real?" $\rightarrow$ "What does it mean?".
- **Spacing**: Generous margins between distinct analytical sections to prevent data overwhelm.
- **Navigation**: Simple, linear flow with clear entry points to detailed views.
- **Information Hierarchy**: Strong use of "summary $\rightarrow$ evidence $\rightarrow$ interpretation" (Table $\rightarrow$ Plot $\rightarrow$ AI Annotation).
- **Interaction**: One-click transitions from a summary table to the underlying evidence plot.
- **Animation**: Subtle, purpose-driven transitions.
- **Responsive Behavior**: High-density data presented in a way that remains legible.
- **Visual Restraint**: Avoids decorative elements; the data (plots/tables) is the primary visual.

**AgriVision AI Lesson**: Use a "Verdict $\rightarrow$ Evidence $\rightarrow$ Action" hierarchy. Don't just show a prediction; show the confidence, the visual evidence (Grad-CAM), and the recommended action in a logical sequence.

**Do NOT Copy**: The specific biotech marketing layout or the "Artificial Immunologist" branding.

---

## Reference 2: Appsilon (Cell Analysis/Nature Bio)
URL: https://www.appsilon.com/post/interactive-cell-analysis

Study:
- **Typography**: Professional, academic-grade typography.
- **Layout**: Dashboard-centric. Combines a high-level overview (UMAP plot) with an instant-detail view (microscopy images).
- **Spacing**: Tight, efficient use of space for expert users who need multiple data points in one view.
- **Navigation**: Interactive plot as the primary navigation tool (Click point $\rightarrow$ See image).
- **Information Hierarchy**: Global $\rightarrow$ Local. The UMAP provides the global context; the image provide the local truth.
- **Interaction**: Real-time interaction with massive datasets. Seamless switching between overview and detailed views.
- **Animation**: Fast, responsive transitions.
- **Responsive Behavior**: Focused on high-resolution screens for scientific analysis.
- **Visual Restraint**: Uses color strictly for data classification (UMAP clusters), not for decoration.

**AgriVision AI Lesson**: The "Interactive Map/Plot $\rightarrow$ Detailed Image" pattern is perfect for history and dataset exploration. Use high-performance interaction for image browsing.

**Do NOT Copy**: The specific UMAP implementation or the "Nature Biotechnology" academic styling.

---

## Reference 3: SPC Data Explorer (Phenotypic Screening)
URL: https://github.com/FrancisCrickInstitute/spc-data-explorer

Study:
- **Typography**: Technical, utilitarian.
- **Layout**: Functional dashboard with a strong control panel (left/top) and a large visualization area.
- **Spacing**: Grid-based, focused on alignment of control inputs.
- **Navigation**: Filter-driven. The UI changes based on the selected pipeline or compound.
- **Information Hierarchy**: Control $\rightarrow$ Visualization $\rightarrow$ Metadata.
- **Interaction**: Hover-previews for thumbnails. This allows rapid scanning without full-page navigation.
- **Animation**: Functional, minimal.
- **Responsive Behavior**: Desktop-optimized for research work.
- **Visual Restraint**: Purely functional. No "fluff".

**AgriVision AI Lesson**: Implement "Hover-Previews" for image results. When scanning through history or recommendations, a quick hover-thumbnail prevents unnecessary clicking.

**Do NOT Copy**: The specific "pipeline" terminology or the raw Dash/Plotly default look.

---

## Reference 4: GNPS Dashboard (Mass Spectrometry)
URL: https://gnpslcms.ucsd.edu

Study:
- **Typography**: Clean, readable, focuses on accessibility.
- **Layout**: Collaborative and shareable. The state is encoded in the URL.
- **Spacing**: Balanced. High data density but maintains breathing room.
- **Navigation**: Deep-linking. Users can share an exact view/zoom state.
- **Information Hierarchy**: Tool-based. The UI provides a set of "analysis tools" to act upon the data.
- **Interaction**: Synchronous collaboration (leader-follower mode).
- **Animation**: State-driven transitions.
- **Responsive Behavior**: Designed for remote research.
- **Visual Restraint**: Clinical and precise.

**AgriVision AI Lesson**: Use URL-state encoding for analysis. If a user finds a specific disease pattern, they should be able to share that exact view/zoom with another expert via a link.

**Do NOT Copy**: The collaborative "leader-follower" mode unless specifically requested.

---

## Reference 5: BrCris (National Research Info)
URL: https://ridi.ibict.br/

Study:
- **Typography**: Modern, institutional, authoritative.
- **Layout**: Multi-layer interface (Search $\rightarrow$ Dashboard $\rightarrow$ Semantic Graph).
- **Spacing**: Modern whitespace usage, making large-scale national data feel manageable.
- **Navigation**: Dynamic filtering. The search results reshape in real-time.
- **Information Hierarchy**: Aggregated $\rightarrow$ Specific. National stats $\rightarrow$ Individual researcher profiles.
- **Interaction**: Graph-based navigation (Co-authorship networks).
- **Animation**: Smooth transitions between filter states.
- **Responsive Behavior**: High adaptability across different data views.
- **Visual Restraint**: Uses a professional, muted palette.

**AgriVision AI Lesson**: Use "Dynamic Filtering" for the history and crop recommendation views. Users should be able to filter by "Date", "Crop Type", or "Confidence" and see the UI update instantly.

**Do NOT Copy**: The specific "national infrastructure" branding or the chord diagrams.
