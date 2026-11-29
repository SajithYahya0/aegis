import { useLayoutEffect, useRef, useState, type ReactElement } from 'react';
import { Box, Paper, Stack, Typography } from '@mui/material';
import { formatCurrency } from '../shared/domain';

export function StickyPremiumSummary({ premium }: { premium: number }): ReactElement {
  const barRef = useRef<HTMLDivElement>(null);
  const [barHeight, setBarHeight] = useState(0);

  useLayoutEffect(() => {
    const bar = barRef.current;
    if (!bar || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(() => {
      setBarHeight(bar.getBoundingClientRect().height);
    });
    observer.observe(bar);
    return () => observer.disconnect();
  }, []);

  return (
    <>
      <Box sx={{ height: barHeight }} />
      <Paper
        ref={barRef}
        elevation={3}
        square
        sx={{ position: 'fixed', left: 0, right: 0, bottom: 0, zIndex: 1200, px: 3, py: 1.5 }}
      >
        <Stack
          direction="row"
          spacing={2}
          sx={{ alignItems: 'baseline', justifyContent: 'flex-end', flexWrap: 'wrap' }}
        >
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            Indicative annual premium
          </Typography>
          <Typography variant="h2">{formatCurrency(premium)}</Typography>
        </Stack>
      </Paper>
    </>
  );
}
