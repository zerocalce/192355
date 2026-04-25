# Machined Kinetic Agent

Machined Kinetic Agent is a production-grade technical agent interface system. It achieves industrial-precision engineering standards with a contemporary kinetic visual design.

## Architecture

*   **API Integration Layer (`src/api/GeminiClient.ts`)**: Resilient Google Gemini API client with LRU caching, request batching/debouncing, circuit breakers, and exponential backoff.
*   **Core Layout Engine (`src/components/LayoutEngine.tsx`)**: Precision-calibrated CSS Grid/Flexbox hybrid with "Machined Kinetic" styling, procedural brushed metal textures, and physics-based animations via Framer Motion.
*   **Prompt Pipeline (`src/core/PromptPipeline.ts`)**: Dynamic template compilation and sandboxed execution contexts.
*   **Capability Manager (`src/core/CapabilityManager.ts`)**: Extensible `majorCapabilities` architecture for hot-swappable feature modules.
*   **Security Guard (`src/core/SecurityGuard.ts`)**: Validates the `requestFramePermissions` array, ensuring it remains explicitly empty.

## Theming System

Theming is controlled via `src/styles/theme.ts`. It utilizes a high-contrast color palette meeting WCAG 2.1 AA accessibility standards (min 4.5:1 contrast).

### Modifying Theme
Update variables in `theme.ts` for real-time application across the layout engine. It relies on standard CSS properties but defines them via a centralized JavaScript object for simple integration with inline styles or styled-components.

## API Integration

To use the `GeminiClient`:
1. Provide a valid Gemini API key via the configuration object.
2. The client will automatically handle caching, rate-limiting (via debounced batching), and API resilience (circuit breakers).

```typescript
const client = new GeminiClient({ apiKey: process.env.GEMINI_API_KEY });
const result = await client.generateText("Analyze this architecture.");
```

## Production Deployment Procedures

### Environment Variables
Ensure the following variables are set in your production environment:
*   `REACT_APP_GEMINI_API_KEY`: Required for Gemini API access.

### CDN Configuration
When deploying (e.g., via Vercel, Netlify, AWS S3+CloudFront), configure your CDN to cache static assets aggressively while maintaining a `no-cache` policy for `index.html`.

### Monitoring
Implement monitoring solutions (e.g., Datadog, Sentry) to track:
1.  **React Profiler Metrics**: Monitor `<Profiler />` output for sub-50ms initial render times and <16ms re-render cycles.
2.  **API Health**: Track circuit breaker trips within the `GeminiClient`.

## Testing

Execute tests using Jest:
\`\`\`bash
npm run test
\`\`\`
Coverage goals are set to >90%, utilizing unit testing and UI snapshot capabilities.
