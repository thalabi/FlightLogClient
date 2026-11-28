// global-messages.component.ts
import { Component, inject } from '@angular/core';
import { Message } from 'primeng/message';
import { GlobalMessageService } from '../service/global-message.service';

@Component({
    selector: 'app-global-messages',
    standalone: true,
    imports: [Message],
    template: `
    <div class="sticky top-0 z-[1100] flex w-full flex-col gap-1">
    @for (msg of svc.messages(); track msg.id) {
        <p-message
        class="block w-full"
        styleClass="w-full rounded-none"
        [severity]="msg.severity"
        [text]="msg.text"
        [closable]="true"
        (onClose)="svc.remove(msg.id)" />
    }
    </div>
    `,
})
export class GlobalMessagesComponent {
    svc = inject(GlobalMessageService);
}