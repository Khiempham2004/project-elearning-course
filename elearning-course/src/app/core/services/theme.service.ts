import { DOCUMENT } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';

export type ModeTheme = 'light' | 'dark';
@Injectable({
  providedIn: 'root'
})
export class ThemeService {
  // private readonly apiTheme = ''
  private readonly document = inject(DOCUMENT);
  readonly theme = signal<ModeTheme>('light');
  constructor(private http :HttpClient) {
    this.loadTheme();
  }

  private loadTheme(){
    const savedTheme = localStorage.getItem('theme') as ModeTheme | null;
    const theme = savedTheme === 'dark' || savedTheme === 'light'
      ? savedTheme
      : 'light';
    this.applyTheme(theme);
  }

  applyTheme(theme : ModeTheme):void{
    this.theme.set(theme);
    document.documentElement.setAttribute('data-theme',theme);
    localStorage.setItem('theme',theme);
  }

  toggleTheme(){
    this.applyTheme(this.theme() === 'dark' ? 'light' : 'dark');
  }

  savedTheme(theme : ModeTheme){
    localStorage.setItem('theme',theme);
    this.applyTheme(theme);
  }
}
