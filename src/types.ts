export interface ServiceItem {
  id: number;
  slug: string;
  title: string;
  summary: string;
  description: string;
  capabilities: string[];
  iconName: string;
  imageUrl: string | null;
  orderIndex: number;
  featured: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface ProjectItem {
  id: number;
  slug: string;
  title: string;
  client: string;
  location: string;
  sector: string;
  status: string;
  contractValue: string;
  completionDate: string;
  summary: string;
  scope: string;
  outcome: string;
  highlights: string[];
  imageUrl: string | null;
  featured: boolean;
  serviceId: number | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface NewsArticleItem {
  id: number;
  slug: string;
  title: string;
  category: string;
  excerpt: string;
  content: string;
  author: string;
  publishedAt: string;
  readTime: string;
  imageUrl: string | null;
  published: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface JobItem {
  id: number;
  slug: string;
  title: string;
  department: string;
  location: string;
  employmentType: string;
  experience: string;
  salaryRange: string | null;
  summary: string;
  requirements: string[];
  active: boolean;
  closingDate: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface QuoteRequestItem {
  id: number;
  referenceCode: string;
  fullName: string;
  company: string | null;
  email: string;
  phone: string;
  serviceType: string;
  projectLocation: string;
  estimatedBudget: string;
  timeline: string;
  details: string;
  status: string;
  internalNotes: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface JobApplicationItem {
  id: number;
  jobId: number | null;
  jobTitle: string;
  fullName: string;
  email: string;
  phone: string;
  yearsExperience: string;
  portfolioUrl: string | null;
  coverNote: string;
  status: string;
  createdAt: string;
  updatedAt: string;
}

export interface ContactMessageItem {
  id: number;
  fullName: string;
  email: string;
  phone: string | null;
  subject: string;
  message: string;
  status: string;
  createdAt: string;
}

export interface UserAccount {
  id: number;
  email: string;
  displayName: string | null;
  role: 'admin' | 'viewer' | string;
  createdAt?: string;
}

export interface AdminSummaryCounts {
  services: number;
  projects: number;
  news: number;
  jobs: number;
  quotes: number;
  newQuotes: number;
  applications: number;
  newApplications: number;
  contacts: number;
  newContacts: number;
}
