import { Tabs } from '@/shared/components/ui/tabs';

interface GithubYearTabsProps {
  availableYears: number[];
}

export function GithubYearTabs({ availableYears }: GithubYearTabsProps) {
  return (
    <Tabs.List className="w-auto self-start sm:self-auto">
      {availableYears.map((year) => (
        <Tabs.Trigger
          key={year}
          value={year.toString()}
          className="min-h-11 rounded-full px-4 text-[15px] hover:bg-transparent data-[state=active]:bg-secondary [&>div]:hidden"
        >
          {year}
        </Tabs.Trigger>
      ))}
    </Tabs.List>
  );
}
