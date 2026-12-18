import { Component, ChangeDetectionStrategy } from '@angular/core';
import {TranslateService} from "@ngx-translate/core";
@Component({
    selector: 'app-root',
    templateUrl: './app.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class AppComponent {

  constructor(translate: TranslateService) {
    translate.use(navigator.language);
  }
}
