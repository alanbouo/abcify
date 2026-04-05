export interface Location {
  measure: number;
  voice?: number;
  position?: number;
}

export class ConversionError extends Error {
  code: string;
  location?: Location;
  element?: string;
  description: string;

  constructor(
    code: string,
    description: string,
    location?: Location,
    element?: string
  ) {
    super(description);
    this.name = 'ConversionError';
    this.code = code;
    this.description = description;
    this.location = location;
    this.element = element;
  }
}

export interface ValidationIssue {
  severity: 'warning' | 'error';
  message: string;
  code?: string;
  location?: Location;
}

export interface NotationConverter {
  toABC(musicXML: string): Promise<string>;
  toMusicXML(abc: string): Promise<string>;
  validate(abc: string): { valid: boolean; issues: ValidationIssue[] };
}
