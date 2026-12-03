// Source: guía-avanzado.pdf, sections 1 and 3. These are case data, not App results.
export const caseBaseline = {
  sourceUrl: 'https://consultatumesa.netlify.app/guia-avanzado.pdf',
  responseMedianMinutes: 240,
  quotations: 96,
  lostQuotations: 52,
  closingRateReported: 45.8,
  recordedUnits: 284,
  physicalUnits: 127,
  automaticResponsePercent: 0,
} as const;

export const caseDerived = {
  closedQuotations: caseBaseline.quotations - caseBaseline.lostQuotations,
  inventoryGap: caseBaseline.recordedUnits - caseBaseline.physicalUnits,
};