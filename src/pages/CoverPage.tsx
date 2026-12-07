import HeroGeometryUniverse from '../components/HeroGeometryUniverse';
import { PageRoute, StudentProfile } from '../types/geometry';

interface CoverPageProps {
  profile: StudentProfile;
  hasReturningActivity: boolean;
  onNavigate: (page: PageRoute) => void;
}

export default function CoverPage({
  profile,
  hasReturningActivity,
  onNavigate,
}: CoverPageProps) {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 sm:py-5 lg:py-6 min-h-[calc(100vh-8rem)] flex items-center no-scrollbar">
      <div className="w-full no-scrollbar">
        <HeroGeometryUniverse
          profile={profile}
          hasReturningActivity={hasReturningActivity}
          onNavigate={onNavigate}
        />
      </div>
    </div>
  );
}
