import clsx from 'clsx';
import { AssistantFace } from './assistant-face';
import { AssistantLegs } from './assistant-legs';

export type AssistantPose = 'walk' | 'sit' | 'mate' | 'carry' | 'peek';

type AssistantBotProps = {
  pose: AssistantPose;
  className?: string;
  reading?: boolean;
  gaze?: boolean;
};

function StandingLegs() {
  return (
    <g>
      <path fill="#E8845A" d="M11 24h3v3h-3ZM18 24h3v3h-3Z" />
      <path fill="#D4704A" d="M10 27h4v1h-4ZM18 27h4v1h-4Z" />
    </g>
  );
}

function Mate() {
  return (
    <g className="bot-mate">
      <path fill="#C9CDD2" d="M16 17h1v2h-1ZM17 19h1v2h-1ZM13 20h7v1h-7Z" />
      <path fill="#7E9A3A" d="M14 20h2v1h-2Z" />
      <path fill="#5B3A24" d="M13 21h7v4h-1v1h-5v-1h-1Z" />
      <path fill="#8A5C3B" d="M14 22h1v2h-1Z" />
      <path fill="#E8845A" d="M11 22h2v3h-2ZM20 22h2v3h-2Z" />
    </g>
  );
}

function Crate() {
  return (
    <g>
      <path fill="#2C1810" d="M8 -11h16v12H8Z" />
      <path fill="var(--brand)" d="M9 -10h14v10H9Z" />
      <path fill="#2C1810" fillOpacity="0.25" d="M15 -10h2v10h-2Z" />
    </g>
  );
}

function RaisedArms() {
  return (
    <g>
      <path fill="#EFE4CF" d="M4 6h2v17H4ZM26 6h2v17h-2Z" />
      <path fill="#E8845A" d="M5 1h3v5H4V2h1ZM24 1h3v1h1v4h-4Z" />
    </g>
  );
}

function GrippingHands() {
  return (
    <g>
      <path fill="#E8845A" d="M-1 12h5v3h-5ZM28 12h5v3h-5Z" />
      <path fill="#D4704A" d="M1 13h1v2H1ZM30 13h1v2h-1Z" />
    </g>
  );
}

export function AssistantBot({
  pose,
  className,
  reading = false,
  gaze = false,
}: AssistantBotProps) {
  return (
    <svg
      viewBox="0 0 32 30"
      xmlns="http://www.w3.org/2000/svg"
      shapeRendering="crispEdges"
      aria-hidden="true"
      data-pose={pose}
      data-gaze={gaze || undefined}
      data-expression={reading ? 'reading' : undefined}
      className={clsx('assistant-avatar assistant-bot', className)}
    >
      <g className="bot-gait">
        {pose === 'carry' && <Crate />}
        <g className="assistant-breathe">
          <g transform="translate(4 0)">
            <AssistantFace />
          </g>
        </g>
        {(pose === 'walk' || pose === 'carry') && <AssistantLegs dangle={false} />}
        {pose === 'sit' && <AssistantLegs walk={false} />}
        {pose === 'mate' && <StandingLegs />}
        {pose === 'mate' && <Mate />}
        {pose === 'carry' && <RaisedArms />}
        {pose === 'peek' && <GrippingHands />}
      </g>
    </svg>
  );
}
