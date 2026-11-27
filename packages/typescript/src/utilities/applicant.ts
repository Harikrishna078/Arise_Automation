import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import yaml from 'js-yaml';
import { repoRoot } from '../utils/path-util';

interface RoleData {
  industry: string;
  licenseNumber?: string;
  licenseState?: string;
  certification?: string;
  hipaa?: boolean;
}

interface RegistrationData {
  personal: {
    firstName: string;
    lastName: string;
    dob: { month: string; day: string; year: string };
    address: string;
    city: string;
    state: string;
    zip: string;
    phone: string;
    ssn: string;
    timeZone: string;
  };
  education: { degree: string; field: string; institution: string; graduationYear: string };
  profileDocument: string;
  levels: { upTo: number; level: string }[];
  roles: Record<string, RoleData>;
}

export interface Applicant {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  dob: { month: string; day: string; year: string };
  address: string;
  city: string;
  state: string;
  zip: string;
  phone: string;
  ssn: string;
  timeZone: string;
  education: { degree: string; field: string; institution: string; graduationYear: string };
  profileDocumentPath: string;
  industry: string;
  role: string;
  years: number;
  level: string;
  licenseNumber?: string;
  licenseState?: string;
  certification?: string;
  hipaa: boolean;
}

let cached: RegistrationData | undefined;

export function loadRegistrationData(): RegistrationData {
  if (!cached) {
    const file = path.join(repoRoot(), 'testdata', 'arise-registration.yaml');
    cached = yaml.load(fs.readFileSync(file, 'utf8')) as RegistrationData;
  }
  return cached;
}

export function levelForYears(years: number): string {
  const match = loadRegistrationData().levels.find((entry) => years <= entry.upTo);
  if (!match) throw new Error(`No seniority level is defined for ${years} years`);
  return match.level;
}

/** The number of years that gives a level, used by steps written as "at level L3". */
export function yearsForLevel(level: string): number {
  const data = loadRegistrationData();
  let previousMax = -1;
  for (const entry of data.levels) {
    if (entry.level === level) return previousMax + 1;
    previousMax = entry.upTo;
  }
  throw new Error(`Unknown seniority level "${level}"`);
}

/**
 * The one test email, from .env. No aliases are used: the same address registers every time, so its
 * registration must be deleted (from the admin portal) before it can verify again.
 */
export function newTestEmail(): string {
  const email = process.env.AUTO_MAIL_BASE_ADDRESS ?? process.env.AUTO_MAIL_USER ?? '';
  if (!email.includes('@')) {
    throw new Error('Set AUTO_MAIL_BASE_ADDRESS (the test mailbox address) in .env to run registration journeys');
  }
  return email;
}

/** A password that meets the rules: 12+ characters with upper, lower, number and symbol. */
export function newTestPassword(): string {
  return `Halo#${crypto.randomBytes(6).toString('hex')}aZ9`;
}

export function buildApplicant(role: string, years: number, industry?: string): Applicant {
  const data = loadRegistrationData();
  const roleData = data.roles[role];
  const resolvedIndustry = industry ?? roleData?.industry;
  if (!resolvedIndustry) {
    throw new Error(`No industry known for role "${role}": add it under roles in testdata/arise-registration.yaml`);
  }
  return {
    email: newTestEmail(),
    password: newTestPassword(),
    firstName: data.personal.firstName,
    lastName: data.personal.lastName,
    dob: data.personal.dob,
    address: data.personal.address,
    city: data.personal.city,
    state: data.personal.state,
    zip: data.personal.zip,
    phone: data.personal.phone,
    ssn: data.personal.ssn,
    timeZone: data.personal.timeZone,
    education: data.education,
    profileDocumentPath: path.join(repoRoot(), data.profileDocument),
    industry: resolvedIndustry,
    role,
    years,
    level: levelForYears(years),
    licenseNumber: roleData?.licenseNumber,
    licenseState: roleData?.licenseState,
    certification: roleData?.certification,
    hipaa: roleData?.hipaa ?? false,
  };
}

export function loadWrongAnswers(): Record<string, string> {
  const file = path.join(repoRoot(), 'testdata', 'arise-assessment.yaml');
  const data = yaml.load(fs.readFileSync(file, 'utf8')) as { wrongAnswers?: Record<string, string> };
  return data.wrongAnswers ?? {};
}
