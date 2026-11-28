import { Component, OnInit } from '@angular/core';
import { AircraftComponentService } from '../service/aircraft-component.service';
import { MyMessageService } from '../../message/mymessage.service';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { CalendarModule } from 'primeng/calendar';
import { FieldsetModule } from 'primeng/fieldset';
import { MessagesModule } from 'primeng/messages';
import { PickListModule } from 'primeng/picklist';
import { TabViewModule } from 'primeng/tabview';
import { DatePickerModule } from 'primeng/datepicker';
import { InputGroupModule } from 'primeng/inputgroup';
import { InputGroupAddonModule } from 'primeng/inputgroupaddon';
import { RegexValidatorDirective } from '../../validator/regex-validator.directive';
import { GlobalMessageService } from '../../service/global-message.service';

@Component({
    selector: 'app-email-upcoming-due-components',
    imports: [FormsModule, MessagesModule, DatePickerModule, InputGroupModule, InputGroupAddonModule, RegexValidatorDirective, ButtonModule],
    templateUrl: './email-upcoming-due-components.component.html',
    styleUrls: ['./email-upcoming-due-components.component.css'],
    providers: [AircraftComponentService]
})
export class EmailUpcomingDueComponentsComponent implements OnInit {

    airtime!: number;
    airtimeState!: string;
    toDueDate!: Date;
    toHrsDue!: number;
    emailAddress!: string;

    constructor(private aircraftComponentService: AircraftComponentService, private messageService: GlobalMessageService) { }

    ngOnInit() {
        this.aircraftComponentService.getAirTime().subscribe(
            (tsn) => {
                console.log('tsn', tsn);
                this.airtime = tsn.value;
                this.airtimeState = tsn.valueStateEnum;
            }
        );
    }

    onEmailUpcomingDueComponents(): void {
        console.log('date due', this.toDueDate);
        console.log('hrs due', this.toHrsDue);
        console.log('email address', this.emailAddress);

        this.aircraftComponentService.emailUpcomingDueComponents(this.toDueDate, this.toHrsDue, this.emailAddress).subscribe(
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

}
