import { Component, OnInit } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { ComponentModule } from './component/component.module';
import { NgIf } from '@angular/common';
import { inject } from '@angular/core';
import { ThemeService } from './core/services/theme.service';
import { LanguageService } from './core/services/language.service';

@Component({
  selector: 'app-root',
  imports: [RouterLink, RouterLinkActive, RouterOutlet , ComponentModule ],
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css'],
})
export class AppComponent implements OnInit {
  private readonly themeService = inject(ThemeService);
  private readonly languageService = inject(LanguageService);
  ngOnInit(): void {
    const savedTheme = localStorage.getItem('theme');
    this.themeService.applyTheme(savedTheme === 'dark' ? 'dark' : 'light');
    const savedLanguage = localStorage.getItem('language');
    this.languageService.applyLanguage(savedLanguage === 'en' ? 'en' : 'vi');
  }
  constructor(){
    
  }
}
