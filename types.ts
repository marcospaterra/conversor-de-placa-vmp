
export enum PlateType {
  OLD = 'OLD',
  MERCOSUL = 'MERCOSUL'
}

export interface ConversionResult {
  original: string;
  converted: string;
  type: PlateType;
  isValid: boolean;
}

export interface MappingTable {
  [key: string]: string;
}
