
export enum FactCategory {
  PRICE = 'Price',
  ADDRESS = 'Address',
  DATE_TIME = 'Hours/Dates',
  AGE_LIMIT = 'Age Standards',
  CRITERIA = 'Service Standards',
  GRADING = 'Grading/Star Ratings',
  OTHER = 'Other'
}

export enum VerificationStatus {
  VERIFIED = 'verified',
  OUTDATED = 'outdated',
  INCORRECT = 'incorrect',
  UNVERIFIABLE = 'unverifiable'
}

export interface FactCheckResult {
  category: FactCategory;
  originalText: string;
  verifiedText: string;
  status: VerificationStatus;
  explanation: string;
  sources: { title: string; url: string }[];
}

export interface VerificationReport {
  overallScore: number;
  summary: string;
  facts: FactCheckResult[];
}
