import { BreakpointObserver, Breakpoints } from '@angular/cdk/layout';
import { Component, inject } from '@angular/core';
import { Observable, map, shareReplay } from 'rxjs';
import { ZcNavMobile } from '../zc-nav-mobile/zc-nav-mobile';
import { ZcNavDesktop } from '../zc-nav-desktop/zc-nav-desktop';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-zc-page',
  imports: [CommonModule, ZcNavMobile, ZcNavDesktop],
  templateUrl: './zc-page.html',
  styleUrl: './zc-page.css',
})
export class ZcPage {
  private breakpointObserver = inject(BreakpointObserver);

  isHandset$: Observable<boolean> = this.breakpointObserver
    // Portrait tablets get the phone bar too: five menu pages do not fit the desktop bar at 768 px
    // (BLOG-SHELL-01, "The desktop header with five items" in docs/mockups/blog/blog-spec.md).
    .observe([Breakpoints.Handset, Breakpoints.TabletPortrait])
    .pipe(
      map((result) => result.matches),
      shareReplay()
    );
}
