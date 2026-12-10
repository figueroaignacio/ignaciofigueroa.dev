const SOURCE = `(function(){try{if(localStorage.getItem('desk-mode')!=='desk')return;if(!document.createElement('canvas').getContext('webgl2'))return;document.documentElement.dataset.desk='pending'}catch(e){}})()`;

export function DeskBootScript() {
  return (
    <script
      type={typeof window === 'undefined' ? 'text/javascript' : 'text/plain'}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: SOURCE }}
    />
  );
}
