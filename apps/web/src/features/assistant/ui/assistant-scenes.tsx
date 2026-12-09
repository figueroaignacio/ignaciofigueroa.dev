import { AssistantBot } from './assistant-bot';
import { AssistantCoding } from './assistant-coding';

export function HeroBot() {
  return (
    <div className="bot-spot hero-bot" aria-hidden="true">
      <AssistantCoding seated />
    </div>
  );
}

export function MateBot() {
  return (
    <div className="bot-spot bot-break" aria-hidden="true">
      <svg viewBox="0 0 10 20" shapeRendering="crispEdges" className="bot-thermos">
        <path fill="#C9CDD2" d="M2 0h6v4H2Z" />
        <path fill="#141414" d="M1 4h8v16H1ZM9 7h1v7H9Z" />
        <path fill="#4A4A4A" d="M2 5h1v13H2Z" />
      </svg>
      <AssistantBot pose="mate" />
    </div>
  );
}

export function CrateBot() {
  return (
    <div className="bot-haul" aria-hidden="true">
      <div className="bot-crates">
        <span />
        <span />
      </div>
      <div className="bot-hauler">
        <AssistantBot pose="carry" gaze />
        <AssistantBot pose="walk" gaze />
      </div>
      <div className="bot-crates bot-crates-end">
        <span />
        <span />
        <span />
      </div>
    </div>
  );
}

export function PeekBot() {
  return (
    <div className="bot-spot bot-ledge" aria-hidden="true">
      <AssistantBot pose="peek" />
    </div>
  );
}
