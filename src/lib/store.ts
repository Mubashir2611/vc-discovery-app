import { Company, MOCK_COMPANIES } from "../types";

const STORAGE_KEY = "vc_scout_companies";

export function getCompanies(): Company[] {
  if (typeof window === "undefined") return MOCK_COMPANIES;
  
  const saved = localStorage.getItem(STORAGE_KEY);
  if (!saved) {
    // Initialize with mock data
    localStorage.setItem(STORAGE_KEY, JSON.stringify(MOCK_COMPANIES));
    return MOCK_COMPANIES;
  }
  
  try {
    return JSON.parse(saved);
  } catch (e) {
    console.error("Failed to parse companies from storage", e);
    return MOCK_COMPANIES;
  }
}

export function saveCompany(updatedCompany: Company) {
  const companies = getCompanies();
  const index = companies.findIndex(c => c.id === updatedCompany.id);
  
  if (index !== -1) {
    companies[index] = updatedCompany;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(companies));
  }
}

export function getCompany(id: string): Company | undefined {
  const companies = getCompanies();
  return companies.find(c => c.id === id);
}

export function addCompany(company: Company): void {
  const companies = getCompanies();
  companies.unshift(company);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(companies));
}
