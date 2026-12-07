import SplitModuleWorkspace from '../components/SplitModuleWorkspace';
import {
  PageRoute,
  Point2D,
  TransformParams,
  TransformType,
} from '../types/geometry';

interface TopicWorkspacePageProps {
  topic: TransformType;
  isCompleted: boolean;
  onToggleCompleted: (topic: TransformType) => void;
  solvedPractices: string[];
  onPracticeSolved: (practiceId: string) => void;
  awardedXpEvents?: string[];
  onCompleteSliderChallenge?: (topic: TransformType, fromLab?: boolean) => void;
  onCompleteTargetChallenge?: (challengeId: string, topic: TransformType) => void;
  onBack: () => void;
  onSaveExperiment: (exp: {
    title: string;
    route: PageRoute;
    summary: string;
    points: Point2D[];
    transformParams: TransformParams;
  }) => void;
  isPresentation: boolean;
  onTogglePresentation: () => void;
}

export default function TopicWorkspacePage(props: TopicWorkspacePageProps) {
  return <SplitModuleWorkspace {...props} />;
}
