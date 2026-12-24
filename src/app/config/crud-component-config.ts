import { UiComponentEnum } from "./UiComponentEnum";
import { DataTypeEnum } from "./DataTypeEnum";
import { FormAttributes } from "./FormAttributes";
import { AssociationTypeEnum } from "./AssociationTypeEnum";
import { FieldAffinityEnum } from "./FieldAffinityEnum";

export class CrudComponentConfig {

    private static includeInBothComponents: Array<FieldAffinityEnum> = [FieldAffinityEnum.DATA_TABLE, FieldAffinityEnum.TEMPLATE_FORM];

    private static airport: FormAttributes = {
        formTitle: 'Airport Maintenance',
        tableName: 'airport',
        defaultSortColumn: ['name'],
        fields: [
            { columnName: 'identifier', dataType: DataTypeEnum.STRING, mandatory: false, header: 'Identifier', uiComponentType: UiComponentEnum.TEXT, headerStyle: { width: '5rem', 'white-space': 'nowrap' }, filterStyle: { width: '3rem' }, fieldAffinity: CrudComponentConfig.includeInBothComponents, filterable: true, filterDataType: 'text' },
            { columnName: 'name', dataType: DataTypeEnum.STRING, mandatory: false, header: 'Name', uiComponentType: UiComponentEnum.TEXT, filterStyle: { width: '20rem', 'white-space': 'nowrap' }, fieldAffinity: CrudComponentConfig.includeInBothComponents, filterable: true, filterDataType: 'text' },
            { columnName: 'province', dataType: DataTypeEnum.STRING, mandatory: false, header: 'Province', uiComponentType: UiComponentEnum.TEXT, headerStyle: { width: '5rem', 'white-space': 'nowrap' }, filterStyle: { width: '3rem' }, fieldAffinity: CrudComponentConfig.includeInBothComponents, filterable: true, filterDataType: 'text' },
            { columnName: 'city', dataType: DataTypeEnum.STRING, mandatory: false, header: 'City', uiComponentType: UiComponentEnum.TEXT, headerStyle: { width: '10rem', 'white-space': 'nowrap' }, filterStyle: { width: '7rem' }, fieldAffinity: CrudComponentConfig.includeInBothComponents, filterable: true, filterDataType: 'text' },
            { columnName: 'country', dataType: DataTypeEnum.STRING, mandatory: false, header: 'Country', uiComponentType: UiComponentEnum.TEXT, headerStyle: { width: '5rem', 'white-space': 'nowrap' }, filterStyle: { width: '3rem' }, fieldAffinity: CrudComponentConfig.includeInBothComponents, filterable: true, filterDataType: 'text' },
            { columnName: 'latitude', dataType: DataTypeEnum.NUMBER, mandatory: false, header: 'Latitude', uiComponentType: UiComponentEnum.TEXT, headerStyle: { width: '6.5rem', 'white-space': 'nowrap' }, filterStyle: { width: '5rem' }, fieldAffinity: CrudComponentConfig.includeInBothComponents },
            { columnName: 'longitude', dataType: DataTypeEnum.NUMBER, mandatory: false, header: 'Longitude', uiComponentType: UiComponentEnum.TEXT, headerStyle: { width: '6.5rem', 'white-space': 'nowrap' }, filterStyle: { width: '5rem' }, fieldAffinity: CrudComponentConfig.includeInBothComponents },
            { columnName: 'upperWindsStationId', dataType: DataTypeEnum.STRING, mandatory: false, header: 'U Wnd Id', uiComponentType: UiComponentEnum.TEXT, headerStyle: { width: '6rem', 'white-space': 'nowrap' }, filterStyle: { width: '3rem' }, fieldAffinity: CrudComponentConfig.includeInBothComponents, filterable: true, filterDataType: 'text' },
        ],
        showReplicationStatus: false,
        associations: []
    };

    private static makeModel: FormAttributes = {
        formTitle: 'Make & Model Maintenance',
        tableName: 'make_model',
        defaultSortColumn: ['makeModel'],
        fields: [
            { columnName: 'makeModel', dataType: DataTypeEnum.STRING, mandatory: true, header: 'MakeModel', uiComponentType: UiComponentEnum.TEXT, fieldAffinity: CrudComponentConfig.includeInBothComponents, filterable: true, filterDataType: 'text' }
        ],
        // showReplicationStatus: true,
        showReplicationStatus: false,
        associations: []
    };

    private static pilot: FormAttributes = {
        formTitle: 'Pilot/Passenger Maintenance',
        tableName: 'pilot',
        defaultSortColumn: ['pilot'],
        fields: [
            { columnName: 'pilot', dataType: DataTypeEnum.STRING, mandatory: true, header: 'Pilot/Passenger', uiComponentType: UiComponentEnum.TEXT, fieldAffinity: CrudComponentConfig.includeInBothComponents, filterable: true, filterDataType: 'text' }
        ],
        // showReplicationStatus: true,
        showReplicationStatus: false,
        associations: []
    };

    private static registration: FormAttributes = {
        formTitle: 'Registration Maintenance',
        tableName: 'registration',
        defaultSortColumn: ['registration'],
        fields: [
            { columnName: 'registration', dataType: DataTypeEnum.STRING, mandatory: true, header: 'Registration', uiComponentType: UiComponentEnum.TEXT, fieldAffinity: CrudComponentConfig.includeInBothComponents, filterable: true, filterDataType: 'text' }
        ],
        // showReplicationStatus: true,
        showReplicationStatus: false,
        associations: []
    };

    private static significantEvent: FormAttributes = {
        formTitle: 'Significant Event Maintenance',
        tableName: 'significant_event',
        defaultSortColumn: ['eventDate'],
        fields: [
            { columnName: 'eventDate', dataType: DataTypeEnum.DATE, mandatory: true, header: 'Date', headerStyle: { width: '7rem' }, uiComponentType: UiComponentEnum.CALENDAR, pipe: 'date-yyyy-mm-dd', filterStyle: { width: '6rem' }, fieldAffinity: CrudComponentConfig.includeInBothComponents, filterable: true, filterDataType: 'date' },
            { columnName: 'eventDescription', dataType: DataTypeEnum.STRING, mandatory: true, header: 'Description', uiComponentType: UiComponentEnum.TEXT_AREA, textAreaRows: 4, textAreaColumns: 30, fieldAffinity: CrudComponentConfig.includeInBothComponents, filterable: true, filterDataType: 'text' }
        ],
        // showReplicationStatus: true,
        showReplicationStatus: false,
        associations: []
    };

    private static part: FormAttributes = {
        formTitle: 'Part Maintenance',
        tableName: 'part',
        defaultSortColumn: ['name'],
        fields: [
            { columnName: 'name', dataType: DataTypeEnum.STRING, mandatory: true, header: 'Name', uiComponentType: UiComponentEnum.TEXT, fieldAffinity: CrudComponentConfig.includeInBothComponents, filterable: true, filterDataType: 'text' },
            { columnName: 'description', dataType: DataTypeEnum.STRING, mandatory: false, header: 'Description', uiComponentType: UiComponentEnum.TEXT, fieldAffinity: CrudComponentConfig.includeInBothComponents, filterable: true, filterDataType: 'text' }
        ],
        // showReplicationStatus: true,
        showReplicationStatus: false,
        associations: []
    };

    static formConfig: Map<string, FormAttributes> = new Map([
        ['airport', CrudComponentConfig.airport],
        ['makeModel', CrudComponentConfig.makeModel],
        ['pilot', CrudComponentConfig.pilot],
        ['registration', CrudComponentConfig.registration],
        ['significantEvent', CrudComponentConfig.significantEvent],
        ['part', CrudComponentConfig.part]
    ]);

}
