/** Shared destinations for the treasury's document years. */
export const TREASURY_DOCUMENTS = ["2026-2027", "2027-2028"].map((year) => ({
  year,
  label: `AL ${year}`,
  path: `tesouraria/al-${year}`,
  category: `tesouraria-al-${year}`,
}));