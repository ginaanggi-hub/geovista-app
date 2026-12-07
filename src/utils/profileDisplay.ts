import { StudentProfile } from '../types/geometry';

function stripPrefix(value: string, prefix: string): string {
  const trimmed = value.trim();
  const lower = trimmed.toLowerCase();
  if (lower.startsWith(`${prefix.toLowerCase()} `)) {
    return trimmed.slice(prefix.length + 1).trim();
  }
  return trimmed;
}

export function buildStudentClassSummary(
  gradeClass?: string,
  major?: string
): string {
  const cls = gradeClass?.trim() ?? '';
  const mjr = major?.trim() ?? '';

  if (cls && mjr) {
    const cleanCls = stripPrefix(cls, 'kelas');
    const cleanMjr = stripPrefix(mjr, 'jurusan');
    return `Kelas ${cleanCls} · ${cleanMjr}`;
  }
  if (cls) {
    return cls.toLowerCase().startsWith('kelas ')
      ? `Siswa ${cls}`
      : `Siswa Kelas ${cls}`;
  }
  if (mjr) {
    return mjr.toLowerCase().startsWith('jurusan ')
      ? mjr
      : `Jurusan ${mjr}`;
  }
  return '';
}

export function formatStudentIdentitySubtitle(
  profile: Pick<StudentProfile, 'gradeClass' | 'major' | 'studentClass'>
): string {
  const structured = buildStudentClassSummary(
    profile.gradeClass,
    profile.major
  );
  if (structured) return structured;

  const legacy = profile.studentClass?.trim();
  if (legacy && legacy !== 'XII MIPA / SMK Teknik') {
    return legacy;
  }

  return 'Siswa SMA/SMK';
}
