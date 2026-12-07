import { Component, inject } from '@angular/core';
import { LanguageService } from '../../core/services/language.service';

@Component({
  selector: 'app-language-switcher',
  standalone: true,
  template: `
    <select
      class="language-select"
      [value]="languageService.language()"
      (change)="changeLanguage($event)"
      aria-label="Language"
    >
      <option value="vi">Tiếng Việt</option>
      <option value="en">English</option>
    </select>
  `,
  styles: [
    `
      .language-select {
        min-height: 36px;
        padding: 6px 10px;
        border: 1px solid var(--input-border, #d0d5dd);
        border-radius: 8px;
        background: var(--surface, #fff);
        color: var(--text-primary, #172033);
        font: inherit;
      }
    `,
  ],
})
export class LanguageSwitcherComponent {
  readonly languageService = inject(LanguageService);

  changeLanguage(event: Event): void {
    const language = (event.target as HTMLSelectElement).value;
    if (language === 'vi' || language === 'en') {
      this.languageService.applyLanguage(language);
    }
  }
}
