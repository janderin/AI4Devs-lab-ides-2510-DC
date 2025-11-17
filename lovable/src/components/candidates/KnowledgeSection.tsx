import { Plus, Trash2, HelpCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Autocomplete } from '@/components/ui/autocomplete';
import { Knowledge } from '@/types/candidate';
import { es } from '@/i18n/es';
import { useAutocomplete } from '@/hooks/useAutocomplete';
import { candidateService } from '@/services/candidateService';

interface KnowledgeSectionProps {
  knowledge: Knowledge[];
  onChange: (knowledge: Knowledge[]) => void;
}

const CURRENT_STUDIES_DATE = '2100-01-01';

export function KnowledgeSection({ knowledge, onChange }: KnowledgeSectionProps) {
  const schools = useAutocomplete({
    fetchFn: candidateService.getSchools.bind(candidateService),
  });

  const degrees = useAutocomplete({
    fetchFn: candidateService.getDegrees.bind(candidateService),
  });

  const addKnowledge = () => {
    onChange([
      ...knowledge,
      {
        school_id: '',
        degree_id: '',
        start_date: '',
        end_date: '',
      },
    ]);
  };

  const removeKnowledge = (index: number) => {
    onChange(knowledge.filter((_, i) => i !== index));
  };

  const updateKnowledge = (index: number, field: keyof Knowledge, value: string) => {
    const updated = [...knowledge];
    updated[index] = { ...updated[index], [field]: value };
    onChange(updated);
  };

  const toggleCurrentStudies = (index: number, isCurrent: boolean) => {
    updateKnowledge(index, 'end_date', isCurrent ? CURRENT_STUDIES_DATE : '');
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0">
        <CardTitle>{es.knowledge.title}</CardTitle>
        <Button type="button" variant="outline" size="sm" onClick={addKnowledge}>
          <Plus className="mr-2 h-4 w-4" />
          {es.knowledge.add}
        </Button>
      </CardHeader>
      <CardContent className="space-y-4">
        {knowledge.length === 0 ? (
          <p className="text-center text-muted-foreground py-4">{es.knowledge.noKnowledge}</p>
        ) : (
          knowledge.map((item, index) => (
            <div key={index} className="rounded-lg border p-4 space-y-4">
              <div className="flex justify-between items-start">
                <h4 className="font-semibold">Formación {index + 1}</h4>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => removeKnowledge(index)}
                >
                  <Trash2 className="h-4 w-4 text-destructive" />
                </Button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="flex items-center gap-2">
                    {es.knowledge.school}
                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <HelpCircle className="h-4 w-4 text-muted-foreground" />
                        </TooltipTrigger>
                        <TooltipContent>
                          <p>{es.knowledge.schoolTooltip}</p>
                        </TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                  </Label>
                  <Autocomplete
                    value={item.school_id}
                    onValueChange={(value) => updateKnowledge(index, 'school_id', value)}
                    options={schools.options}
                    onSearch={schools.search}
                    onCreate={schools.create}
                    placeholder="Seleccionar centro educativo..."
                  />
                </div>

                <div className="space-y-2">
                  <Label className="flex items-center gap-2">
                    {es.knowledge.degree}
                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <HelpCircle className="h-4 w-4 text-muted-foreground" />
                        </TooltipTrigger>
                        <TooltipContent>
                          <p>{es.knowledge.degreeTooltip}</p>
                        </TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                  </Label>
                  <Autocomplete
                    value={item.degree_id}
                    onValueChange={(value) => updateKnowledge(index, 'degree_id', value)}
                    options={degrees.options}
                    onSearch={degrees.search}
                    onCreate={degrees.create}
                    placeholder="Seleccionar título/grado..."
                  />
                </div>

                <div className="space-y-2">
                  <Label className="flex items-center gap-2">
                    {es.knowledge.startDate}
                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <HelpCircle className="h-4 w-4 text-muted-foreground" />
                        </TooltipTrigger>
                        <TooltipContent>
                          <p>{es.knowledge.startDateTooltip}</p>
                        </TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                  </Label>
                  <Input
                    type="date"
                    value={item.start_date}
                    onChange={(e) => updateKnowledge(index, 'start_date', e.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <Label className="flex items-center gap-2">
                    {es.knowledge.endDate}
                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <HelpCircle className="h-4 w-4 text-muted-foreground" />
                        </TooltipTrigger>
                        <TooltipContent>
                          <p>{es.knowledge.endDateTooltip}</p>
                        </TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                  </Label>
                  <Input
                    type="date"
                    value={item.end_date === CURRENT_STUDIES_DATE ? '' : item.end_date}
                    onChange={(e) => updateKnowledge(index, 'end_date', e.target.value)}
                    disabled={item.end_date === CURRENT_STUDIES_DATE}
                  />
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id={`current-studies-${index}`}
                      checked={item.end_date === CURRENT_STUDIES_DATE}
                      onCheckedChange={(checked) => toggleCurrentStudies(index, checked as boolean)}
                    />
                    <Label htmlFor={`current-studies-${index}`} className="text-sm font-normal">
                      {es.knowledge.currentStudies}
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
