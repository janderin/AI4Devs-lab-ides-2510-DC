import { Plus, Trash2, HelpCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Autocomplete } from '@/components/ui/autocomplete';
import { CandidateSkill } from '@/types/candidate';
import { es } from '@/i18n/es';
import { useAutocomplete } from '@/hooks/useAutocomplete';
import { candidateService } from '@/services/candidateService';

interface SkillsSectionProps {
  skills: CandidateSkill[];
  onChange: (skills: CandidateSkill[]) => void;
}

export function SkillsSection({ skills, onChange }: SkillsSectionProps) {
  const skillOptions = useAutocomplete({
    fetchFn: candidateService.getSkills.bind(candidateService),
  });

  const addSkill = () => {
    onChange([
      ...skills,
      {
        skill_id: '',
        level: 3,
      },
    ]);
  };

  const removeSkill = (index: number) => {
    onChange(skills.filter((_, i) => i !== index));
  };

  const updateSkill = (index: number, field: keyof CandidateSkill, value: string | number) => {
    const updated = [...skills];
    updated[index] = { ...updated[index], [field]: value };
    onChange(updated);
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0">
        <CardTitle>{es.skills.title}</CardTitle>
        <Button type="button" variant="outline" size="sm" onClick={addSkill}>
          <Plus className="mr-2 h-4 w-4" />
          {es.skills.add}
        </Button>
      </CardHeader>
      <CardContent className="space-y-4">
        {skills.length === 0 ? (
          <p className="text-center text-muted-foreground py-4">{es.skills.noSkills}</p>
        ) : (
          skills.map((skill, index) => (
            <div key={index} className="rounded-lg border p-4 space-y-4">
              <div className="flex justify-between items-start">
                <h4 className="font-semibold">Habilidad {index + 1}</h4>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => removeSkill(index)}
                >
                  <Trash2 className="h-4 w-4 text-destructive" />
                </Button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="flex items-center gap-2">
                    {es.skills.skill}
                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <HelpCircle className="h-4 w-4 text-muted-foreground" />
                        </TooltipTrigger>
                        <TooltipContent>
                          <p>{es.skills.skillTooltip}</p>
                        </TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                  </Label>
                  <Autocomplete
                    value={skill.skill_id}
                    onValueChange={(value) => updateSkill(index, 'skill_id', value)}
                    options={skillOptions.options}
                    onSearch={skillOptions.search}
                    onCreate={skillOptions.create}
                    placeholder="Seleccionar habilidad..."
                  />
                </div>

                <div className="space-y-2">
                  <Label className="flex items-center gap-2">
                    {es.skills.level} - {es.skills.levels[skill.level as keyof typeof es.skills.levels]}
                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <HelpCircle className="h-4 w-4 text-muted-foreground" />
                        </TooltipTrigger>
                        <TooltipContent>
                          <p>{es.skills.levelTooltip}</p>
                        </TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                  </Label>
                  <div className="pt-2">
                    <Slider
                      value={[skill.level]}
                      onValueChange={(value) => updateSkill(index, 'level', value[0])}
                      min={1}
                      max={5}
                      step={1}
                    />
                    <div className="flex justify-between text-xs text-muted-foreground mt-1">
                      <span>1</span>
                      <span>2</span>
                      <span>3</span>
                      <span>4</span>
                      <span>5</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </CardContent>
    </Card>
  );
}
