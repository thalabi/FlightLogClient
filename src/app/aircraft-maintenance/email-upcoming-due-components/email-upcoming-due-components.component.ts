import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { DatePickerModule } from 'primeng/datepicker';
import { InputGroupModule } from 'primeng/inputgroup';
import { InputGroupAddonModule } from 'primeng/inputgroupaddon';
import { InputTextModule } from 'primeng/inputtext';
import { GlobalMessageService } from '../../service/global-message.service';
import { AircraftComponentService } from '../service/aircraft-component.service';

@Component({
    selector: 'app-email-upcoming-due-components',
    imports: [FormsModule, ReactiveFormsModule, DatePickerModule, InputGroupModule, InputGroupAddonModule, ButtonModule, InputTextModule],
    // templateUrl: './email-upcoming-due-components.component.html',
    templateUrl: './email-upcoming-due-components.component.html',
    styleUrls: ['./email-upcoming-due-components.component.css'],
    providers: [AircraftComponentService]
})
export class EmailUpcomingDueComponentsComponent implements OnInit {

    airtime: number | null = null;
    airtimeState: 'CURRENT' | 'STALE' | 'MISSING' = 'MISSING';
    defaultEmailAddress: string | null = null;

    readonly emailForm = this.formBuilder.group({
        toDueDate: this.formBuilder.control<Date | null>(null, Validators.required),
        toHrsDue: this.formBuilder.control<string | null>(null, [
            Validators.required,
            Validators.pattern(/^\d*(\.\d?)?$/)
        ]),
        emailAddress: this.formBuilder.control<string | null>(null, [
            Validators.required,
            Validators.pattern(/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/),
        ]),
    });

    constructor(private aircraftComponentService: AircraftComponentService, private messageService: GlobalMessageService, private formBuilder: FormBuilder) { }

    ngOnInit() {
        this.aircraftComponentService.getAirTime().subscribe(
            (tsn) => {
                console.log('tsn', tsn);
                this.airtime = tsn.value;
                this.airtimeState = tsn.valueStateEnum;

                const control = this.emailForm.controls.toHrsDue;
                if (control.pristine) { // don't overwrite what the user typed
                    control.setValue(this.airtimePlus50AsText());
                }
            }
        );
        this.aircraftComponentService.getUpcomingDueComponentsEmail().subscribe(
            (emailAddress) => {
                console.log('emailAddress', emailAddress);
                this.defaultEmailAddress = emailAddress;

                const control = this.emailForm.controls.emailAddress;
                if (control.pristine) { // don't overwrite what the user typed
                    control.setValue(this.defaultEmail());
                }
            }
        );

        const control = this.emailForm.controls.toDueDate;
        if (control.pristine) { // don't overwrite what the user typed
            control.setValue(this.todayPlusOneMonth());
        }
    }

    private airtimePlus50AsText(): string | null {
        // one decimal place, to satisfy the validator
        return this.airtime == null ? null : (this.airtime + 50).toFixed(1);
    }
    private todayPlusOneMonth(): Date {
        const today = new Date();
        const nextMonth = new Date(today.getFullYear(), today.getMonth() + 1, today.getDate());
        return nextMonth;
    }
    private defaultEmail(): string | null {
        return this.defaultEmailAddress;
    }

    isInvalid(name: 'toDueDate' | 'toHrsDue' | 'emailAddress'): boolean {
        const control = this.emailForm.controls[name];
        const interacted = control.touched || (name === 'toHrsDue' && control.dirty);
        return control.invalid && interacted;
    }

    onEmailUpcomingDueComponents(): void {
        if (this.emailForm.invalid) {
            this.emailForm.markAllAsTouched();
            return;
        }

        const { toDueDate, toHrsDue, emailAddress } = this.emailForm.getRawValue();
        console.log('date due', toDueDate);
        console.log('hrs due', toHrsDue);
        console.log('email address', emailAddress);


        this.aircraftComponentService.emailUpcomingDueComponents(toDueDate!, Number(toHrsDue), emailAddress!, this.airtime!).subscribe(
            (response) => {
                console.log('response', response);
                if (response) {
                    this.messageService.success('Email sent successfully');
                } else {
                    this.messageService.info('No upocoming due components found for the given criteria. No email sent.');
                }
            }
        );
    }

    onReset(): void {
        this.emailForm.reset({ toHrsDue: this.airtimePlus50AsText(), toDueDate: this.todayPlusOneMonth(), emailAddress: this.defaultEmail() });
    }
}
