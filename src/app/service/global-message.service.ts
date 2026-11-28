import { Injectable, signal } from '@angular/core';

export type MessageSeverity = 'success' | 'info' | 'warn' | 'error' | 'secondary' | 'contrast';

export interface GlobalMessage {
    id: number;
    severity: MessageSeverity;
    text: string;
}

@Injectable({ providedIn: 'root' })
export class GlobalMessageService {
    private nextId = 0;
    private readonly _messages = signal<GlobalMessage[]>([]);
    readonly messages = this._messages.asReadonly();

    show(severity: MessageSeverity, text: string, life = 5000) {
        const id = this.nextId++;
        this._messages.update(list => [...list, { id, severity, text }]);

        if (life > 0) {
            setTimeout(() => this.remove(id), life);
        }
    }

    success(text: string, life?: number) { this.show('success', text, life); }
    info(text: string, life?: number) { this.show('info', text, life); }
    warn(text: string, life?: number) { this.show('warn', text, life); }
    error(text: string, life = 0) { this.show('error', text, life); } // errors stay until closed

    remove(id: number) {
        this._messages.update(list => list.filter(m => m.id !== id));
    }

    clear() {
        this._messages.set([]);
    }
}