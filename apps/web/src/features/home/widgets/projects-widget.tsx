import type { Project } from '@/shared/lib/content-types';
import { Section } from '@/shared/components/ui/section';
import { ProjectMap } from '../ui/project-map';
import { ProjectsSkeleton } from '../ui/projects-skeleton';

interface ProjectsWidgetProps {
  id: string;
  title?: string;
  viewAllLabel?: string;
  projects?: Project[] | null;
}

export function ProjectsWidget({ id, title = '', viewAllLabel, projects }: ProjectsWidgetProps) {
  if (projects === undefined) return <ProjectsSkeleton />;
  if (projects === null || projects.length === 0) return null;

  return (
    <Section id={id} title={title} className="board-island projects-island">
      <ProjectMap projects={projects} viewAllLabel={viewAllLabel} />
    </Section>
  );
}
