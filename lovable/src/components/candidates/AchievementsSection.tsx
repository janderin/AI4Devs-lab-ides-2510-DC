import { Plus, Trash2, HelpCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Autocomplete } from '@/components/ui/autocomplete';
import { Achievement } from '@/types/candidate';
import { es } from '@/i18n/es';
import { useAutocomplete } from '@/hooks/useAutocomplete';
import { candidateService } from '@/services/candidateService';

interface AchievementsSectionProps {
  achievements: Achievement[];
  onChange: (achievements: Achievement[]) => void;
}

export function AchievementsSection({ achievements, onChange }: AchievementsSectionProps) {
  const companies = useAutocomplete({
    fetchFn: candidateService.getCompanies.bind(candidateService),
  });

  const addAchievement = () => {
    onChange([
      ...achievements,
      {
        company_id: '',
        date: '',
        achievement: '',
      },
    ]);
  };

  const removeAchievement = (index: number) => {
    onChange(achievements.filter((_, i) => i !== index));
  };

  const updateAchievement = (index: number, field: keyof Achievement, value: string) => {
    const updated = [...achievements];
    updated[index] = { ...updated[index], [field]: value };
    onChange(updated);
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0">
        <CardTitle>{es.achievements.title}</CardTitle>
        <Button type="button" variant="outline" size="sm" onClick={addAchievement}>
          <Plus className="mr-2 h-4 w-4" />
          {es.achievements.add}
        </Button>
      </CardHeader>
      <CardContent className="space-y-4">
        {achievements.length === 0 ? (
          <p className="text-center text-muted-foreground py-4">{es.achievements.noAchievements}</p>
        ) : (
          achievements.map((item, index) => (
            <div key={index} className="rounded-lg border p-4 space-y-4">
              <div className="flex justify-between items-start">
                <h4 className="font-semibold">Logro {index + 1}</h4>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => removeAchievement(index)}
                >
                  <Trash2 className="h-4 w-4 text-destructive" />
                </Button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="flex items-center gap-2">
                    {es.achievements.company} (Opcional)
                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <HelpCircle className="h-4 w-4 text-muted-foreground" />
                        </TooltipTrigger>
                        <TooltipContent>
                          <p>{es.achievements.companyTooltip}</p>
                        </TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                  </Label>
                  <Autocomplete
                    value={item.company_id || ''}
                    onValueChange={(value) => updateAchievement(index, 'company_id', value)}
                    options={companies.options}
                    onSearch={companies.search}
                    onCreate={companies.create}
                    placeholder="Seleccionar empresa..."
                  />
                </div>

                <div className="space-y-2">
                  <Label className="flex items-center gap-2">
                    {es.achievements.date}
                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <HelpCircle className="h-4 w-4 text-muted-foreground" />
                        </TooltipTrigger>
                        <TooltipContent>
                          <p>{es.achievements.dateTooltip}</p>
                        </TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                  </Label>
                  <Input
                    type="date"
                    value={item.date}
                    onChange={(e) => updateAchievement(index, 'date', e.target.value)}
                  />
                </div>

                <div className="space-y-2 md:col-span-2">
                  <Label className="flex items-center gap-2">
                    {es.achievements.achievement}
                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <HelpCircle className="h-4 w-4 text-muted-foreground" />
                        </TooltipTrigger>
                        <TooltipContent>
                          <p>{es.achievements.achievementTooltip}</p>
                        </TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                  </Label>
                  <Textarea
                    value={item.achievement}
                    onChange={(e) => updateAchievement(index, 'achievement', e.target.value)}
                    placeholder="Describe el logro conseguido..."
                    rows={3}
                  />
                </div>
              </div>
            </div>
          ))
        )}
      </CardContent>
    </Card>
  );
}
