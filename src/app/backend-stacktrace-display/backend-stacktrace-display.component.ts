import { Component, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { Popover } from 'primeng/popover';
import { Button } from 'primeng/button';
import { SessionService } from '../service/session.service';

@Component({
    selector: 'app-backend-stacktrace-display',
    imports: [Popover, Button],
    templateUrl: './backend-stacktrace-display.component.html',
    styleUrl: './backend-stacktrace-display.component.css'
})
export class BackendStacktraceDisplayComponent {
    private sessionService = inject(SessionService);

    stackTrace = toSignal(this.sessionService.backendExceptionstackTrace$);
    isOpen = signal(false);

    clearStackTrace() {
        this.sessionService.clearBackendStackTrace();
    }
}