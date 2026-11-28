export type LabelNames = Record<string, string>;

export function labelName(label: string, names: LabelNames) {
  return names[label] ?? label;
}
