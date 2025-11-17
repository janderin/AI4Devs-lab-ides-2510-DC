import { Plus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Autocomplete } from '@/components/ui/autocomplete';
import { WorkExperience } from '@/types/candidate';
import { es } from '@/i18n/es';
import { HelpCircle } from 'lucide-react';
import { useAutocomplete } from '@/hooks/useAutocomplete';
import { candidateService } from '@/services/candidateService';

interface WorkExperienceSectionProps {
  experiences: WorkExperience[];
  onChange: (experiences: WorkExperience[]) => void;
}

const CURRENT_JOB_DATE = '2100-01-01';

export function WorkExperienceSection({ experiences, onChange }: WorkExperienceSectionProps) {
  const companies = useAutocomplete({
    fetchFn: candidateService.getCompanies.bind(candidateService),
  });

  const positions = useAutocomplete({
    fetchFn: candidateService.getPositions.bind(candidateService),
  });

  const addExperience = () => {
    onChange([
      ...experiences,
      {
        company_id: '',
        position_id: '',
        start_date: '',
        end_date: '',
      },
    ]);
  };

  const removeExperience = (index: number) => {
    onChange(experiences.filter((_, i) => i !== index));
  };

  const updateExperience = (index: number, field: keyof WorkExperience, value: string) => {
    const updated = [...experiences];
    updated[index] = { ...updated[index], [field]: value };
    onChange(updated);
  };

  const toggleCurrentJob = (index: number, isCurrent: boolean) => {
    updateExperience(index, 'end_date', isCurrent ? CURRENT_JOB_DATE : '');
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0">
        <CardTitle>{es.workExperience.title}</CardTitle>
        <Button type="button" variant="outline" size="sm" onClick={addExperience}>
          <Plus className="mr-2 h-4 w-4" />
          {es.workExperience.add}
        </Button>
      </CardHeader>
      <CardContent className="space-y-4">
        {experiences.length === 0 ? (
          <p className="text-center text-muted-foreground py-4">{es.workExperience.noExperience}</p>
        ) : (
          experiences.map((exp, index) => (
            <div key={index} className="rounded-lg border p-4 space-y-4">
              <div className="flex justify-between items-start">
                <h4 className="font-semibold">Experiencia {index + 1}</h4>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => removeExperience(index)}
                >
                  <Trash2 className="h-4 w-4 text-destructive" />
                </Button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="flex items-center gap-2">
                    {es.workExperience.company}
                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <HelpCircle className="h-4 w-4 text-muted-foreground" />
                        </TooltipTrigger>
                        <TooltipContent>
                          <p>{es.workExperience.companyTooltip}</p>
                        </TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                  </Label>
                  <Autocomplete
                    value={exp.company_id}
                    onValueChange={(value) => updateExperience(index, 'company_id', value)}
                    options={companies.options}
                    onSearch={companies.search}
                    onCreate={companies.create}
                    placeholder="Seleccionar empresa..."
                  />
                </div>

                <div className="space-y-2">
                  <Label className="flex items-center gap-2">
                    {es.workExperience.position}
                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <HelpCircle className="h-4 w-4 text-muted-foreground" />
                        </TooltipTrigger>
                        <TooltipContent>
                          <p>{es.workExperience.positionTooltip}</p>
                        </TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                  </Label>
                  <Autocomplete
                    value={exp.position_id}
                    onValueChange={(value) => updateExperience(index, 'position_id', value)}
                    options={positions.options}
                    onSearch={positions.search}
                    onCreate={positions.create}
                    placeholder="Seleccionar puesto..."
                  />
                </div>

                <div className="space-y-2">
                  <Label className="flex items-center gap-2">
                    {es.workExperience.startDate}
                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <HelpCircle className="h-4 w-4 text-muted-foreground" />
                        </TooltipTrigger>
                        <TooltipContent>
                          <p>{es.workExperience.startDateTooltip}</p>
                        </TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                  </Label>
                  <Input
                    type="date"
                    value={exp.start_date}
                    onChange={(e) => updateExperience(index, 'start_date', e.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <Label className="flex items-center gap-2">
                    {es.workExperience.endDate}
                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <HelpCircle className="h-4 w-4 text-muted-foreground" />
                        </TooltipTrigger>
                        <TooltipContent>
                          <p>{es.workExperience.endDateTooltip}</p>
                        </TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                  </Label>
                  <Input
                    type="date"
                    value={exp.end_date === CURRENT_JOB_DATE ? '' : exp.end_date}
                    onChange={(e) => updateExperience(index, 'end_date', e.target.value)}
                    disabled={exp.end_date === CURRENT_JOB_DATE}
                  />
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id={`current-job-${index}`}
                      checked={exp.end_date === CURRENT_JOB_DATE}
                      onCheckedChange={(checked) => toggleCurrentJob(index, checked as boolean)}
                    />
                    <Label htmlFor={`current-job-${index}`} className="text-sm font-normal">
                      {es.workExperience.currentJob}
                    </Label>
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
