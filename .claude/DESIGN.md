# AgriVision AI Design System

## 1. Product Visual Identity
AgriVision AI is a professional-grade agricultural intelligence tool. It must feel **scientific, trustworthy, and precise**, yet accessible to farmers and researchers. It avoids "generic AI" tropes (floating blobs, purple gradients) in favor of a "Modern Agronomy" aesthetic.

## 2. Target Users
- Professional Farmers
- Agricultural Researchers
- Agronomists
- Students of Agriculture

## 3. Product Personality
- **Precise**: Data-driven and accurate.
- **Reliable**: Stable and trustworthy.
- **Organic**: Rooted in nature but powered by technology.
- **Efficient**: Fast access to critical information.

## 4. Design Principles
- **Data First**: Information is the hero. Visuals support the data, not the other way around.
- **Clarity Over Decoration**: No meaningless gradients or decorative elements.
- **Natural Contrast**: Using colors that evoke nature but maintain high accessibility.
- **Intentional Motion**: Animations should feel like "reveals" or "transitions of state," not "decorations."

## 5. Typography System
- **Primary Font**: [To be defined - e.g., a clean Geometric Sans-Serif like Inter or Montserrat]
- **Secondary Font**: [To be defined - e.g., a highly readable System Sans for data]
- **Hierarchy**:
    - H1: Bold, commanding, high contrast.
    - H2: Clear, structural.
    - Body: Optimized for readability in outdoor/bright light conditions.
    - Data: Monospace or high-legibility sans for coordinates/values.

## 6. Color System
- **Primary (Growth)**: [Deep Emerald/Forest Green - e.g., #064e3b]
- **Secondary (Harvest)**: [Muted Gold/Amber - e.g., #d97706]
- **Neutral (Soil/Stone)**: [Slate/Stone grays for structure]
- **Semantic**:
    - Error: [Deep Red]
    - Success: [Vibrant Green]
    - Warning: [Warm Yellow]
- **Mode**: Full support for Light and Dark mode with deliberate contrast ratios.

## 7. Spacing System
- **Base Unit**: 4px (Scale: 4, 8, 16, 24, 32, 48, 64).
- **Philosophy**: Generous whitespace to reduce cognitive load during complex data analysis.

## 8. Border/Radius Philosophy
- **Radii**: Soft but structural. (e.g., 8px for components, 16px for containers, 24px for modals).
- **Borders**: Thin, subtle borders (1px) using semi-transparent neutrals. Avoid heavy outlines.

## 9. Shadows/Depth
- **Depth**: Low-elevation system.
- **Style**: Soft, diffused shadows (blur > spread) to create a feeling of layered paper/glass rather than floating plastic.

## 10. Grid/Layout Rules
- **Structure**: 12-column grid for desktop.
- **Alignment**: Strong vertical and horizontal rhythm.
- **Containers**: Max-width centered layouts for content; full-width for data-heavy dashboards.

## 11. Navigation Principles
- **Logic**: Flat hierarchy. Key features (Disease, Crop, Assistant) should be 1-click away.
- **Visuals**: Active states must be unmistakable.

## 12. Component Principles
- **Consistency**: Every button, input, and card must follow a strict template.
- **Stateful**: Every component must have defined states (Default, Hover, Focus, Disabled, Loading).

## 13. Button/Input/Form Principles
- **Buttons**: Primary = Solid Growth; Secondary = Outline; Tertiary = Text.
- **Inputs**: Clear labels, integrated validation, high-contrast focus states.

## 14. Empty States
- **Approach**: Helpful, not empty. Provide "How to start" instructions and a clear CTA.

## 15. Loading States
- **Style**: Shimmer/Skeleton screens for content; subtle spinners for actions. No full-page blocking loaders unless critical.

## 16. Error States
- **Approach**: Human-centric. Explain *what* happened and *how* to fix it.

## 17. Responsive Behavior
- **Priority**: Mobile-first for field use. Tablet for analysis. Desktop for management.
- **Adaptation**: Stacked layouts on mobile; multi-column on desktop.

## 18. Motion/Animation Principles
- **Timing**: 200ms-300ms.
- **Easing**: Standard ease-out.
- **Purpose**: Only to indicate state change or hierarchy. No "bounce" or "playful" effects.

## 19. Accessibility Principles
- **Contrast**: WCAG AA minimum.
- **Interactions**: Full keyboard navigation and ARIA labels.
- **Legibility**: High contrast text on all backgrounds.

## 20. Rules for Avoiding Generic AI UI
- **NO** purple/blue gradients as a default "AI" indicator.
- **NO** floating 3D blobs or decorative spheres.
- **NO** repetitive "3-column feature grid" on every page.
- **NO** generic "SaaS-style" rounded cards with soft blue shadows.
- **NO** excessive glassmorphism for its own sake.
- **YES** to data-dense, scientific, and nature-inspired professional interfaces.

## Design DNA Integration
The AgriVision AI identity is defined by the **"Modern Agronomist"** personality.
Refer to `.claude/DESIGN_DNA.md` for the detailed visual and interaction specification.

All UI implementation must prioritize the **Verdict $\rightarrow$ Evidence $\rightarrow$ Action** hierarchy.
