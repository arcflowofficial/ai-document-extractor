
export interface WorkExperience {
  company: string;
  title: string;
  startDate?: string;
  endDate?: string;
  description?: string;
}

export interface Education {
  institution: string;
  degree: string;
  endDate?: string;
}

export interface LineItem {
    description: string;
    quantity?: number;
    unitPrice?: number;
    total: number;
}

export interface ReportSection {
    sectionTitle: string;
    summary: string;
}

export interface FormattingSpecs {
    fontFamily: string;
    fontSize: string;
    fontColor: string;
    lineSpacing: string;
    margins: {
        top: string;
        bottom: string;
        left: string;
        right: string;
    };
    pageCount?: number;
}

export interface ExtractedField {
  field: string;
  value: string | number | null | WorkExperience[] | Education[] | LineItem[] | ReportSection[] | FormattingSpecs;
  confidence: number;
}
