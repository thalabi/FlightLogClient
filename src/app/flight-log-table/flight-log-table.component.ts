import { Component, OnInit } from '@angular/core';
import { FlightLogServiceService } from '../service/flight-log-service.service';
import { FlightLog } from '../domain/flight-log';
import { HalResponsePage } from '../hal/hal-response-page';
import { Airport } from '../domain/airport';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { CrudEnum } from '../crud-enum';
import { FlightLogHelper } from './flight-log-table-helper';
import { GenericEntityService } from '../service/generic-entity.service';
import { MenuComponent } from '../menu/menu.component';
import { SessionService } from '../service/session.service';
import { PermissionEnum } from '../menu/permission-enum';
import { HttpErrorResponse } from '@angular/common/http';
import { IFlightLogTotalsVResponse } from '../response/IFlightLogTotalsVResponse';
import { IFlightLogTotalsV } from '../response/IFlightLogTotalsV';
import { MessageService, SelectItem, SharedModule } from 'primeng/api';
import { AutoCompleteModule } from 'primeng/autocomplete';
import { DropdownModule } from 'primeng/dropdown';
import { CalendarModule } from 'primeng/calendar';
import { DialogModule } from 'primeng/dialog';
import { ButtonModule } from 'primeng/button';
import { AbbreviateComponent } from '../abbreviate/abbreviate.component';
import { TooltipModule } from 'primeng/tooltip';
import { MultiSelectModule } from 'primeng/multiselect';
import { TableLazyLoadEvent, TableModule } from 'primeng/table';
import { NgIf, NgFor, NgStyle, DatePipe } from '@angular/common';
import { BackendStacktraceDisplayComponent } from '../backend-stacktrace-display/backend-stacktrace-display.component';
import { MessagesModule } from 'primeng/messages';
import { FlightLogPendingResponse } from '../response/FlightLogPendingResponse';
import { FlightLogPending } from '../domain/FlightLogPending';
import { TotalPanelVo } from '../domain/TotalPanelVo';
import { TotalPanelComponent } from './total-panel/total-panel.component';
import { FlightLogFormComponent } from './flight-log-form/flight-log-form.component';
import { FlightLogPendingAddRequest } from '../request/flight-log-pending-add-request';
import { concatMap } from 'rxjs';

import { Popover } from 'primeng/popover';
import { Tabs, TabList, Tab, TabPanels, TabPanel } from 'primeng/tabs';

@Component({
    selector: 'app-flight-log-table',
    templateUrl: './flight-log-table.component.html',
    styleUrls: ['./flight-log-table.component.css'],
    imports: [NgIf, TableModule, SharedModule, MultiSelectModule, FormsModule, NgFor, NgStyle, TooltipModule, AbbreviateComponent, ButtonModule, DialogModule, ReactiveFormsModule, CalendarModule, DropdownModule, AutoCompleteModule, DatePipe, MessagesModule, BackendStacktraceDisplayComponent, TotalPanelComponent, FlightLogFormComponent,
        Popover, Tabs, TabList, Tab, TabPanels, TabPanel
    ]
})
export class FlightLogTableComponent implements OnInit {

    readonly fieldNames: Array<string> = ['flightDate', 'makeModel', 'registration', 'pic', 'coPilot', 'routeFrom', 'routeTo', 'remarks', 'dayDual', 'daySolo', 'nightDual', 'nightSolo', 'instrumentSimulated', 'instrumentFlightSim', 'xCountryDay', 'xCountryNight', 'instrumentImc', 'instrumentNoIfrAppr', 'tosLdgsDay', 'tosLdgsNight'];

    // flightLogForm: FormGroup;

    //flightLogResponse: FlightLogResponse = {} as FlightLogResponse;
    //flightLogTotalsVResponse: IFlightLogTotalsVResponse = {} as IFlightLogTotalsVResponse;
    //flightLogArray: Array<FlightLog> = [];
    flightLogTotalsVs: Array<IFlightLogTotalsV> = [];
    //selectedFlightLog: FlightLog = {} as FlightLog;
    selectedFlightLogTotalsV: IFlightLogTotalsV = {} as IFlightLogTotalsV;
    popoverFlightLogTotalsV: IFlightLogTotalsV = {} as IFlightLogTotalsV;
    crudFlightLog: FlightLog = {} as FlightLog;
    //crudFlightLogTotalsV: IFlightLogTotalsV = {} as IFlightLogTotalsV;
    page: HalResponsePage = {} as HalResponsePage;
    //links: HalResponseLinks = {} as HalResponseLinks;

    cols: any[] = [];
    colsPart2: any[] = [];

    columns: { name: string; header: string; order: number; format: string, filterable: boolean, type: string, fractionDigits: number }[] = [];
    sortColumns: Array<string> = []


    columnOptions: SelectItem[] = [];

    // toDateCols: any[] = [];

    modifyAndDeleteButtonsDisable: boolean = true;
    crudMode!: CrudEnum | null;//= CrudEnum.ADD;// "Add";
    crudEnum = CrudEnum; // Used in html to refere to enum
    displayDialog: boolean = false;

    displayTotalsDialog: boolean = false;

    makeModelSelectItemArray: Array<SelectItem> = [];
    registrationSelectItemArray: Array<SelectItem> = [];
    pilotSelectItemArray: Array<SelectItem> = [];

    filteredAirportArray: Array<Airport> = [];
    fromAirport: Airport = {} as Airport;
    toAirport: Airport = {} as Airport;

    // used to pass as argument to getTableRowsLazy() when refreshing page after add/update/delete
    savedTableLazyLoadEvent: TableLazyLoadEvent = {} as TableLazyLoadEvent;

    readonly ROWS_PER_PAGE: number = 10; // default rows per page
    firstRowOfTable!: number; // triggers a page change, zero based. 0 -> first row, 1 -> second row, ...

    pageNumber!: number;

    loadingStatus: boolean = false;

    replicationStatus: boolean = false;
    replicationStatusLabel!: string;
    replicationStatusControlDisabled: boolean = true;

    readonly TABLE_NAME: string = 'flightLog';
    readonly VIEW_NAME: string = 'flight_log_totals_v'
    readonly PENDING_TABLE_NAME_NAME: string = 'flight_log_pending'

    pendingRowCount!: number
    flightLogPendingArray: Array<FlightLogPending> = []
    selectedFlightLogPending!: FlightLogPending;
    displayDialogPendingTable: boolean = false;
    displayDialogPendingEntry: boolean = false;

    hasWritePermission: boolean = false;

    pageRowKey: string = ''
    pageDayDual: number = 0;
    pageDaySolo: number = 0;
    pageNightDual: number = 0;
    pageNightSolo: number = 0;
    pageInstrumentImc: number = 0;
    pageInstrumentSimulated: number = 0;
    pageInstrumentFlightSim: number = 0;
    pageInstrumentNoIfrAppr: number = 0;
    pageXCountryDay: number = 0;
    pageXCountryNight: number = 0;
    pageTosLdgsDay: number = 0;
    pageTosLdgsNight: number = 0;
    pageTotal: number = 0;

    pageTotalPanelVo!: TotalPanelVo;
    toDateTotalPanelVo!: TotalPanelVo;
    monthTotalPanelVo!: TotalPanelVo;
    yearTotalPanelVo!: TotalPanelVo;

    // selectedTotalsTabValue = model("toDate");


    constructor(private flightLogService: FlightLogServiceService, private genericEntityService: GenericEntityService, private messageService: MessageService, private sessionService: SessionService) {
    }

    ngOnInit() {
        this.messageService.clear();
        this.sessionService.clearBackendStackTrace()

        this.page = {} as HalResponsePage;
        this.cols = [
            { field: 'flightDate', header: 'Date', style: { 'width': '10em', 'white-space': 'nowrap', 'font-weight': 'bold' }, filterable: true, type: 'date' },
            { field: 'makeModel', header: 'Mk Mdl', style: { 'width': '6em', 'white-space': 'nowrap', 'font-weight': 'bold' }, filterable: true, type: 'text' },
            { field: 'registration', header: 'Reg', style: { 'width': '4em', 'white-space': 'nowrap', 'font-weight': 'bold' }, filterable: true, type: 'text' },
            { field: 'pic', header: 'PIC', style: { 'width': '8em', 'white-space': 'nowrap', 'font-weight': 'bold', 'overflow': 'hidden', 'text-overflow': 'ellipsis' }, filterable: true, type: 'text' },
            { field: 'coPilot', header: 'Co Pilot', style: { 'width': '8em', 'white-space': 'nowrap', 'font-weight': 'bold', 'overflow': 'hidden', 'text-overflow': 'ellipsis' }, filterable: true, type: 'text' },
            { field: 'routeFrom', header: 'From', style: { 'width': '4em', 'white-space': 'nowrap', 'font-weight': 'bold' }, filterable: true, type: 'text' },
            { field: 'routeTo', header: 'To', style: { 'width': '4em', 'white-space': 'nowrap', 'font-weight': 'bold' }, filterable: true, type: 'text' },
            // {field: 'remarks', header: 'Remarks', style: {'width': '30em', 'white-space': 'nowrap', 'overflow': 'hidden', 'text-overflow': 'ellipsis'}},
            { field: 'remarks', header: 'Remarks', style: { 'width': '10em', 'white-space': 'nowrap', 'font-weight': 'bold', 'overflow': 'hidden', 'text-overflow': 'ellipsis' } },
            { field: 'dayDual', header: 'D D', tooltipText: 'Day Dual', style: { 'width': '3em', 'font-weight': 'bold' }, filterable: true, type: 'numeric', fractionDigits: 1 },
            { field: 'daySolo', header: 'D S', tooltipText: 'Day Solo', style: { 'width': '3em', 'font-weight': 'bold' }, filterable: true, type: 'numeric', fractionDigits: 1 },
            { field: 'nightDual', header: 'N D', tooltipText: 'Night Dual', style: { 'width': '3em', 'font-weight': 'bold' }, filterable: true, type: 'numeric', fractionDigits: 1 },
            { field: 'nightSolo', header: 'N S', tooltipText: 'Night Solo', style: { 'width': '3em', 'font-weight': 'bold' }, filterable: true, type: 'numeric', fractionDigits: 1 },

            { field: 'xCountryDay', header: 'X D', tooltipText: 'Cross Country Day', style: { 'width': '3em', 'font-weight': 'bold' }, filterable: true, type: 'numeric', fractionDigits: 1 },
            { field: 'xCountryNight', header: 'X N', tooltipText: 'Cross Country Night', style: { 'width': '3em', 'font-weight': 'bold' }, filterable: true, type: 'numeric', fractionDigits: 1 },
            { field: 'tosLdgsDay', header: 'L D', tooltipText: 'Total Landings Day', style: { 'width': '3em', 'font-weight': 'bold' }, filterable: true, type: 'numeric' },
            { field: 'tosLdgsNight', header: 'L N', tooltipText: 'Total Landings Night', style: { 'width': '3em', 'font-weight': 'bold' }, filterable: true, type: 'numeric' },
        ];
        this.colsPart2 = [
            { field: 'instrumentSimulated', header: 'Inst Sim', style: { 'width': '3em', 'font-weight': 'bold' }, filterable: true, type: 'numeric', fractionDigits: 1 },
            { field: 'instrumentFlightSim', header: 'Inst Flt Sim', style: { 'width': '3em', 'font-weight': 'bold' }, filterable: true, type: 'numeric', fractionDigits: 1 },
            { field: 'instrumentImc', header: 'Inst IMC', style: { 'width': '3em', 'font-weight': 'bold' }, filterable: true, type: 'numeric', fractionDigits: 1 },
            { field: 'instrumentNoIfrAppr', header: '# IFR Apr', style: { 'width': '3em', 'font-weight': 'bold' }, filterable: true, type: 'numeric' },
        ];
        this.columnOptions = [];
        for (let i = 0; i < this.cols.length; i++) {
            this.columnOptions.push({ label: this.cols[i].header, value: this.cols[i] });
        }
        for (let i = 0; i < this.colsPart2.length; i++) {
            this.columnOptions.push({ label: this.colsPart2[i].header, value: this.colsPart2[i] });
        }

        //this.getTableMetaData();

        this.setFirstRowOfTable()
        this.getRecordCountOfPendingTable()

        //this.hasWritePermission = MenuComponent.isHolderOfAnyAuthority(this.sessionDataService.user || {} as User, PermissionEnum.FLIGHT_LOG_WRITE);
        this.sessionService.userInfo$.subscribe(userInfo => {
            console.log('userInfo', userInfo)
            this.hasWritePermission = MenuComponent.isHolderOfAnyRole(userInfo, PermissionEnum.FLIGHT_LOG_WRITE);
        });
    }

    private setFirstRowOfTable() {
        // set the firstRowOfTable to the first row of the last page
        this.genericEntityService.getRecordCount(this.VIEW_NAME).subscribe({
            next: data => {
                let rowCount: number = data;
                console.log('rowCount', rowCount);
                let pageNumber: number = Math.floor(rowCount / this.ROWS_PER_PAGE);
                if (rowCount % this.ROWS_PER_PAGE != 0) pageNumber++;
                this.firstRowOfTable = (pageNumber - 1) * this.ROWS_PER_PAGE;
                console.log('this.firstRowOfTable', this.firstRowOfTable);

            }
        });
    }

    private getRecordCountOfPendingTable() {
        this.genericEntityService.getRecordCount(this.PENDING_TABLE_NAME_NAME).subscribe({
            next: data => {
                this.pendingRowCount = data;
                console.log('pendingRowCount', this.pendingRowCount);
            }
        });

    }
    private getTableMetaData() {
        this.flightLogService.getTableMetaDataAlps(this.VIEW_NAME)
            .subscribe(
                {
                    next: (metaData: any) => {
                        console.log('alps metaData', metaData)
                        const alpsDescriptors = metaData.alps.descriptor
                        console.log('alps alpsDescriptors', alpsDescriptors)
                        const representationDescriptorId = GenericEntityService.toCamelCase(this.VIEW_NAME) + '-representation';
                        const representationDescriptor = alpsDescriptors.find((descriptor: { id: string; }) => descriptor.id = representationDescriptorId)
                        console.log('representationDescriptor', representationDescriptor)
                        const columnDescriptors = representationDescriptor.descriptor
                        console.log('columnDescriptors', columnDescriptors)
                        this.columns = []
                        columnDescriptors.forEach((descriptor: any) => {
                            console.log(descriptor.name, descriptor.doc?.value)
                            const columnName = descriptor.name
                            if (columnName === 'version') return // skip version column
                            let columnAttributesMap = new Map()

                            if (descriptor.doc?.value) {
                                const columnAttributesArray: string[] = descriptor.doc?.value.split(',')
                                columnAttributesArray.forEach(columnAttribute => {
                                    const tuple = columnAttribute.split('=')
                                    columnAttributesMap.set(tuple[0], tuple[1])
                                })
                            }
                            console.log('columnAttributesMap', columnAttributesMap)
                            // 1) title attribute
                            let header: string = columnAttributesMap.get('title')
                            // If title attribute is not specified use the column name to generate the header
                            if (! /* not */ header) {
                                // use column name to generate a header. eq firstName => First Name
                                header = columnName[0].toUpperCase() + columnName.slice(1)
                                header = header.replace(/([A-Z])/g, ' $1').trim()
                            }
                            // 2) columnDisplayOrder attribute
                            let columnOrder: number = columnAttributesMap.get('columnDisplayOrder')
                            // 3) format attribute
                            let format: string = columnAttributesMap.get('format')
                            // 4) filterable attribute
                            let filterable: boolean = columnAttributesMap.get('filterable')
                            // 5) type attribute (text, numeric, boolean or date) see https://www.primefaces.org/primeng-v14-lts/table#:~:text=p%2DcolumnFilter%20component.-,Data%20Types,-ColumnFilter%20requires%20a
                            let type: string = columnAttributesMap.get('type')
                            // 6) fractionDigits attribute
                            let fractionDigits: number = columnAttributesMap.get('fractionDigits')


                            this.columns.push({ name: columnName, header: header, order: columnOrder ?? 1, format: format, filterable: filterable, type: type, fractionDigits: fractionDigits })
                            // 7) sortOrder and sortDirection attributes
                            if (columnAttributesMap.get('sortOrder')) {
                                const sortOrder: number = columnAttributesMap.get('sortOrder')
                                console.log('sortOrder', sortOrder)
                                this.sortColumns[sortOrder] = columnName
                                if (columnAttributesMap.get('sortDirection')) {
                                    const sortDirection: string = columnAttributesMap.get('sortDirection')
                                    console.log('sortDirection', sortDirection)
                                    this.sortColumns[sortOrder] = this.sortColumns[sortOrder] + "," + sortDirection
                                }
                            }
                        });
                        console.log('this.columns', this.columns)
                        this.columns.sort((a, b) => a.order > b.order ? 1 : -1)
                        console.log('this.columns sorted', this.columns)
                    },
                    complete: () => {

                        // test begin
                        // merge column attributes
                        let mc: [{}]
                        const mergedColumns = {
                            ...this.cols,
                            ...this.columns,
                        }
                        console.log('mergedColumns', mergedColumns)
                        // test end

                        console.log('Retrieving table meta data complete')
                    }
                    // ,
                    // error: (httpErrorResponse: HttpErrorResponse) => {
                    //     this.messageService.error(httpErrorResponse.status.toString(), 'Server error. Please contact support.')
                    // }

                }
            )

    }

    onLazyLoad(tableLazyLoadEvent: TableLazyLoadEvent) {
        this.savedTableLazyLoadEvent = tableLazyLoadEvent;
        console.log('event', tableLazyLoadEvent);
        console.log('event.first', tableLazyLoadEvent.first);
        // console.log('this.firstRowOfTable', this.firstRowOfTable);
        // tableLazyLoadEvent.first = tableLazyLoadEvent.first || this.firstRowOfTable;
        // console.log('event.first', tableLazyLoadEvent.first);
        console.log('event.rows', tableLazyLoadEvent.rows);
        console.log('event.filters', tableLazyLoadEvent.filters);
        this.fetchPage(tableLazyLoadEvent);
    }

    fetchPage(lazyLoadEvent: TableLazyLoadEvent) {
        console.log(lazyLoadEvent)
        this.loadingStatus = true
        const pageSize = lazyLoadEvent.rows ?? 20
        const pageNumber = (lazyLoadEvent.first ?? 0) / pageSize;
        //const filters: { [s: string]: FilterMetadata[] } | undefined = lazyLoadEvent.filters
        const filters: any = lazyLoadEvent.filters
        console.log('filters', filters)
        console.log('pageNumber', pageNumber, 'pageSize', pageSize, 'filters', filters)
        let searchCriteria: string = ''
        if (filters) {
            console.log('Object.keys(filters)', Object.keys(filters))
            Object.keys(filters).forEach(columnName => {
                console.log('columeName', columnName, 'matchMode', filters[columnName][0].matchMode, 'value', filters[columnName][0].value)
                //searchCriteria += columnName + filters[columnName][0].matchMode + filters[columnName][0].value + ","
                if (filters[columnName][0].value !== null) {
                    if (filters[columnName][0].value instanceof Date) {
                        searchCriteria += columnName + '|' + filters[columnName][0].matchMode + '|' + new Date(filters[columnName][0].value).toISOString() + ","
                    } else {
                        searchCriteria += columnName + '|' + filters[columnName][0].matchMode + '|' + filters[columnName][0].value + ","
                    }
                }
            })
            if (searchCriteria.length > 0) {
                searchCriteria = searchCriteria.slice(0, searchCriteria.length - 1)
            }
            console.log('searchCriteria', searchCriteria)
        }
        const entityNameResource = GenericEntityService.toPlural(GenericEntityService.toCamelCase(this.VIEW_NAME))
        console.log('entityNameResource 2', entityNameResource)
        this.genericEntityService.getTableData(this.VIEW_NAME, searchCriteria, pageNumber, pageSize, ['flightDate', 'id'])
            .subscribe(
                {
                    next: (flightLogTotalsVResponse: IFlightLogTotalsVResponse) => {

                        this.loadingStatus = false

                        console.log('flightLogTotalsVResponse', flightLogTotalsVResponse);
                        this.page = flightLogTotalsVResponse.page;
                        this.flightLogTotalsVs = this.page.totalElements ? flightLogTotalsVResponse._embedded.simpleModels : [];
                        this.handleDates(this.flightLogTotalsVs);
                        console.log('this.flightLogTotalsVs', this.flightLogTotalsVs);

                        this.calculatePageTotals(this.flightLogTotalsVs)
                        this.pageRowKey = this.flightLogTotalsVs[this.flightLogTotalsVs.length - 1]._links.flightLogTotalsV.href
                    },
                    complete: () => {
                        console.log('this.flightLogService.getTableData2 completed')

                        // this.messageService.clear()
                        // this.uploadProgressMessage = '';
                        // this.uploadResponse = {} as UploadResponse;
                        // this.messageService.add({ severity: 'info', summary: '200', detail: this.tableFileDownloadProgressMessage })
                    }
                    ,
                    error: (httpErrorResponse: HttpErrorResponse): void => {
                        this.loadingStatus = false
                        // this.messageService.add({ severity: 'error', summary: httpErrorResponse.status.toString(), detail: 'Server error. Please contact support.' })
                    }
                });
    }
    private calculatePageTotals(flightLogTotalsVs: IFlightLogTotalsV[]) {
        this.pageDayDual = this.pageDaySolo = this.pageNightDual = this.pageNightSolo = this.pageInstrumentImc = this.pageInstrumentSimulated = this.pageInstrumentFlightSim = this.pageInstrumentNoIfrAppr = this.pageXCountryDay = this.pageXCountryNight = this.pageTosLdgsDay = this.pageTosLdgsNight = this.pageTotal = 0

        flightLogTotalsVs.forEach(flightLogTotalsV => {
            this.pageDayDual += flightLogTotalsV.dayDual
            this.pageDaySolo += flightLogTotalsV.daySolo
            this.pageNightDual += flightLogTotalsV.nightDual
            this.pageNightSolo += flightLogTotalsV.nightSolo
            this.pageInstrumentImc += flightLogTotalsV.instrumentImc
            this.pageInstrumentSimulated += flightLogTotalsV.instrumentSimulated
            this.pageInstrumentFlightSim += flightLogTotalsV.instrumentFlightSim
            this.pageInstrumentNoIfrAppr += flightLogTotalsV.instrumentNoIfrAppr
            this.pageXCountryDay += flightLogTotalsV.xCountryDay
            this.pageXCountryNight += flightLogTotalsV.xCountryNight
            this.pageTosLdgsDay += flightLogTotalsV.tosLdgsDay
            this.pageTosLdgsNight += flightLogTotalsV.tosLdgsNight
            this.pageTotal += flightLogTotalsV.dayDual + flightLogTotalsV.daySolo + flightLogTotalsV.nightDual + flightLogTotalsV.nightSolo
        })

    }


    onRowSelect(event: any) {
        console.log(event);

        this.crudFlightLog = FlightLogHelper.copyFromFlightLogTotalsV(this.selectedFlightLogTotalsV);
        console.log('this.selectedFlightLogTotalsV', this.selectedFlightLogTotalsV)
        console.log('this.crudFlightLog', this.crudFlightLog)
        this.modifyAndDeleteButtonsDisable = false;
        this.fromAirport = {} as Airport;
        this.fromAirport.identifier = this.crudFlightLog.routeFrom;
        this.toAirport = {} as Airport;
        this.toAirport.identifier = this.crudFlightLog.routeTo;
    }
    onRowUnselect(event: any) {
        console.log(event);
        this.modifyAndDeleteButtonsDisable = true;
        //this.selectedFlightLog = {} as FlightLog; // This a hack. If don't init selectedFlightLog, dialog will produce exception
        this.selectedFlightLogTotalsV = {} as IFlightLogTotalsV; // This a hack. If don't init selectedFlightLogTotalsV, dialog will produce exception
    }
    showDialog(crudMode: CrudEnum) {
        this.crudMode = crudMode;
        console.log('this.crudMode', this.crudMode);

        this.displayDialog = true;

        if (this.crudMode === CrudEnum.ADD) {
            this.crudFlightLog = {} as FlightLog
        }
    }

    onSubmit(crudFlightLog: FlightLog) {
        console.log('crudFlightLog2: ', crudFlightLog);
        //FlightLogHelper.copyFromForm(this.flightLogForm, crudFlightLog2);
        switch (this.crudMode) {
            case CrudEnum.ADD:
                this.clearTimePortionOfDates(crudFlightLog);
                this.flightLogService.addFlightLog(crudFlightLog).subscribe({
                    next: savedFlightLog => {
                        console.log('savedFlightLog', savedFlightLog);
                    },
                    // error: error => {
                    //     console.error('flightLogService.saveFlightLog() returned error: ', error);
                    //     //this.messageService.error(error);
                    // },
                    complete: () => {
                        this.afterCrud();
                    }
                });
                break;
            case CrudEnum.UPDATE:
                this.clearTimePortionOfDates(crudFlightLog);
                this.flightLogService.updateFlightLog(crudFlightLog).subscribe({
                    next: savedFlightLog => {
                        console.log('updatedFlightLog', savedFlightLog);
                    },
                    // error: error => {
                    //     console.error('flightLogService.updateFlightLog() returned error: ', error);
                    //     //this.messageService.error(error);
                    // },
                    complete: () => {
                        this.afterCrud();
                    }
                });
                break;
            case CrudEnum.DELETE:
                console.log('crudFlightLog2: ', crudFlightLog);
                this.flightLogService.deleteFlightLog(crudFlightLog).subscribe({
                    next: savedFlightLog => {
                        console.log('deleted flightLog', crudFlightLog);
                    },
                    // error: error => {
                    //     console.error('flightLogService.saveFlightLog() returned error: ', error);
                    //     //this.messageService.error(error);
                    // },
                    complete: () => {
                        this.afterCrud();
                    }
                });
                break;
            default:
                console.error('this.crudMode is invalid. this.crudMode: ' + this.crudMode);
        }
    }
    showPendingDialog() {
        this.getPending()
        this.displayDialogPendingTable = true;

    }
    private getPending() {
        this.genericEntityService.getTableData(this.PENDING_TABLE_NAME_NAME, "", 0, 9999, ['flightDate'])
            .subscribe(
                {
                    next: (flightLogPendingResponse: FlightLogPendingResponse) => {
                        this.flightLogPendingArray = flightLogPendingResponse._embedded.simpleModels || new Array<FlightLogPending>
                        this.handlePendingDates(this.flightLogPendingArray)
                        console.log('this.flightLogPendingArray', this.flightLogPendingArray);
                    },
                    complete: () => {
                        console.log('this.genericEntityService.getTableData completed')
                        this.loadingStatus = false
                    }
                    ,
                    error: (httpErrorResponse: HttpErrorResponse): void => {
                        console.log('httpErrorResponse', httpErrorResponse)
                        this.loadingStatus = false
                    }
                });

    }

    private afterCrud() {
        this.resetVariables();
        this.onLazyLoad(this.savedTableLazyLoadEvent);
    }
    private resetVariables() {
        this.displayDialog = false;
        this.modifyAndDeleteButtonsDisable = true;
        this.selectedFlightLogTotalsV = {} as IFlightLogTotalsV;
        this.fromAirport = {} as Airport;
        this.toAirport = {} as Airport;
        this.crudMode = null
    }
    onCancel() {
        this.resetVariables();
    }

    searchAirport(event: { query: string; }) {
        this.flightLogService.getAirportByIdentifierOrName(event.query, event.query).subscribe({
            next: airportArray => {
                this.filteredAirportArray = airportArray;
            }
        });
    }

    onGoToPage() {
        console.log('this.pageNumber', this.pageNumber);
        this.firstRowOfTable = (this.pageNumber - 1) * this.ROWS_PER_PAGE;
        this.savedTableLazyLoadEvent.first = this.firstRowOfTable;
        this.onLazyLoad(this.savedTableLazyLoadEvent);
        //this.fetchPage(this.firstRowOfTable, this.ROWS_PER_PAGE, '');
        this.fetchPage(this.savedTableLazyLoadEvent);
        this.pageNumber = 0;
    }

    private clearTimePortionOfDates(flightLog: FlightLog) {
        flightLog.flightDate.setHours(0);
        flightLog.flightDate.setMinutes(0);
        flightLog.flightDate.setSeconds(0);
        flightLog.flightDate.setMilliseconds(0);
    }

    private handleDates(flightLogTotalsVs: Array<IFlightLogTotalsV>) {
        flightLogTotalsVs.forEach(flightLogTotalsV => {
            flightLogTotalsV.flightDate = new Date(flightLogTotalsV.flightDate + 'T00:00:00');
        });
    }
    private handlePendingDates(flightLogPending: Array<FlightLogPending>) {
        flightLogPending.forEach(flightLogPending => {
            flightLogPending.flightDate = new Date(flightLogPending.flightDate + 'T00:00:00');
        });
    }

    // private getTableReplicationStatus() {
    //     this.replicationStatusLabel = "Fetching";
    //     this.replicationStatusControlDisabled = false;
    //     ComponentHelper.getTableReplicationStatusAndLabel(this.replicationService, this.TABLE_NAME).subscribe(params => {
    //         this.replicationStatus = params.replicationStatus;
    //         this.replicationStatusLabel = params.replicationStatusLabel;
    //     })
    // }

    // onChangeReplicationStatus(event: { checked: boolean; }) {
    //     this.replicationStatusLabel = "Updating";
    //     console.log('onChangeReplicationStatus', event);
    //     console.log('checked: ', event.checked);
    //     this.replicationStatusControlDisabled = true;
    //     this.replicationService.setTableReplicationStatus(this.TABLE_NAME, event.checked).subscribe(params =>
    //         this.getTableReplicationStatus()
    //     );
    // }

    displayTotals(event: MouseEvent, key: string) {
        console.log('displayTotals, event:', event, ', event type:', event.type, ', key:', key)
        event.stopPropagation() // stop row from being selected
        //this.totalsOverlayPanel?.show()
        this.popoverFlightLogTotalsV = this.flightLogTotalsVs.find(flightLogTotalsV => flightLogTotalsV._links.flightLogTotalsV.href === key) || {} as IFlightLogTotalsV
        this.toDateTotalPanelVo = {
            dayDual: this.popoverFlightLogTotalsV.toDateDayDual,
            daySolo: this.popoverFlightLogTotalsV.toDateDaySolo,
            nightDual: this.popoverFlightLogTotalsV.toDateNightDual,
            nightSolo: this.popoverFlightLogTotalsV.toDateNightSolo,
            xCountryDay: this.popoverFlightLogTotalsV.toDateXCountryDay,
            xCountryNight: this.popoverFlightLogTotalsV.toDateXCountryNight,

            instrumentImc: this.popoverFlightLogTotalsV.toDateInstrumentImc,
            instrumentSimulated: this.popoverFlightLogTotalsV.toDateInstrumentSimulated,
            instrumentFlightSim: this.popoverFlightLogTotalsV.toDateInstrumentFlightSim,
            instrumentNoIfrAppr: this.popoverFlightLogTotalsV.toDateInstrumentNoIfrAppr,

            tosLdgsDay: this.popoverFlightLogTotalsV.toDateTosLdgsDay,
            tosLdgsNight: this.popoverFlightLogTotalsV.toDateTosLdgsNight,

            total: this.popoverFlightLogTotalsV.toDateTotal
        }
        this.monthTotalPanelVo = {
            dayDual: this.popoverFlightLogTotalsV.monthDayDual,
            daySolo: this.popoverFlightLogTotalsV.monthDaySolo,
            nightDual: this.popoverFlightLogTotalsV.monthNightDual,
            nightSolo: this.popoverFlightLogTotalsV.monthNightSolo,
            xCountryDay: this.popoverFlightLogTotalsV.monthXCountryDay,
            xCountryNight: this.popoverFlightLogTotalsV.monthXCountryNight,

            instrumentImc: this.popoverFlightLogTotalsV.monthInstrumentImc,
            instrumentSimulated: this.popoverFlightLogTotalsV.monthInstrumentSimulated,
            instrumentFlightSim: this.popoverFlightLogTotalsV.monthInstrumentFlightSim,
            instrumentNoIfrAppr: this.popoverFlightLogTotalsV.monthInstrumentNoIfrAppr,

            tosLdgsDay: this.popoverFlightLogTotalsV.monthTosLdgsDay,
            tosLdgsNight: this.popoverFlightLogTotalsV.monthTosLdgsNight,

            total: this.popoverFlightLogTotalsV.monthTotal
        }
        this.yearTotalPanelVo = {
            dayDual: this.popoverFlightLogTotalsV.yearDayDual,
            daySolo: this.popoverFlightLogTotalsV.yearDaySolo,
            nightDual: this.popoverFlightLogTotalsV.yearNightDual,
            nightSolo: this.popoverFlightLogTotalsV.yearNightSolo,
            xCountryDay: this.popoverFlightLogTotalsV.yearXCountryDay,
            xCountryNight: this.popoverFlightLogTotalsV.yearXCountryNight,

            instrumentImc: this.popoverFlightLogTotalsV.yearInstrumentImc,
            instrumentSimulated: this.popoverFlightLogTotalsV.yearInstrumentSimulated,
            instrumentFlightSim: this.popoverFlightLogTotalsV.yearInstrumentFlightSim,
            instrumentNoIfrAppr: this.popoverFlightLogTotalsV.yearInstrumentNoIfrAppr,

            tosLdgsDay: this.popoverFlightLogTotalsV.yearTosLdgsDay,
            tosLdgsNight: this.popoverFlightLogTotalsV.yearTosLdgsNight,

            total: this.popoverFlightLogTotalsV.yearTotal
        }

        this.pageTotalPanelVo = {
            dayDual: this.pageDayDual,
            daySolo: this.pageDaySolo,
            nightDual: this.pageNightDual,
            nightSolo: this.pageNightSolo,
            xCountryDay: this.pageXCountryDay,
            xCountryNight: this.pageXCountryNight,

            instrumentImc: this.pageInstrumentImc,
            instrumentSimulated: this.pageInstrumentSimulated,
            instrumentFlightSim: this.pageInstrumentFlightSim,
            instrumentNoIfrAppr: this.pageInstrumentNoIfrAppr,

            tosLdgsDay: this.pageTosLdgsDay,
            tosLdgsNight: this.pageTosLdgsNight,

            total: this.pageTotal
        }

    }
    get showMonth() {
        return !!this.popoverFlightLogTotalsV?.monthTotal;
    }

    get showYear() {
        return !!this.popoverFlightLogTotalsV?.yearTotal;
    }

    get showPage() {
        return !!this.pageRowKey && this.popoverFlightLogTotalsV?._links?.flightLogTotalsV?.href === this.pageRowKey;
    }

    hideTotals(event: MouseEvent, key: string) {
        console.log('hideTotals, event:', event, ', event type:', event.type, ', key:', key)
    }

    onPendingAdd(flightLogPending: FlightLogPending) {
        console.log('flightLogPending', flightLogPending)
        this.selectedFlightLogPending = flightLogPending
        this.crudFlightLog = FlightLogHelper.copyFromFlightLogPending(flightLogPending)
        this.crudMode = CrudEnum.ADD
        this.displayDialogPendingEntry = true;
        this.messageService.clear();
    }
    onPendingDelete(flightLogPending: FlightLogPending) {
        console.log('flightLogPending', flightLogPending)
        // this.flightLogService.deleteFlightLogPending(flightLogPending).subscribe({
        //     next: () => {
        //         console.log('deleted flightLog', flightLogPending);
        //     },
        //     complete: () => {
        //         this.getPending()
        //     }
        // });

        this.flightLogService.deleteFlightLogPending(flightLogPending).pipe(
            concatMap(addFlightLogPendingResponse => {
                console.log('deleted flightLog', flightLogPending);
                return this.genericEntityService.getTableData(this.PENDING_TABLE_NAME_NAME, "", 0, 9999, ['flightDate'])
            })
        )
            .subscribe({
                next: (flightLogPendingResponse: FlightLogPendingResponse) => {
                    this.flightLogPendingArray = flightLogPendingResponse._embedded.simpleModels || new Array<FlightLogPending>
                    this.handlePendingDates(this.flightLogPendingArray)
                    console.log('this.flightLogPendingArray', this.flightLogPendingArray);
                    this.pendingRowCount = this.flightLogPendingArray.length
                },
                complete: () => {
                    console.log(`this.genericEntityService.getTableData ${this.PENDING_TABLE_NAME_NAME} completed`)
                    this.afterAddPending()
                }
            });

    }
    onSubmitPending(flightLog: FlightLog) {
        const flightLogPendingAddRequest: FlightLogPendingAddRequest = {
            flightLogPendingUri: this.selectedFlightLogPending._links.self.href,
            flightLog: flightLog
        }

        this.flightLogService.addFlightLogPending(flightLogPendingAddRequest).pipe(
            concatMap(addFlightLogPendingResponse => {
                console.log('addFlightLogPending completed with repsonse:', addFlightLogPendingResponse)
                return this.genericEntityService.getTableData(this.PENDING_TABLE_NAME_NAME, "", 0, 9999, ['flightDate'])
            })
        ).subscribe({

            next: (flightLogPendingResponse: FlightLogPendingResponse) => {
                this.flightLogPendingArray = flightLogPendingResponse._embedded.simpleModels || new Array<FlightLogPending>
                this.handlePendingDates(this.flightLogPendingArray)
                console.log('this.flightLogPendingArray', this.flightLogPendingArray);
                this.pendingRowCount = this.flightLogPendingArray.length
            },
            complete: () => {
                console.log(`this.genericEntityService.getTableData ${this.PENDING_TABLE_NAME_NAME} completed`)
                this.afterAddPending()
            },


            error: (httpErrorResponse: HttpErrorResponse) => {
                console.log('httpErrorResponse', httpErrorResponse)
            }
        })

    }
    private afterAddPending() {
        this.resetVariablesPending()
        // this.getPending();
        if (this.pendingRowCount === 0) {
            this.displayDialogPendingTable = false
        }
        this.onLazyLoad(this.savedTableLazyLoadEvent);

    }
    private resetVariablesPending() {
        this.displayDialogPendingEntry = false;
    }

    onCancelPending() {
        this.resetVariablesPending()
    }
}
