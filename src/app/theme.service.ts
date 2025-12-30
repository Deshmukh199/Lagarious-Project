import { Injectable, signal, effect } from '@angular/core';

@Injectable({
    providedIn: 'root'
})
export class ThemeService {
    isDarkMode = signal(false);

    constructor() {
        // Apply dark mode class to body whenever isDarkMode changes
        effect(() => {
            if (this.isDarkMode()) {
                document.body.classList.add('dark-mode');
            } else {
                document.body.classList.remove('dark-mode');
            }
        });
    }

    toggleDarkMode() {
        this.isDarkMode.update(v => !v);
    }

    enableDarkMode() {
        this.isDarkMode.set(true);
    }

    enableSafeMode() {
        this.isDarkMode.set(false);
    }
}

// these is dark mode property which enable dark mode and which allow to user to active the mode