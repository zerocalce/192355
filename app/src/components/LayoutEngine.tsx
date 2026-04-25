import React, { useEffect, useState, Profiler, ProfilerOnRenderCallback } from 'react';
import { motion } from 'framer-motion';
import { theme } from '../styles/theme';

interface LayoutEngineProps {
  children: React.ReactNode;
}

const onRenderCallback: ProfilerOnRenderCallback = (
  id, // the "id" prop of the Profiler tree that has just committed
  phase, // either "mount" (if the tree just mounted) or "update" (if it re-rendered)
  actualDuration, // time spent rendering the committed update
  baseDuration, // estimated time to render the entire subtree without memoization
  startTime, // when React began rendering this update
  commitTime, // when React committed this update
  interactions // the Set of interactions belonging to this update
) => {
  if (phase === 'mount' && actualDuration > 50) {
      console.warn(`[Performance] Initial render exceeded 50ms target: ${actualDuration}ms`);
  } else if (phase === 'update' && actualDuration > 16) {
      console.warn(`[Performance] Re-render exceeded 16ms target: ${actualDuration}ms`);
  } else {
      // In a real prod environment we might send this to datadog/sentry
      // console.log(`[Performance] ${phase} render time: ${actualDuration}ms`);
  }
};

export const LayoutEngine: React.FC<LayoutEngineProps> = ({ children }) => {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <Profiler id="LayoutEngine" onRender={onRenderCallback}>
        <div
        style={{
            display: 'grid',
            gridTemplateColumns: `repeat(${theme.grid.columns}, 1fr)`,
            gap: theme.grid.gap,
            padding: '24px',
            minHeight: '100vh',
            backgroundColor: theme.colors.background,
            color: theme.colors.text,
            fontFamily: theme.typography.fontFamily,
            // Procedurally-generated brushed metal texture shader effect
            backgroundImage: `
            linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px),
            linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px)
            `,
            backgroundSize: '20px 20px',
        }}
        >
        <style>
            {`
            .responsive-container {
                width: 100%;
                max-width: 800px;
                padding: 0 24px;
            }
            @media (max-width: ${theme.breakpoints.tablet}) {
                .responsive-container {
                    padding: 0 16px;
                }
            }
            @media (min-width: ${theme.breakpoints.desktop}) {
                .responsive-container {
                    max-width: 1024px;
                }
            }
            @media (min-width: ${theme.breakpoints.ultraWide}) {
                .responsive-container {
                    max-width: 1440px;
                }
            }
            `}
        </style>
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: mounted ? 1 : 0, y: mounted ? 0 : 20 }}
            transition={{ type: "spring", stiffness: 100, damping: 20 }}
            style={{
            gridColumn: '1 / -1',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: theme.colors.surface,
            borderRadius: '8px',
            boxShadow: '0 4px 6px rgba(0,0,0,0.3)',
            border: '1px solid rgba(255,255,255,0.1)',
            paddingTop: '32px',
            paddingBottom: '32px',
            }}
            // Keyboard navigation support
            tabIndex={0}
            aria-label="Machined Kinetic Agent Main Interface"
        >
            <h1 style={{ color: theme.colors.primary, margin: '0 0 16px 0' }}>
            Machined Kinetic Agent
            </h1>
            <div className="responsive-container">
                {children}
            </div>
        </motion.div>
        </div>
    </Profiler>
  );
};
