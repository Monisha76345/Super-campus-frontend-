import React from 'react';

import { ProjectsScreen } from '@/features/projects';
import { ScreenContainer } from '@/layouts';

export default function ProjectsRoute() {
  return (
    <ScreenContainer scrollable={false} variant="glass">
      <ProjectsScreen />
    </ScreenContainer>
  );
}
