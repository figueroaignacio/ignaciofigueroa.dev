import clsx from 'clsx';
import { AssistantFace } from './assistant-face';
import { AssistantLaptop } from './assistant-laptop';

type AssistantCodingProps = {
  className?: string;
  seated?: boolean;
};

function SeatedBody() {
  return (
    <>
      <path fill="#EFE4CF" d="M5 17h3v7H5ZM24 17h3v7h-3ZM7 19h18v6H7Z" />
      <path fill="#BFAE8E" d="M8 19h1v6H8ZM23 19h1v6h-1ZM5 23h3v1H5ZM24 23h3v1h-3Z" />
      <path fill="#E8845A" d="M4 25h24v3H4Z" />
      <path fill="#D4704A" d="M2 26h5v2H2ZM25 26h5v2h-5Z" />
      <path fill="#A94F30" d="M4 25h24v1H4ZM15 26h2v2h-2Z" />
    </>
  );
}

export function AssistantCoding({ className, seated = false }: AssistantCodingProps) {
  return (
    <svg
      viewBox={seated ? '0 -4 32 32' : '0 0 32 30'}
      xmlns="http://www.w3.org/2000/svg"
      shapeRendering="crispEdges"
      aria-hidden="true"
      data-expression="coding"
      className={clsx('assistant-avatar assistant-scene', className)}
    >
      <g className="assistant-lean">
        <g className="assistant-breathe">
          <g transform={seated ? 'translate(4 -4)' : 'translate(4 1)'}>
            <AssistantFace lit />
          </g>
        </g>
      </g>

      {seated && <SeatedBody />}

      <g transform={seated ? 'translate(0 -3)' : undefined}>
        <AssistantLaptop />
      </g>
    </svg>
  );
}
