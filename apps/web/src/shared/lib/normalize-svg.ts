export function normalizeSvg(svg: string) {
  return svg.replace(/(\s[\w:-]+)=\{\s*([\w.-]+)\s*\}/g, '$1="$2"');
}
