import { Component, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { SectionHeader } from '../../common/section-header/section-header';
import { RaceCard } from './race-card/race-card';
import { RACES } from '../../data/races';
import { Race } from '../../models/models';
import { I18nService } from '../../services/i18n.service';

@Component({
  selector: 'app-running',
  imports: [MatButtonModule, MatIconModule, SectionHeader, RaceCard],
  templateUrl: './running.html',
  styleUrl: './running.css',
})
export class Running {
  readonly t = inject(I18nService).translations;

  readonly upcomingRaces: readonly Race[] = RACES.filter((r) => r.upcoming);
  readonly completedRaces: readonly Race[] = RACES.filter((r) => !r.upcoming);
}
