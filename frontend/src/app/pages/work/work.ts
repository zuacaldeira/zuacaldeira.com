import { Component, computed, inject } from '@angular/core';
import { SectionHeader } from '../../common/section-header/section-header';
import { ProjectCard } from './project-card/project-card';
import { PROJECTS } from '../../data/projects';
import { I18nService } from '../../services/i18n.service';

@Component({
  selector: 'app-work',
  imports: [SectionHeader, ProjectCard],
  templateUrl: './work.html',
  styleUrl: './work.css',
})
export class Work {
  readonly t = inject(I18nService).translations;
  readonly projects = computed(() =>
    PROJECTS.map((project, i) => ({
      ...project,
      description: this.t().projects[i]?.description ?? project.description,
    }))
  );
}
