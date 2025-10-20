import { Injectable, signal, NgZone, inject, effect } from '@angular/core';
import { SettingsService } from './settings.service';

// To inform TypeScript about the google global object from the GSI script
declare const google: any;

export interface UserProfile {
  name: string;
  email: string;
  picture: string;
}

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private settingsService = inject(SettingsService);
  private ngZone = inject(NgZone);

  currentUser = signal<UserProfile | null>(null);

  constructor() {
    effect(() => {
      const clientId = this.settingsService.googleClientId();
      if (clientId) {
        this.initGoogleSignIn(clientId);
      } else {
        const buttonDiv = document.getElementById('googleBtn');
        if (buttonDiv) buttonDiv.innerHTML = '';
        console.warn('Google Client ID not set. Sign-in is disabled until a Client ID is provided in Settings.');
      }
    });
  }

  private initGoogleSignIn(clientId: string) {
    // Poll for the google object to be available
    const interval = setInterval(() => {
      if (typeof google !== 'undefined' && google.accounts && google.accounts.id) {
        clearInterval(interval);
        try {
          google.accounts.id.initialize({
            client_id: clientId,
            callback: this.handleCredentialResponse.bind(this),
          });
          if (!this.currentUser()) {
             this.renderGoogleSignInButton();
          }
        } catch(error) {
            console.error("Error initializing Google Sign-In. Is the Client ID valid?", error);
        }
      }
    }, 100);
  }

  private handleCredentialResponse(response: any) {
    if (!response.credential) {
      console.error('No credential in response', response);
      return;
    }

    // Decode the JWT credential to get user info
    const base64Url = response.credential.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(atob(base64).split('').map(function(c) {
        return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
    }).join(''));

    const decodedToken = JSON.parse(jsonPayload);
    const userProfile: UserProfile = {
      name: decodedToken.name,
      email: decodedToken.email,
      picture: decodedToken.picture,
    };

    // Run state update inside Angular's zone to ensure change detection runs
    this.ngZone.run(() => {
      this.currentUser.set(userProfile);
    });
  }

  private renderGoogleSignInButton() {
    // Attempt to render the button to a div with id 'googleBtn'
    // This needs to be present in the component's template
    const buttonDiv = document.getElementById('googleBtn');
    if (buttonDiv) {
      buttonDiv.innerHTML = ''; // Clear previous button
      google.accounts.id.renderButton(buttonDiv, {
        theme: 'outline',
        size: 'large',
        type: 'standard',
        text: 'signin_with',
        shape: 'rectangular',
      });
    }
  }

  public signOut() {
    // Disable one-tap sign-in for the next visit
    if (typeof google !== 'undefined' && google.accounts && google.accounts.id) {
      google.accounts.id.disableAutoSelect();
    }
    // Clear user state
    this.currentUser.set(null);
    
    // After signing out, we might need to re-render the button.
    // Use a timeout to ensure the DOM has updated and the #googleBtn div is present.
    setTimeout(() => {
        const clientId = this.settingsService.googleClientId();
        if (clientId) {
            this.renderGoogleSignInButton();
        }
    }, 0);
  }
}