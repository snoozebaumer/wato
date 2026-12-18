import { provideHttpClient, withInterceptorsFromDi, withXhr } from '@angular/common/http';
import { ClipboardModule } from '@angular/cdk/clipboard';
import { NgModule, inject, provideAppInitializer } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { BrowserModule } from '@angular/platform-browser';
import { provideTranslateService, TranslatePipe } from '@ngx-translate/core';
import { provideTranslateHttpLoader } from '@ngx-translate/http-loader';

import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { ChallengeCreationComponent } from './components/challenge-creation/challenge-creation.component';
import { ChallengeDetailComponent } from './components/challenge-detail/challenge-detail.component';
import { ShareComponent } from './components/share/share.component';
import { initializeAppFactory } from './app.initializer';
import { UserService } from './services/user.service';

@NgModule({
  declarations: [
    AppComponent,
    ChallengeCreationComponent,
    ChallengeDetailComponent,
    ShareComponent
  ],
  imports: [
    BrowserModule,
    AppRoutingModule,
    TranslatePipe,
    FormsModule,
    ClipboardModule
  ],
  providers: [
    provideAppInitializer(() => initializeAppFactory(inject(UserService))()),
    provideHttpClient(withXhr(), withInterceptorsFromDi()),
    provideTranslateService({
      fallbackLang: 'en',
      loader: provideTranslateHttpLoader()
    })
  ],
  bootstrap: [AppComponent]
})
export class AppModule {
}
